/*
   Cuts the chroma key background of the MiniMax portraits and writes them as
   transparent PNGs. The key colour is read from the border of the picture, the
   matte is a soft ramp on the key signature (so anti-aliased edges fade out
   instead of leaving a halo), the background is flood filled from the border so
   the interior of the character is never touched, and the edge pixels are
   despilled.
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
const targetDir = join(project, "src", "assets", "scenes");

const OUTPUT_SIZE = 512;
const MARGIN = 0.03;
const BAND = 6;

// interiorLimit removes the key spill inside the character: 0 for the green key
// portraits (no green in the art), low for the magenta ones (the monster is purple).
const JOBS = [
	{ from: "cutout-david.png", to: "portrait-david.png", interiorLimit: 0 },
	{ from: "cutout-angela.png", to: "portrait-angela.png", interiorLimit: 0 },
	{ from: "cutout-conde.png", to: "portrait-conde.png" },
	{ from: "cutout-monster.png", to: "portrait-monster.png" },
];

function decode(buffer) {
	const decoded = jpeg.decode(buffer, { useTArray: true, maxMemoryUsageInMB: 1024 });
	return { data: decoded.data, width: decoded.width, height: decoded.height };
}

function borderColor(image) {
	const sum = [0, 0, 0];
	let count = 0;

	const add = (x, y) => {
		const index = (y * image.width + x) * 4;
		sum[0] += image.data[index];
		sum[1] += image.data[index + 1];
		sum[2] += image.data[index + 2];
		count += 1;
	};

	for (let i = 0; i < image.width; i++) {
		for (let band = 0; band < BAND; band++) {
			add(i, band);
			add(i, image.height - 1 - band);
		}
	}
	for (let i = 0; i < image.height; i++) {
		for (let band = 0; band < BAND; band++) {
			add(band, i);
			add(image.width - 1 - band, i);
		}
	}

	return sum.map((value) => Math.round(value / count));
}

function makeMatte(image, interiorLimit) {
	const key = borderColor(image);
	const isGreen = key[1] > Math.max(key[0], key[2]);
	const signature = (r, g, b) =>
		isGreen ? g - Math.max(r, b) : Math.min(r, b) - g;
	const keySignature = signature(key[0], key[1], key[2]);
	const low = keySignature * 0.16;
	const high = keySignature * 0.5;
	const inner = interiorLimit ?? low;

	const total = image.width * image.height;
	const signatures = new Float32Array(total);
	for (let i = 0; i < total; i++) {
		signatures[i] = signature(
			image.data[i * 4],
			image.data[i * 4 + 1],
			image.data[i * 4 + 2]
		);
	}

	// Flood fill from the border so only the outside of the character is keyed.
	const background = new Uint8Array(total);
	const stack = [];
	const visit = (index) => {
		if (background[index] || signatures[index] <= low) return;
		background[index] = 1;
		stack.push(index);
	};

	for (let x = 0; x < image.width; x++) {
		visit(x);
		visit((image.height - 1) * image.width + x);
	}
	for (let y = 0; y < image.height; y++) {
		visit(y * image.width);
		visit(y * image.width + image.width - 1);
	}

	while (stack.length > 0) {
		const index = stack.pop();
		const x = index % image.width;
		const y = (index - x) / image.width;
		if (x > 0) visit(index - 1);
		if (x < image.width - 1) visit(index + 1);
		if (y > 0) visit(index - image.width);
		if (y < image.height - 1) visit(index + image.width);
	}

	const alpha = new Float32Array(total);
	for (let i = 0; i < total; i++) {
		if (!background[i]) {
			alpha[i] = 1;
			continue;
		}
		const t = (signatures[i] - low) / (high - low);
		const clamped = Math.min(1, Math.max(0, t));
		alpha[i] = 1 - clamped * clamped * (3 - 2 * clamped);
	}

	const despill = (index) => {
		const r = image.data[index * 4];
		const g = image.data[index * 4 + 1];
		const b = image.data[index * 4 + 2];
		const limit = background[index] ? low : inner;
		const excess = signature(r, g, b) - limit;
		if (excess <= 0) return [r, g, b];
		if (!background[index]) {
			// Interior spill: the pixel is the art mixed with the key, so unmix it.
			const a = Math.max(0.35, 1 - signature(r, g, b) / keySignature);
			const pixel = [r, g, b];
			return pixel.map((value, channel) =>
				Math.max(
					0,
					Math.min(255, Math.round((value - key[channel] * (1 - a)) / a))
				)
			);
		}
		if (isGreen) return [r, Math.max(0, g - excess), b];
		return [Math.max(0, r - excess), g, Math.max(0, b - excess)];
	};

	return { alpha, despill, key };
}

function characterBounds(image, alpha) {
	let minX = image.width;
	let minY = image.height;
	let maxX = -1;
	let maxY = -1;

	for (let y = 0; y < image.height; y++) {
		for (let x = 0; x < image.width; x++) {
			if (alpha[y * image.width + x] < 0.5) continue;
			minX = Math.min(minX, x);
			minY = Math.min(minY, y);
			maxX = Math.max(maxX, x);
			maxY = Math.max(maxY, y);
		}
	}

	return { minX, minY, maxX, maxY };
}

function draw(image, matte) {
	const { alpha, despill } = matte;
	const bounds = characterBounds(image, alpha);
	const out = new Uint8Array(OUTPUT_SIZE * OUTPUT_SIZE * 4);

	const sourceWidth = bounds.maxX - bounds.minX + 1;
	const sourceHeight = bounds.maxY - bounds.minY + 1;
	const ratio = Math.min(
		(OUTPUT_SIZE * (1 - MARGIN * 2)) / sourceWidth,
		(OUTPUT_SIZE * (1 - MARGIN * 2)) / sourceHeight
	);
	const width = Math.max(1, Math.round(sourceWidth * ratio));
	const height = Math.max(1, Math.round(sourceHeight * ratio));
	const offsetX = Math.round((OUTPUT_SIZE - width) / 2);
	const offsetY = Math.round((OUTPUT_SIZE - height) / 2);

	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const startX = bounds.minX + Math.floor((x * sourceWidth) / width);
			const endX = Math.max(
				startX + 1,
				bounds.minX + Math.floor(((x + 1) * sourceWidth) / width)
			);
			const startY = bounds.minY + Math.floor((y * sourceHeight) / height);
			const endY = Math.max(
				startY + 1,
				bounds.minY + Math.floor(((y + 1) * sourceHeight) / height)
			);

			let r = 0;
			let g = 0;
			let b = 0;
			let weight = 0;

			for (let sy = startY; sy < endY; sy++) {
				for (let sx = startX; sx < endX; sx++) {
					const index = sy * image.width + sx;
					const a = alpha[index];
					if (a <= 0) continue;
					const [dr, dg, db] = despill(index);
					r += dr * a;
					g += dg * a;
					b += db * a;
					weight += a;
				}
			}

			const total = (endX - startX) * (endY - startY);
			const coverage = weight / total;
			if (coverage < 0.02) continue;

			const target = ((offsetY + y) * OUTPUT_SIZE + offsetX + x) * 4;
			out[target] = Math.round(r / weight);
			out[target + 1] = Math.round(g / weight);
			out[target + 2] = Math.round(b / weight);
			out[target + 3] = Math.round(Math.min(1, coverage * 1.6) * 255);
		}
	}

	return out;
}

mkdirSync(targetDir, { recursive: true });

for (const job of JOBS) {
	const image = decode(readFileSync(join(sourceDir, job.from)));
	const matte = makeMatte(image, job.interiorLimit);
	const pixels = draw(image, matte);

	const png = new PNG({ width: OUTPUT_SIZE, height: OUTPUT_SIZE });
	png.data = Buffer.from(pixels);
	writeFileSync(join(targetDir, job.to), PNG.sync.write(png));

	console.log(`${job.from} -> ${job.to} key rgb(${matte.key.join(",")})`);
}
