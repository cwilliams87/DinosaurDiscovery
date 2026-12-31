# Modern view: 16-bit top-down art (A Link to the Past / Harvest Moon style)

Written with the `create-game-assets` workflow, scaled to hand-authored vector sources that are pixelised by a script.

## Frame
- Phaser 4, 1280x720, top-down 3/4 view: grid cells are squares, +y is down, things stand upright and "z" lifts them up the screen (`src/views/iso/proj.js`; the folder keeps its old `iso` name).
- Interiors use 48-px cells (1 art pixel = 3 screen px); outdoor scenes, the junction map and the mine call `setGrid(64)` for 64-px cells (1 art pixel = 4 screen px), a bigger playfield. Sprites use nearest-neighbour filtering and whole-number scales, so pixels stay hard. The big boards (desert, swamp, tunnel, sea) use 18-36 px cells and set the player to scale 1/3 so its pixels are 1:1.
- Anchor: each sprite's origin is its feet or base centre (`spritemeta.js`, generated).

## Visual system
- One shared 46-colour palette (`PAL` in `tools/pixelize.mjs`): warm browns and sand, three greens, SNES-style blues, one red and one yellow-orange accent, greys. Every sprite pixel is snapped to it.
- Hard 1-px near-black outline (`#1b1420`) on every sprite and block; flat two-tone shading, light from the top left; no gradients, no anti-aliasing.
- Floors are flat colour cells with a few speckle pixels (and the odd flower on grass) drawn in code; raised things (walls, buildings, shelves) are a light top and a darker front face.
- Exclusions: no text in sprites, no baked backgrounds.

## Pipeline
1. `art-src/*.svg` are the vector sources (made by `tools/make-sprites.py`, or edit them by hand).
2. The people (explorer x9 frames, librarian, hermit) are hand-placed pixel by pixel in `tools/make-people.py`; the props go through the converter below, which must run first.
3. `node tools/pixelize.mjs` renders each at a small size (people ~24 px tall, trees ~35 px), snaps colours to the palette, adds the outline and a soft ground shadow, and writes `public/sprites/*.png` and `src/views/iso/spritemeta.js`. It needs `playwright-core` and Edge or Chrome, only to rasterise the SVG.
4. `src/views/iso/sprites.js` loads the PNGs and attaches each to the art object a scene already draws; if one is missing the old vector drawing is used.

## Walk cycle
`sprites.js` watches a walker's position: moving more than ~0.4 px a frame plays the stride (stand, step, stand, step at 110 ms) facing the dominant direction, and it stands again 240 ms after it stops. Scenes that scroll the world around a fixed player (the mine) call `pl.walkDir(dx,dy)` instead.

## Manifest (31 sprites)
explorer (9 frames: facing down, up and right x standing / two stride frames; left is the right frame mirrored), librarian, hermit, snake-green/teal/brown, tree, palm, rock, campfire, rowboat, wreckhull, chest, chest-open, chart, babydino, and seven tool icons (compass, torch, rope, keys, watch, axe, bag; shown at 2x or 3x).

## Provenance
Original art made for this project by Claude (Anthropic): the people are placed pixel by pixel in `tools/make-people.py`; the props are SVG code pixelised by `tools/pixelize.mjs`. Nothing was traced, downloaded or produced by an image-generation model, so no third-party licence applies and there is no AI-image disclosure for these files.

## Checked / not checked
- Checked: contact sheet of all 23 at 4x; every scene in game at 1280x720.
- Not checked: other screen sizes and touch devices; no second person has approved the style. The librarian and hermit don't walk.
