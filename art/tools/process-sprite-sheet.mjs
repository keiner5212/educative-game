/*
   Cuts a MiniMax sprite sheet into game sprites.

   The model returns a sheet on a flat chroma key background, so the panels are
   found by connected components instead of by guessing a grid. The key colour
   is read from the corners of the sheet. Every panel is cropped around its
   character, scaled with the same factor as the rest of the sheet and placed
   on the same feet line, so the frames of an animation stay aligned.
*/

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import jpeg from "jpeg-js";
import { PNG } from "pngjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const project = resolve(root, "..");
const sourceDir = join(root, "concepts", "minimax");
const spritesDir = join(project, "src", "assets", "sprites");
const manifestPath = join(spritesDir, "manifest.json");

const SPRITE_SIZE = 48;
const FEET_ROW = 44;
const MIN_COMPONENT = 4000;

function decode(buffer) {
	const decoded = jpeg.decode(buffer, { useTArray: true, maxMemoryUsageInMB: 1024 });
	return { data: decoded.data, width: decoded.width, height: decoded.height };
}

function keyColor(image) {
	const samples = [];
	const corners = [
		[0, 0],
		[image.width - 1, 0],
		[0, image.height - 1],
		[image.width - 1, image.height - 1],
	];

	for (const [x, y] of corners) {
		for (let dy = 0; dy < 12; dy++) {
			for (let dx = 0; dx < 12; dx++) {
				const index =
					(Math.min(image.height - 1, y + dy) * image.width +
						Math.min(image.width - 1, x + dx)) *
					4;
				samples.push([
					image.data[index],
					image.data[index + 1],
					image.data[index + 2],
				]);
			}
		}
	}

	const average = [0, 0, 0];
	for (const sample of samples) {
		average[0] += sample[0];
		average[1] += sample[1];
		average[2] += sample[2];
	}
	return average.map((value) => Math.round(value / samples.length));
}

function makeKeyTest(image) {
	const key = keyColor(image);
	const distance = (index) => {
		const r = image.data[index * 4] - key[0];
		const g = image.data[index * 4 + 1] - key[1];
		const b = image.data[index * 4 + 2] - key[2];
		return Math.sqrt(r * r + g * g + b * b);
	};
	return { key, test: (index) => distance(index) < 70 };
}

function findPanels(image, isKey) {
	const { width, height } = image;
	const seen = new Uint8Array(width * height);
	const panels = [];

	for (let start = 0; start < width * height; start++) {
		if (seen[start] || isKey(start)) continue;

		let top = 0;
		const stack = new Int32Array(width * height);
		stack[top++] = start;
		seen[start] = 1;

		let minX = width;
		let minY = height;
		let maxX = -1;
		let maxY = -1;
		let count = 0;

		while (top > 0) {
			const index = stack[--top];
			const x = index % width;
			const y = (index / width) | 0;
			count += 1;
			minX = Math.min(minX, x);
			minY = Math.min(minY, y);
			maxX = Math.max(maxX, x);
			maxY = Math.max(maxY, y);

			const visit = (neighbour) => {
				if (seen[neighbour] || isKey(neighbour)) return;
				seen[neighbour] = 1;
				stack[top++] = neighbour;
			};

			if (x > 0) visit(index - 1);
			if (x < width - 1) visit(index + 1);
			if (y > 0) visit(index - width);
			if (y < height - 1) visit(index + width);
		}

		if (count < MIN_COMPONENT) continue;
		panels.push({ minX, minY, maxX, maxY, count });
	}

	return groupRows(panels);
}

/** Clusters the panels into rows by their feet line and sorts them. */
function groupRows(panels) {
	const centre = (panel) => panel.maxY;
	const sorted = [...panels].sort((a, b) => centre(a) - centre(b));
	const rows = [];

	for (const panel of sorted) {
		const row = rows.find(
			(entry) => Math.abs(entry.centre - centre(panel)) < entry.tolerance
		);
		if (row) {
			row.panels.push(panel);
			row.centre =
				row.panels.reduce((sum, item) => sum + centre(item), 0) /
				row.panels.length;
		} else {
			rows.push({
				centre: centre(panel),
				tolerance: (panel.maxY - panel.minY) * 0.6,
				panels: [panel],
			});
		}
	}

	rows.sort((a, b) => a.centre - b.centre);

	return rows.flatMap((row) => row.panels.sort((a, b) => a.minX - b.minX));
}

/**
 * Draws one panel into the sprite canvas: the character is scaled with the
 * factor of the whole sheet and its feet land on the same row every time.
 */
function drawPanel(image, panel, isKey, scale) {
	const out = new Uint8Array(SPRITE_SIZE * SPRITE_SIZE * 4);

	const sourceWidth = panel.maxX - panel.minX + 1;
	const sourceHeight = panel.maxY - panel.minY + 1;
	const width = Math.max(1, Math.round(sourceWidth * scale));
	const height = Math.max(1, Math.round(sourceHeight * scale));
	const offsetX = Math.round((SPRITE_SIZE - width) / 2);
	const offsetY = FEET_ROW - height;

	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const startX = panel.minX + Math.floor((x * sourceWidth) / width);
			const endX = panel.minX + Math.max(startX - panel.minX + 1, Math.floor(((x + 1) * sourceWidth) / width));
			const startY = panel.minY + Math.floor((y * sourceHeight) / height);
			const endY = panel.minY + Math.max(startY - panel.minY + 1, Math.floor(((y + 1) * sourceHeight) / height));

			let r = 0;
			let g = 0;
			let b = 0;
			let count = 0;
			let covered = 0;

			for (let sy = startY; sy < endY; sy++) {
				for (let sx = startX; sx < endX; sx++) {
					const index = sy * image.width + sx;
					covered += 1;
					if (isKey(index)) continue;
					r += image.data[index * 4];
					g += image.data[index * 4 + 1];
					b += image.data[index * 4 + 2];
					count += 1;
				}
			}

			const targetY = offsetY + y;
			const targetX = offsetX + x;
			if (targetY < 0 || targetY >= SPRITE_SIZE) continue;
			if (targetX < 0 || targetX >= SPRITE_SIZE) continue;
			if (count === 0 || covered / (endX - startX) * (endY - startY) < 0.4) continue;

			let red = Math.round(r / count);
			let green = Math.round(g / count);
			let blue = Math.round(b / count);

			// Despill: pull the chroma key colour out of the edge pixels.
			if (green > red && green > blue) {
				const excess = green - Math.max(red, blue);
				if (excess > 0) {
					green -= Math.round(excess * 0.75);
					red += Math.round(excess * 0.25);
				}
			}

			const target = (targetY * SPRITE_SIZE + targetX) * 4;
			out[target] = red;
			out[target + 1] = green;
			out[target + 2] = blue;
			out[target + 3] = 255;
		}
	}

	return out;
}

const [sheet, targetSubdir, names, height] = process.argv.slice(2);
if (!sheet || !targetSubdir || !names) {
	console.error(
		"usage: node process-sprite-sheet.mjs <sheet> <target-subdir> <name1,name2,...> [height]"
	);
	process.exit(1);
}

const TARGET_HEIGHT = Number(height ?? 40);

const frames = names.split(",");
const targetDir = join(spritesDir, targetSubdir);
mkdirSync(targetDir, { recursive: true });

const image = decode(readFileSync(join(sourceDir, `${sheet}.png`)));
const { key, test } = makeKeyTest(image);
const panels = findPanels(image, test);

const tallest = Math.max(
	...panels.map((panel) => panel.maxY - panel.minY + 1)
);
const scale = TARGET_HEIGHT / tallest;

console.log(
	`${sheet}: key rgb(${key.join(",")}), ${panels.length} panels, scale ${scale.toFixed(4)}`
);

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));

panels.forEach((panel, index) => {
	const name = frames[index];
	if (!name) return;

	const pixels = drawPanel(image, panel, test, scale);

	const png = new PNG({ width: SPRITE_SIZE, height: SPRITE_SIZE });
	png.data = Buffer.from(pixels);
	writeFileSync(join(targetDir, `${name}.png`), PNG.sync.write(png));

	let minX = SPRITE_SIZE;
	let minY = SPRITE_SIZE;
	let maxX = -1;
	let maxY = -1;
	for (let y = 0; y < SPRITE_SIZE; y++) {
		for (let x = 0; x < SPRITE_SIZE; x++) {
			if (pixels[(y * SPRITE_SIZE + x) * 4 + 3] === 0) continue;
			minX = Math.min(minX, x);
			maxX = Math.max(maxX, x);
			minY = Math.min(minY, y);
			maxY = Math.max(maxY, y);
		}
	}

	manifest[`${targetSubdir}/${name}`] = {
		width: SPRITE_SIZE,
		height: SPRITE_SIZE,
		feet: Math.round(((maxY + 1) / SPRITE_SIZE) * 1000) / 1000,
		artWidth: maxX - minX + 1,
		artHeight: maxY - minY + 1,
	};

	console.log(`  ${name} <- panel ${panel.minX},${panel.minY}`);
});

writeFileSync(manifestPath, `${JSON.stringify(manifest, null, "\t")}\n`);
