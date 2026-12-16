import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
	alien,
	angela,
	arrowSprite,
	coin,
	conde,
	david,
	diamond,
	door,
	gem,
	heart,
	ojo,
	slime,
	star,
	switchSprite,
} from "./characters.mjs";
import {
	artDir,
	buildSheet,
	pngDir,
	postProcess,
	rasterize,
	svgDir,
	writePng,
} from "./svg.mjs";

const assetRoot = process.env.ASSET_DIR || resolve(artDir, "../src/assets");

const DAVID_IDLE = [
	{ bodyY: 0 },
	{ bodyY: 0 },
	{ bodyY: 1 },
	{ bodyY: 1 },
];

const DAVID_WALK = [
	{ leftLeg: -1, rightLeg: 1, leftArm: -1, rightArm: 1, bodyY: 0 },
	{ leftLeg: 0, rightLeg: 0, leftArm: 0, rightArm: 0, bodyY: -1 },
	{ leftLeg: 1, rightLeg: -1, leftArm: 1, rightArm: -1, bodyY: 0 },
	{ leftLeg: 0, rightLeg: 0, leftArm: 0, rightArm: 0, bodyY: -1 },
];

const ANGELA_IDLE = [
	{ bodyY: 0, hairSway: 0 },
	{ bodyY: 0, hairSway: 1 },
	{ bodyY: 1, hairSway: 0 },
	{ bodyY: 1, hairSway: -1 },
];

const CONDE_IDLE = [
	{ bodyY: 0 },
	{ bodyY: 1 },
	{ bodyY: 1 },
	{ bodyY: 0 },
];

const OJO_FRAMES = [
	{ irisX: 0, irisY: 0 },
	{ irisX: 1, irisY: -1 },
	{ irisX: 0, irisY: 1 },
	{ irisX: -1, irisY: 0 },
];

const ITEM_SPRITES = [
	["items/coin-1", coin(0)],
	["items/coin-2", coin(1)],
	["items/gem", gem()],
	["items/arrow", arrowSprite()],
	["items/door", door()],
	["items/switch-off", switchSprite(false)],
	["items/switch-on", switchSprite(true)],
	["items/heart-full", heart(false)],
	["items/heart-empty", heart(true)],
	["items/star", star()],
	["items/diamond", diamond()],
];

/*
   The characters come from the MiniMax sprite sheets, see
   process-sprite-sheet.mjs. These hand drawn frames are the fallback for when
   no image model is available: run the script with --characters.
*/
const CHARACTER_SPRITES = [
	["player/idle-1", david(DAVID_IDLE[0])],
	["player/idle-2", david(DAVID_IDLE[1])],
	["player/idle-3", david(DAVID_IDLE[2])],
	["player/idle-4", david(DAVID_IDLE[3])],
	["player/walk-1", david(DAVID_WALK[0])],
	["player/walk-2", david(DAVID_WALK[1])],
	["player/walk-3", david(DAVID_WALK[2])],
	["player/walk-4", david(DAVID_WALK[3])],
	["player/jump", david({ leftArm: -2, rightArm: -2, leftBoot: -2, rightBoot: -2 })],
	["player/fall", david({ leftArm: 1, rightArm: 1, leftLeg: -1, rightLeg: 1 })],

	["enemies/slime-idle-1", slime({})],
	["enemies/slime-idle-2", slime({ squash: 1 })],
	["enemies/slime-jump", slime({ stretch: 2 })],
	["enemies/slime-fall", slime({ squash: 2 })],

	["enemies/eye-1", ojo(OJO_FRAMES[0])],
	["enemies/eye-2", ojo(OJO_FRAMES[1])],
	["enemies/eye-3", ojo(OJO_FRAMES[2])],
	["enemies/eye-4", ojo(OJO_FRAMES[3])],

	["enemies/alien-1-a", alien(0, { bob: 0 })],
	["enemies/alien-1-b", alien(0, { bob: -1 })],
	["enemies/alien-2-a", alien(1, { bob: 0 })],
	["enemies/alien-2-b", alien(1, { bob: -1 })],
	["enemies/alien-3-a", alien(2, { bob: 0 })],
	["enemies/alien-3-b", alien(2, { bob: -1 })],
	["enemies/alien-4-a", alien(3, { bob: 0 })],
	["enemies/alien-4-b", alien(3, { bob: -1 })],

	["npcs/angela-1", angela(ANGELA_IDLE[0])],
	["npcs/angela-2", angela(ANGELA_IDLE[1])],
	["npcs/angela-3", angela(ANGELA_IDLE[2])],
	["npcs/angela-4", angela(ANGELA_IDLE[3])],

	["npcs/conde-1", conde(CONDE_IDLE[0])],
	["npcs/conde-2", conde(CONDE_IDLE[1])],
	["npcs/conde-3", conde(CONDE_IDLE[2])],
	["npcs/conde-4", conde(CONDE_IDLE[3])],
];

const withCharacters = process.argv.includes("--characters");
const jobs = withCharacters
	? [...ITEM_SPRITES, ...CHARACTER_SPRITES]
	: ITEM_SPRITES;

mkdirSync(svgDir, { recursive: true });
mkdirSync(pngDir, { recursive: true });

const sheetEntries = [];
const manifestPath = join(assetRoot, "sprites", "manifest.json");
const manifest = existsSync(manifestPath)
	? JSON.parse(readFileSync(manifestPath, "utf8"))
	: {};

// The hand drawn characters are a fallback: they go to their own folder so
// they never replace the frames that come from the concept sheets.
const fallbackDir = join(artDir, "sprites", "fallback");
if (withCharacters) mkdirSync(fallbackDir, { recursive: true });

for (const [name, svg] of jobs) {
	const markup = svg.toSvg();
	const safeName = name.replaceAll("/", "-");
	writeFileSync(join(svgDir, `${safeName}.svg`), markup);

	const png = postProcess(rasterize(markup));

	writePng(png, join(pngDir, `${safeName}.png`));
	writePng(
		png,
		withCharacters
			? join(fallbackDir, `${safeName}.png`)
			: join(assetRoot, "sprites", `${name}.png`)
	);

	manifest[name] = measure(png);
	sheetEntries.push({ name, png });
}

writeFileSync(
	manifestPath,
	`${JSON.stringify(manifest, null, "\t")}\n`
);

const sheet = buildSheet(sheetEntries, 4);
console.log(`rendered ${jobs.length} sprites`);
console.log(`contact sheet: ${sheet}`);

function measure(png) {
	let minX = png.width;
	let minY = png.height;
	let maxX = -1;
	let maxY = -1;

	for (let y = 0; y < png.height; y++) {
		for (let x = 0; x < png.width; x++) {
			if (png.data[(y * png.width + x) * 4 + 3] < 128) continue;
			minX = Math.min(minX, x);
			minY = Math.min(minY, y);
			maxX = Math.max(maxX, x);
			maxY = Math.max(maxY, y);
		}
	}

	return {
		width: png.width,
		height: png.height,
		feet: Math.round(((maxY + 1) / png.height) * 1000) / 1000,
		artWidth: maxX - minX + 1,
		artHeight: maxY - minY + 1,
	};
}
