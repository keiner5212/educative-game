/*
   MiniMax H3-Image client for the concept sheets.
   Reads the API key from .secrets/minimax.env (gitignored) and nothing else.
   Run: node art/tools/generate-minimax.mjs [sheet-name ...]
*/

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const project = resolve(here, "..", "..");
const secretsPath = join(project, ".secrets", "minimax.env");
const outDir = join(project, "art", "concepts", "minimax");

function readKey() {
	if (!existsSync(secretsPath)) {
		return null;
	}
	const content = readFileSync(secretsPath, "utf8");
	const match = content.match(/^MINIMAX_API_KEY=(.+)$/m);
	return match ? match[1].trim().replace(/^["']|["']$/g, "") : null;
}

const apiKey = readKey();
if (!apiKey) {
	console.error(`
No API key found.

Create the file  .secrets/minimax.env  with a single line:

	MINIMAX_API_KEY=your_key_here

The file is gitignored and only this script reads it.
`);
	process.exit(1);
}

const CUTOUT =
	"visual novel character portrait, painted anime realism, dramatic rim lighting, " +
	"dark fantasy palette of deep violet, midnight blue and antique gold, bust shot, " +
	"centered composition, full head and shoulders visible, sharp focus, no text, no watermark, " +
	"isolated on a flat solid chroma key background, no shadow cast on the background, " +
	"no light of the background colour on the character";

const CUTOUT_JOBS = [
	{
		name: "cutout-david",
		prompt:
			"A young hero with a huge wild spiky black hair, warm brown eyes, an open royal blue " +
			"jacket with white trim over a bare chest, a determined smile. " +
			CUTOUT +
			", flat solid bright green chroma key background",
	},
	{
		name: "cutout-angela",
		prompt:
			"A young woman with long golden blonde hair, soft violet eyes, a violet and purple " +
			"dress with lace, a gentle sad smile. " +
			CUTOUT +
			", flat solid bright green chroma key background",
	},
	{
		name: "cutout-conde",
		prompt:
			"A sinister pale count with wild black spiky hair, dark green long coat with a high " +
			"collar, tired red eyes, a mocking half smile. " +
			CUTOUT +
			", flat solid magenta chroma key background",
	},
	{
		name: "cutout-monster",
		prompt:
			"A menacing shadow creature with a single glowing red eye and jagged dark purple " +
			"eyelids, floating, whole body visible. " +
			CUTOUT +
			", flat solid magenta chroma key background",
	},
];

const SHEET_FRAME =
	"pixel art sprite sheet, exactly 3 columns and 2 rows of six equal square panels, " +
	"no grid lines and no gaps between the panels. Each panel shows the SAME character, " +
	"small chibi proportions, full body visible and centered in its panel. " +
	"Bold black outlines, flat cel shading, limited palette, crisp pixel art, " +
	"flat solid chroma key background in every panel, no text, no watermark";

const SHEETS = [
	{
		name: "sprite-david",
		prompt:
			SHEET_FRAME +
			" The character is a young hero with huge spiky black hair, open royal blue jacket " +
			"with white trim, bare chest, dark trousers and brown boots. " +
			"Panels in reading order: standing still with the arms down at the sides, standing " +
			"still breathing in with the chest raised and the arms a little away from the body, " +
			"walking with the left leg forward, walking with the right leg forward, jumping " +
			"upwards, falling downwards. " +
			"Flat solid bright green chroma key background in every panel.",
	},
	{
		name: "sprite-slime",
		prompt:
			SHEET_FRAME +
			" The character is a cute round teal green slime blob monster with two big white eyes " +
			"with black pupils, a glossy white highlight on top and a small smile. " +
			"Panels in reading order: standing idle, squashed flat on the ground, wobbling to the " +
			"left, jumping upwards, falling downwards, angry with narrowed eyes. " +
			"Flat solid magenta chroma key background in every panel.",
	},
	{
		name: "sprite-eye",
		prompt:
			SHEET_FRAME +
			" The character is a floating evil eye monster: a white eyeball with a bright red iris " +
			"and a black pupil, framed by jagged dark purple eyelids. " +
			"Panels in reading order: iris centred, iris looking up and to the right, iris looking " +
			"down, iris looking left, eyelids half closed, eyelids wide open. " +
			"Flat solid green chroma key background in every panel.",
	},
	{
		name: "sprite-alien-1",
		prompt:
			SHEET_FRAME +
			" The character is a small round lime green alien creature with two big black eyes and " +
			"tiny stubby legs. " +
			"Panels in reading order: standing idle, tilted to the right, tilted to the left, " +
			"jumping upwards, falling downwards, waving. " +
			"Flat solid magenta chroma key background in every panel.",
	},
	{
		name: "sprite-alien-2",
		prompt:
			SHEET_FRAME +
			" The character is a small round teal alien creature with three small black eyes and " +
			"tiny stubby legs. " +
			"Panels in reading order: standing idle, tilted to the right, tilted to the left, " +
			"jumping upwards, falling downwards, waving. " +
			"Flat solid magenta chroma key background in every panel.",
	},
	{
		name: "sprite-alien-3",
		prompt:
			SHEET_FRAME +
			" The character is a small round violet purple alien creature with one big black eye and " +
			"tiny stubby legs. " +
			"Panels in reading order: standing idle, tilted to the right, tilted to the left, " +
			"jumping upwards, falling downwards, waving. " +
			"Flat solid green chroma key background in every panel.",
	},
	{
		name: "sprite-alien-4",
		prompt:
			SHEET_FRAME +
			" The character is a small round amber orange alien creature with two small horns, two " +
			"black eyes and tiny stubby legs. " +
			"Panels in reading order: standing idle, tilted to the right, tilted to the left, " +
			"jumping upwards, falling downwards, waving. " +
			"Flat solid green chroma key background in every panel.",
	},
	{
		name: "sprite-angela",
		prompt:
			SHEET_FRAME +
			" The character is a young woman with long golden blonde hair, a violet and " +
			"purple dress with white trim, dark boots and soft violet eyes. " +
			"Panels in reading order: standing still with the arms down at the sides, standing " +
			"still breathing in with the arms a little away from the body, walking with the " +
			"left leg forward, walking with the right leg forward, jumping upwards, falling " +
			"downwards. " +
			"Flat solid bright green chroma key background in every panel.",
	},
	{
		name: "sprite-conde",
		prompt:
			SHEET_FRAME +
			" The character is a sinister pale count with wild spiky black hair, a dark green long coat " +
			"with a high collar and tired red eyes. " +
			"Panels in reading order: standing idle, breathing in, breathing out, arms raised, " +
			"laughing, smirking. " +
			"Flat solid magenta chroma key background in every panel.",
	},
].map((job) => ({ ...job, size: "1536x1024" }));

mkdirSync(outDir, { recursive: true });

const only = process.argv.slice(2);
const all = [...SHEETS, ...CUTOUT_JOBS.map((job) => ({ ...job, size: "1024x1024" }))];
const jobs = only.length > 0 ? all.filter((job) => only.includes(job.name)) : all;

for (const job of jobs) {
	const target = join(outDir, `${job.name}.png`);
	if (existsSync(target)) {
		console.log(`skip ${job.name} (already generated)`);
		continue;
	}

	console.log(`generating ${job.name} ...`);

	const response = await fetch("https://api.minimax.io/v1/images/generations", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`,
		},
		body: JSON.stringify({
			model: "MiniMax-H3-Image",
			prompt: job.prompt,
			n: 1,
			size: job.size ?? "1024x1024",
			response_format: "url",
			disable_prompt_enhanced: true,
		}),
		signal: AbortSignal.timeout(600_000),
	});

	if (!response.ok) {
		const detail = await response.text();
		console.error(`  failed ${response.status}: ${detail.slice(0, 400)}`);
		continue;
	}

	const payload = await response.json();
	const url = payload?.data?.[0]?.url;
	if (!url) {
		console.error(`  no image in response: ${JSON.stringify(payload).slice(0, 400)}`);
		continue;
	}

	const image = await fetch(url);
	const buffer = Buffer.from(await image.arrayBuffer());
	writeFileSync(target, buffer);
	console.log(`  saved ${target} (${Math.round(buffer.length / 1024)} KB)`);
}
