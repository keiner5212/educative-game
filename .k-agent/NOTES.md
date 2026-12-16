# Project notes

## Art pipeline
- Characters come from MiniMax H3 sheets in `art/concepts/minimax/sprite-*.png` (3x2 panels, chroma key). `art/tools/generate-minimax.mjs` asks for them and skips the ones that exist.
- Re-slice a sheet: `node art/tools/process-sprite-sheet.mjs <sheet> <target-subdir> <name1,name2,...> <height>` from `art/tools`. Sprites are 48x48; the height is per character (David 40, slime 26, eye 30, aliens 22, Conde 42).
- Portraits: `node art/tools/process-cutouts.mjs` keys `cutout-*.png` into `src/assets/scenes/portrait-*.png`.
- Items: `node art/tools/build-sprites.mjs` (SVG to PNG, updates the manifest without touching the characters); `--characters` writes the hand drawn fallback to `art/sprites/fallback/`.

## Physics and levels
- The jump is a standard variable jump: the key edges are read every frame (a release that happens on the ground must never stay in the queue), a tap keeps `JUMP_CUT_SPEED` and a full press reaches `JUMP_REACH` (125 px) with a `JUMP_DISTANCE` of 202 px.
- The levels are built from those numbers: steps of 80 px, pits of at most 170 px, enemies shorter than the jump. `pnpm check:levels` (`scripts/check-levels.mts`) verifies every platform, star, diamond and target.
- The arrow follows a fixed 30 degree arc (`Physics.ARROW_ANGLE`); the wall targets sit at the height that arc crosses from the ground in front of them.

## Pixi quirks in this project
- Load textures with HTMLImageElement: `Assets.init({ preferences: { preferCreateImageBitmap: false, preferWorkers: false } })` and one `Assets.load([...urls])` batch. The ImageBitmap path mixes bitmaps between URLs and the parallel per-URL loads leave textures black.
- The backdrop texture can upload as black on the first frames of a level; `buildLevelScene` rebuilds it on the third `sync()`.
- `?renderer=webgl` forces WebGL instead of WebGPU.

## Audio
- One music instance only: `sound.play(..., { singleInstance: true })` plus the `isPlaying` guard in `src/game/audio.ts`.
- The library auto pause is off (`sound.disableAutoPause = true`); the blur and focus pause is handled in `src/game/audio.ts`.

## Deploy
- Vercel: the Node version is pinned in `package.json` (`engines.node`), `vercel.json` fixes the build command (`pnpm build`), the output folder (`dist`) and the install (`pnpm install --frozen-lockfile`).
- Node 20 is refused by Vercel; the dashboard pin and the `engines` field must agree. Only `pnpm-lock.yaml` is tracked.

## Development
- Dev hashes (only with the dev server): `#play`, `#play-N`, `#play-space`, `#play-walk`, `#play-jump`, `#play-shoot`, `#play-probe`, `#shop`, `#settings`, `#riddle`, `#result`.
- Progress lives in localStorage under `enigma-world-save` (hero name, stars per level, diamonds, lives bonus, wildcards).
