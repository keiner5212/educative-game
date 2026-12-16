import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const pngDir = join(root, "sprites", "png");

const names = process.argv.slice(2);
const zoom = 10;
const cell = 32 * zoom + 4;
const columns = Math.min(6, names.length);
const rows = Math.ceil(names.length / columns);

const sheet = new PNG({ width: columns * cell, height: rows * cell });

for (let i = 0; i < sheet.width * sheet.height; i++) {
	const x = i % sheet.width;
	const y = Math.floor(i / sheet.width);
	const checker = ((x >> 4) + (y >> 4)) % 2 === 0 ? 70 : 55;
	sheet.data[i * 4] = checker;
	sheet.data[i * 4 + 1] = checker;
	sheet.data[i * 4 + 2] = checker;
	sheet.data[i * 4 + 3] = 255;
}

names.forEach((name, index) => {
	const source = PNG.sync.read(readFileSync(join(pngDir, `${name}.png`)));
	const column = index % columns;
	const row = Math.floor(index / columns);
	const offsetX = column * cell + 2;
	const offsetY = row * cell + 2;

	for (let y = 0; y < source.height; y++) {
		for (let x = 0; x < source.width; x++) {
			const sourceIndex = (y * source.width + x) * 4;
			if (source.data[sourceIndex + 3] === 0) continue;

			for (let py = 0; py < zoom; py++) {
				for (let px = 0; px < zoom; px++) {
					const target =
						((offsetY + y * zoom + py) * sheet.width +
							offsetX +
							x * zoom +
							px) *
						4;
					sheet.data[target] = source.data[sourceIndex];
					sheet.data[target + 1] = source.data[sourceIndex + 1];
					sheet.data[target + 2] = source.data[sourceIndex + 2];
					sheet.data[target + 3] = 255;
				}
			}
		}
	}
});

const out = join(root, "sprites", "review.png");
writeFileSync(out, PNG.sync.write(sheet));
console.log(out);
