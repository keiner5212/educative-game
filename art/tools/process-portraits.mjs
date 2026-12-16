/*
   Removes the flat backdrop from a painted portrait.
   The backdrop is a smooth gradient, so the removal grows the background
   region from the picture border and compares each pixel with the neighbour
   it grew from. The mask is then dilated by one pixel to kill the halo.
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

const JOBS = [
	{ from: "portrait-david.png", to: "portrait-david.png", size: 512, cutout: true },
	{ from: "portrait-angela.png", to: "portrait-angela.png", size: 512, cutout: true },
	{ from: "portrait-conde.png", to: "portrait-conde.png", size: 512, cutout: true },
	{ from: "portrait-monster.png", to: "portrait-monster.png", size: 512, cutout: false },
	{ from: "scene-ending.png", to: "ending.png", size: 960, cutout: false },
];

const MARGIN = 10;

function decode(buffer) {
	if (buffer[0] === 0xff && buffer[1] === 0xd8) {
		const decoded = jpeg.decode(buffer, { useTArray: true, maxMemoryUsageInMB: 1024 });
		return { data: decoded.data, width: decoded.width, height: decoded.height };
	}
	const decoded = PNG.sync.read(buffer);
	return { data: decoded.data, width: decoded.width, height: decoded.height };
}

function resize(image, size) {
	const ratio = size / Math.max(image.width, image.height);
	const width = Math.round(image.width * ratio);
	const height = Math.round(image.height * ratio);
	const out = new Uint8Array(width * height * 4);
	const scaleX = image.width / width;
	const scaleY = image.height / height;

	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			let r = 0;
			let g = 0;
			let b = 0;
			let a = 0;
			let count = 0;

			const startX = Math.floor(x * scaleX);
			const endX = Math.max(startX + 1, Math.floor((x + 1) * scaleX));
			const startY = Math.floor(y * scaleY);
			const endY = Math.max(startY + 1, Math.floor((y + 1) * scaleY));

			for (let sy = startY; sy < endY; sy++) {
				for (let sx = startX; sx < endX; sx++) {
					const index = (sy * image.width + sx) * 4;
					r += image.data[index];
					g += image.data[index + 1];
					b += image.data[index + 2];
					a += image.data[index + 3];
					count += 1;
				}
			}

			const target = (y * width + x) * 4;
			out[target] = Math.round(r / count);
			out[target + 1] = Math.round(g / count);
			out[target + 2] = Math.round(b / count);
			out[target + 3] = Math.round(a / count);
		}
	}

	return { data: out, width, height };
}

function removeBackdrop(image, margin = MARGIN) {
	const { width, height, data } = image;
	const background = new Uint8Array(width * height);
	const queue = new Int32Array(width * height);
	let head = 0;
	let tail = 0;

	const bounds = { min: [255, 255, 255], max: [0, 0, 0] };
	const sample = (index) => {
		for (let channel = 0; channel < 3; channel++) {
			const value = data[index * 4 + channel];
			bounds.min[channel] = Math.min(bounds.min[channel], value);
			bounds.max[channel] = Math.max(bounds.max[channel], value);
		}
	};

	const patch = 24;
	for (let y = 0; y < patch; y++) {
		for (let x = 0; x < patch; x++) {
			sample(y * width + x);
			sample(y * width + (width - 1 - x));
			sample((height - 1 - y) * width + x);
			sample((height - 1 - y) * width + (width - 1 - x));
		}
	}

	const isBackdrop = (index) => {
		const r = data[index * 4];
		const g = data[index * 4 + 1];
		const b = data[index * 4 + 2];

		for (let channel = 0; channel < 3; channel++) {
			const value = data[index * 4 + channel];
			if (value < bounds.min[channel] - margin) return false;
			if (value > bounds.max[channel] + margin) return false;
		}
		return b - r >= 5 && b - g >= 7;
	};

	const push = (index) => {
		if (background[index]) return;
		if (!isBackdrop(index)) return;
		background[index] = 1;
		queue[tail++] = index;
	};

	for (let x = 0; x < width; x++) {
		push(x);
		push((height - 1) * width + x);
	}
	for (let y = 0; y < height; y++) {
		push(y * width);
		push(y * width + width - 1);
	}

	while (head < tail) {
		const index = queue[head++];
		const x = index % width;
		const y = (index / width) | 0;

		if (x > 0) push(index - 1);
		if (x < width - 1) push(index + 1);
		if (y > 0) push(index - width);
		if (y < height - 1) push(index + width);
	}

	const grown = new Uint8Array(background);
	for (let y = 1; y < height - 1; y++) {
		for (let x = 1; x < width - 1; x++) {
			const index = y * width + x;
			if (background[index]) continue;
			if (
				background[index - 1] ||
				background[index + 1] ||
				background[index - width] ||
				background[index + width]
			) {
				grown[index] = 1;
			}
		}
	}

	for (let index = 0; index < width * height; index++) {
		if (grown[index]) data[index * 4 + 3] = 0;
	}

	removeIslands(image, grown);

	return image;
}

/** Drops foreground specks left over from the backdrop. */
function removeIslands(image, background) {
	const { width, height, data } = image;
	const seen = new Uint8Array(width * height);
	const component = new Int32Array(width * height);
	const stack = new Int32Array(width * height);
	const minimum = 1500;

	for (let start = 0; start < width * height; start++) {
		if (seen[start] || background[start]) continue;

		let top = 0;
		let count = 0;
		stack[top++] = start;
		seen[start] = 1;

		while (top > 0) {
			const index = stack[--top];
			component[count++] = index;
			const x = index % width;
			const y = (index / width) | 0;

			const visit = (neighbour) => {
				if (seen[neighbour] || background[neighbour]) return;
				seen[neighbour] = 1;
				stack[top++] = neighbour;
			};

			if (x > 0) visit(index - 1);
			if (x < width - 1) visit(index + 1);
			if (y > 0) visit(index - width);
			if (y < height - 1) visit(index + width);
		}

		if (count >= minimum) continue;

		for (let index = 0; index < count; index++) {
			data[component[index] * 4 + 3] = 0;
		}
	}
}

mkdirSync(targetDir, { recursive: true });

for (const job of JOBS) {
	const buffer = readFileSync(join(sourceDir, job.from));
	const decoded = decode(buffer);
	const resized = resize(decoded, job.size);

	if (job.cutout) removeBackdrop(resized);

	const png = new PNG({ width: resized.width, height: resized.height });
	png.data = Buffer.from(resized.data);

	const target = join(targetDir, job.to);
	writeFileSync(target, PNG.sync.write(png));
	console.log(
		`${job.from} -> ${job.to} (${resized.width}x${resized.height}${job.cutout ? ", cutout" : ""})`
	);
}
