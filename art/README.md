# Art pipeline

The in-game sprites are generated from source, never hand edited. Two stages
run in Docker:

1. **Concept art** (`docker/Dockerfile.concepts`): a small diffusion model
   (`stabilityai/sd-turbo`) renders 512x512 concept sheets on the GPU. The
   concepts fix the silhouette, the costume and the palette of every character.
2. **Sprites** (`docker/Dockerfile.sprites`): every frame is authored as SVG
   (`tools/characters.mjs`), rasterised at the sprite size with `crispEdges`,
   quantised to the shared palette and given a one pixel outline.

## Regenerate the concepts

```sh
cd art
docker build -f docker/Dockerfile.concepts -t educative-art-concepts .
docker run --rm --gpus all -v "$PWD/concepts:/out" educative-art-concepts
```

The output lands in `art/concepts/`.

## Regenerate the sprites

```sh
cd art
docker build -f docker/Dockerfile.sprites -t educative-art-sprites .
cd ..
docker run --rm \
  -v "$PWD/art:/workspace/art" \
  -v "$PWD/src/assets/img:/out" \
  educative-art-sprites
```

This writes:

- `art/sprites/svg/<frame>.svg` - the vector source of every frame.
- `art/sprites/png/<frame>.png` - the rendered frame.
- `art/sprites/contact-sheet.png` - every frame on a checkerboard for review.
- `src/assets/img/**` - the files the game loads, replacing the previous ones.

## Working without Docker

```sh
cd art/tools
npm install
node build-sprites.mjs
node review.mjs david-idle-1 david-walk-1 slime-idle-1 ojo-1
```

`review.mjs` writes a zoomed sheet to `art/sprites/review.png` so single
frames can be inspected.

## Palette

`tools/svg.mjs` holds the palette. Every sprite is quantised to it, so adding
a colour there changes the whole set consistently. The palette is organised in
ramps (skin, hair, jacket, slime, alien, lid) plus one shared outline colour.
