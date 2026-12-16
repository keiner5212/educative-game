# Project notes

## Art pipeline
- Characters come from MiniMax H3 sheets in `art/concepts/minimax/sprite-*.png` (3x2 panels, chroma key). `art/tools/generate-minimax.mjs` asks for them and skips the ones that exist.
- Re-slice a sheet: `node art/tools/process-sprite-sheet.mjs <sheet> <target-subdir> <name1,name2,...> <height>` from `art/tools`. Sprites are 48x48; the height is per character (David 40, slime 26, eye 30, aliens 22, Conde 42).
- The David sheet panels are, in order: standing, standing, walking left, walking right, jumping, falling. The walk cycle uses the second panel as the pass pose.
- The jacket of the hero: `node art/tools/build-shirt-mask.mjs` cuts it out of the frames into `src/assets/sprites/player/shirt/*.png` with a grey ramp. The game and the shop paint that mask with the colour of the outfit.
- Portraits: `node art/tools/process-cutouts.mjs` keys `cutout-conde.png` into `src/assets/scenes/portrait-conde.png` (the art of the menu).
- Items: `node art/tools/build-sprites.mjs` (SVG to PNG, updates the manifest without touching the characters); `--characters` writes the hand drawn fallback to `art/sprites/fallback/`.

## Physics and levels
- The jump is a standard variable jump: the key edges are read every frame (a release that happens on the ground must never stay in the queue), a tap keeps `JUMP_CUT_SPEED` and a full press reaches `JUMP_REACH` (125 px) with a `JUMP_DISTANCE` of 202 px.
- The levels are built from those numbers: steps of 80 px, pits of at most 170 px, enemies shorter than the jump. `pnpm check:levels` (`scripts/check-levels.mts`) verifies every platform, star, diamond and button.
- The tile band of a platform hangs under its walking surface, so the top of the tile is where the hero stands.
- A button has no height of its own: `surfaceHeight(level, x)` gives the surface under it and the button stands on it.
- No enemy may walk over the spawn: the world holds a `safeLine` (`spawnX + Gameplay.SPAWN_SAFE_ZONE`), the patrols are cut there and the world pushes any enemy that crosses it back.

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
- Dev hashes (only with the dev server): `#play`, `#play-N`, `#play-space`, `#play-walk`, `#play-jump`, `#play-probe`, `#play-story`, `#play-goto-N`, `#shop`, `#settings`, `#riddle`, `#result`.
- The dialogues are a visual novel: the scene is a background, the actor is a sprite of the character and the text box sits at the bottom.
- Progress lives in localStorage under `enigma-world-save` (hero name, stars per level, diamonds, coins, outfit, lives bonus, wildcards).
