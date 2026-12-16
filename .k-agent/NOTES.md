# Project notes

## Art pipeline
- Characters come from MiniMax H3 sheets in `art/concepts/minimax/sprite-*.png` (3x2 panels, chroma key).
- Re-slice a sheet: `node art/tools/process-sprite-sheet.mjs <sheet> <target-subdir> <name1,name2,...> <height>` from `art/tools`. Sprites are 48x48; the height is per character (David 40, slime 26, eye 30, aliens 22, Angela 38, Conde 42).
- Portraits: `node art/tools/process-cutouts.mjs` keys `cutout-*.png` into `src/assets/scenes/portrait-*.png`.
- Items: `node art/tools/build-sprites.mjs` (SVG to PNG, updates the manifest without touching the characters).

## Pixi quirks in this project
- Load textures with HTMLImageElement: `Assets.init({ preferences: { preferCreateImageBitmap: false, preferWorkers: false } })` and one `Assets.load([...urls])` batch. The ImageBitmap path mixes bitmaps between URLs and the parallel per-URL loads leave textures black.
- The backdrop texture can upload as black on the first frames of a level; `buildLevelScene` rebuilds it on the third `sync()`.
- `?renderer=webgl` forces WebGL instead of WebGPU.

## Development
- Dev hashes (only with the dev server): `#play`, `#play-N`, `#shop`, `#riddle`, `#result` open the screens without playing.
- Progress lives in localStorage under `enigma-world-save` (hero name, stars per level, diamonds, lives bonus, wildcards).
