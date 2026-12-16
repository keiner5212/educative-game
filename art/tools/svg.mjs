import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import { PNG } from "pngjs";

const here = dirname(fileURLToPath(import.meta.url));
const artDir = process.env.ART_DIR || resolve(here, "..");
const svgDir = join(artDir, "sprites", "svg");
const pngDir = join(artDir, "sprites", "png");
const sheetPath = join(artDir, "sprites", "contact-sheet.png");

const C = {
	outline: "#12101a",
	outlineSoft: "#241b2e",

	skin: "#f7a8c4",
	skinLight: "#ffd3e4",
	skinShade: "#d97fa5",
	skinDark: "#a8547d",
	skinPale: "#e8d3c8",
	skinPaleShade: "#c4a89c",

	hair: "#23222b",
	hairLight: "#3d3c4a",
	hairDark: "#141319",

	jacket: "#1a3fbe",
	jacketDark: "#0c1f7a",
	jacketLight: "#3f6ae8",
	cuff: "#fff0f6",

	pants: "#2a2833",
	pantsDark: "#16151d",
	boot: "#0c0b12",
	bootDark: "#05050a",

	white: "#f7f4ec",
	gold: "#f2d05a",
	goldLight: "#fff0b0",
	goldMid: "#d4a93a",
	goldDark: "#9c7420",

	dress: "#8a5cc4",
	dressDark: "#5a3a86",
	dressLight: "#b48ce8",

	coat: "#3f8a4a",
	coatDark: "#25612d",
	coatLight: "#61b06a",

	slime: "#7ad64a",
	slimeMid: "#4fae4a",
	slimeDark: "#2a7a37",
	slimeDeep: "#17572a",

	iris: "#d94f4f",
	irisDark: "#8f2b2b",
	lid: "#3a2350",
	lidDark: "#241436",

	alien: "#9ade4a",
	alienMid: "#5f9a2f",
	alienDark: "#35611c",
	purple: "#b45ce0",
	purpleMid: "#7b3aa0",
	purpleDark: "#4d2368",
	amber: "#f0a33c",
	amberMid: "#c07424",
	amberDark: "#8a4f14",

	gem: "#4aa8e8",
	gemDark: "#2a6aa8",
	gemLight: "#a8e0ff",
	diamond: "#58e0d8",
	diamondDark: "#2a8a94",
	diamondLight: "#c8fff6",
	wood: "#8a5a2a",
	woodLight: "#c98d4a",
	metal: "#c8ccd8",
	door: "#5a4a3a",
	doorDark: "#33281f",
	doorLight: "#8a7560",
	stone: "#8a8494",
	stoneDark: "#575263",
	heart: "#e04a5a",
	heartDark: "#9c2434",
	heartLight: "#ff9aa8",
	heartEmpty: "#3a2a3a",
};

const PALETTE = Object.values(C).map((hex) => [
	parseInt(hex.slice(1, 3), 16),
	parseInt(hex.slice(3, 5), 16),
	parseInt(hex.slice(5, 7), 16),
]);

class Svg {
	constructor(width, height = width) {
		this.width = width;
		this.height = height;
		this.parts = [];
	}

	rect(x, y, w, h, fill) {
		this.parts.push(
			`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
		);
		return this;
	}

	poly(points, fill) {
		const pointsAttr = points.map(([x, y]) => `${x},${y}`).join(" ");
		this.parts.push(`<polygon points="${pointsAttr}" fill="${fill}"/>`);
		return this;
	}

	ellipse(cx, cy, rx, ry, fill) {
		for (let y = -ry; y <= ry; y++) {
			const ratio = 1 - (y * y) / (ry * ry);
			const dx = Math.round(rx * Math.sqrt(Math.max(0, ratio)));
			if (dx === 0) continue;
			this.rect(cx - dx, cy + y, dx * 2 + 1, 1, fill);
		}
		return this;
	}

	toSvg() {
		return [
			`<svg xmlns="http://www.w3.org/2000/svg" width="${this.width}" height="${this.height}" viewBox="0 0 ${this.width} ${this.height}" shape-rendering="crispEdges">`,
			...this.parts,
			"</svg>",
		].join("");
	}
}

function nearestColor(r, g, b) {
	let best = PALETTE[0];
	let bestDistance = Infinity;

	for (const color of PALETTE) {
		const distance =
			(color[0] - r) ** 2 + (color[1] - g) ** 2 + (color[2] - b) ** 2;
		if (distance < bestDistance) {
			bestDistance = distance;
			best = color;
		}
	}

	return best;
}

function rasterize(svg) {
	const resvg = new Resvg(svg, {
		fitTo: { mode: "original" },
		shapeRendering: 2,
	});
	const rendered = resvg.render();
	return PNG.sync.read(Buffer.from(rendered.asPng()));
}

function postProcess(png) {
	const pixels = png.data;
	const { width, height } = png;
	const opaque = new Uint8Array(width * height);

	for (let i = 0; i < width * height; i++) {
		opaque[i] = pixels[i * 4 + 3] >= 128 ? 1 : 0;
	}

	for (let i = 0; i < width * height; i++) {
		if (!opaque[i]) continue;
		const [r, g, b] = nearestColor(
			pixels[i * 4],
			pixels[i * 4 + 1],
			pixels[i * 4 + 2]
		);
		pixels[i * 4] = r;
		pixels[i * 4 + 1] = g;
		pixels[i * 4 + 2] = b;
		pixels[i * 4 + 3] = 255;
	}

	const outline = [
		parseInt(C.outline.slice(1, 3), 16),
		parseInt(C.outline.slice(3, 5), 16),
		parseInt(C.outline.slice(5, 7), 16),
	];

	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const index = y * width + x;
			if (opaque[index]) continue;

			const neighbour =
				(x > 0 && opaque[index - 1]) ||
				(x < width - 1 && opaque[index + 1]) ||
				(y > 0 && opaque[index - width]) ||
				(y < height - 1 && opaque[index + width]);

			if (!neighbour) continue;

			pixels[index * 4] = outline[0];
			pixels[index * 4 + 1] = outline[1];
			pixels[index * 4 + 2] = outline[2];
			pixels[index * 4 + 3] = 255;
		}
	}

	return png;
}

function writePng(png, path) {
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, PNG.sync.write(png));
}

export function buildSheet(entries, zoom = 4) {
	const cell = 32 * zoom + 2;
	const columns = 8;
	const rows = Math.ceil(entries.length / columns);
	const sheet = new PNG({
		width: columns * cell,
		height: rows * cell,
	});

	for (let i = 0; i < sheet.width * sheet.height; i++) {
		const x = i % sheet.width;
		const y = Math.floor(i / sheet.width);
		const checker = ((x >> 4) + (y >> 4)) % 2 === 0 ? 60 : 45;
		sheet.data[i * 4] = checker;
		sheet.data[i * 4 + 1] = checker;
		sheet.data[i * 4 + 2] = checker;
		sheet.data[i * 4 + 3] = 255;
	}

	entries.forEach((entry, index) => {
		const source = entry.png;
		const column = index % columns;
		const row = Math.floor(index / columns);
		const offsetX = column * cell + 1;
		const offsetY = row * cell + 1;

		for (let y = 0; y < source.height; y++) {
			for (let x = 0; x < source.width; x++) {
				const sourceIndex = (y * entry.size + x) * 4;
				const alpha = source.data[sourceIndex + 3];
				if (alpha === 0) continue;

				const target = ((offsetY + y) * sheet.width + offsetX + x) * 4;
				sheet.data[target] = source.data[sourceIndex];
				sheet.data[target + 1] = source.data[sourceIndex + 1];
				sheet.data[target + 2] = source.data[sourceIndex + 2];
				sheet.data[target + 3] = 255;
			}
		}
	});

	writePng(sheet, sheetPath);
	return sheetPath;
}

export { C, Svg, rasterize, postProcess, writePng, svgDir, pngDir, sheetPath, artDir };
