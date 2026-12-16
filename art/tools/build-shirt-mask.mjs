/*
   Cuts the jacket out of the player frames.

   The shop recolours the clothes of the hero, so the jacket needs to be a
   layer of its own: a mask with the same pixels as the jacket and a grey
   ramp that keeps the light and the shadow of the original. The game draws
   the mask over the body with the colour of the outfit.

   The frames come from the concept sheets, see process-sprite-sheet.mjs.
   Run: node build-shirt-mask.mjs
*/

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";

const here = fileURLToPath(new URL(".", import.meta.url));
const project = resolve(here, "../..");
const framesDir = join(project, "src", "assets", "sprites", "player");
const maskDir = join(framesDir, "shirt");

const FRAMES = ["idle-1", "idle-2", "walk-1", "walk-2", "walk-3", "jump", "fall"];

/** A pixel of the jacket: blue, and not one of the white trims. */
function isJacket(r, g, b) {
    return b > r && b > g && b - r > 15 && b - g > 10 && r < 140;
}

/** The bright core of the jacket, used to flood the whole garment. */
function isCore(r, g, b) {
    return b > 120 && b - r > 70 && b - g > 60;
}

function jacketPixels(png) {
    const { width, height, data } = png;
    const mask = new Uint8Array(width * height);

    for (let index = 0; index < width * height; index++) {
        const offset = index * 4;
        if (data[offset + 3] === 0) continue;
        const r = data[offset];
        const g = data[offset + 1];
        const b = data[offset + 2];
        if (!isCore(r, g, b)) continue;

        mask[index] = 1;
        const stack = [index];
        while (stack.length > 0) {
            const current = stack.pop();
            const x = current % width;
            const y = (current / width) | 0;
            const neighbours = [
                x > 0 ? current - 1 : -1,
                x < width - 1 ? current + 1 : -1,
                y > 0 ? current - width : -1,
                y < height - 1 ? current + width : -1,
            ];
            for (const neighbour of neighbours) {
                if (neighbour < 0 || mask[neighbour]) continue;
                const offset = neighbour * 4;
                if (data[offset + 3] === 0) continue;
                if (!isJacket(data[offset], data[offset + 1], data[offset + 2])) continue;
                mask[neighbour] = 1;
                stack.push(neighbour);
            }
        }
    }

    return mask;
}

mkdirSync(maskDir, { recursive: true });

const masks = FRAMES.map((name) => {
    const path = join(framesDir, `${name}.png`);
    if (!existsSync(path)) throw new Error(`Missing frame ${path}`);
    const png = PNG.sync.read(readFileSync(path));
    return { name, png, mask: jacketPixels(png) };
});

// Every frame shares one ramp, so the outfit keeps the same light in the
// whole animation.
let brightest = 0;
for (const { png, mask } of masks) {
    for (let index = 0; index < mask.length; index++) {
        if (!mask[index]) continue;
        const offset = index * 4;
        const value = Math.max(png.data[offset], png.data[offset + 1], png.data[offset + 2]);
        brightest = Math.max(brightest, value);
    }
}

for (const { name, png, mask } of masks) {
    const out = new PNG({ width: png.width, height: png.height });
    let count = 0;
    for (let index = 0; index < mask.length; index++) {
        if (!mask[index]) continue;
        const offset = index * 4;
        const value = Math.max(png.data[offset], png.data[offset + 1], png.data[offset + 2]);
        const shade = Math.round((value / brightest) * 255);
        out.data[offset] = shade;
        out.data[offset + 1] = shade;
        out.data[offset + 2] = shade;
        out.data[offset + 3] = 255;
        count += 1;
    }
    writeFileSync(join(maskDir, `${name}.png`), PNG.sync.write(out));
    console.log(`${name}: ${count} jacket pixels, brightest ${brightest}`);
}
