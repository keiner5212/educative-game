# Art pipeline

The in-game sprites are generated from source, never hand edited.

1. **Concept sheets** (`tools/generate-minimax.mjs`): a text to image model
   (`MiniMax-H3-Image`) renders the sprite sheets (3x2 panels of the same
   character on a flat chroma key background) and the portrait plates. The
   sheets fix the silhouette, the costume and the palette of every character.
2. **Sprites** (`tools/process-sprite-sheet.mjs`): every panel is cut, despilled
   and scaled into a 48x48 frame, and the manifest records the real bounds of
   the art.
3. **Portraits** (`tools/process-cutouts.mjs`): the chroma key of the portrait
   plates is matted, despilled and cropped into a transparent 512x512 image.
4. **Items** (`tools/build-sprites.mjs`): the coins, the gems, the stars and the
   rest are authored as SVG, rasterised, quantised to the shared palette and
   given a one pixel outline.

## Regenerate the concept sheets

```sh
# The key lives in .secrets/minimax.env and is gitignored
node art/tools/generate-minimax.mjs                 # every sheet
node art/tools/generate-minimax.mjs sprite-david    # only one
```

The output lands in `art/concepts/minimax/`.

## Regenerate the sprites

```sh
cd art/tools
node process-sprite-sheet.mjs sprite-david player idle-1,walk-1,walk-2,walk-3,jump,fall 40
```

The arguments are the sheet, the folder inside `src/assets/sprites`, the frame
names and the height of the character inside the 48x48 frame. The manifest is
updated with the bounds of the art.

## Regenerate the portraits

```sh
cd art/tools
node process-cutouts.mjs
```

## Working without an image model

```sh
cd art/tools
npm install
node build-sprites.mjs            # items
node build-sprites.mjs --characters   # hand drawn fallback frames
```

The generated frames, the SVG sources and the review sheets are ignored by git,
only the files that the game loads are tracked.

## Palette

`tools/svg.mjs` holds the palette. Every sprite is quantised to it, so adding
a colour there changes the whole set consistently. The palette is organised in
ramps (skin, hair, jacket, slime, alien, lid) plus one shared outline colour.
