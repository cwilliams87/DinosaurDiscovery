# Modern view: 16-bit top-down art (A Link to the Past / Harvest Moon style)

Written with the `create-game-assets` workflow. Every sprite is placed pixel by pixel in Python (no image generator, no tracing, no downloads).

## Frame
- Phaser 4, 1280x720, top-down 3/4 view: grid cells are squares, +y is down, things stand upright and "z" lifts them up the screen (`src/views/iso/proj.js`; the folder keeps its old `iso` name).
- Interiors use 48-px cells (1 art pixel = 3 screen px); outdoor scenes, the junction map and the mine call `setGrid(64)` for 64-px cells (1 art pixel = 4 screen px). Sprites use nearest-neighbour filtering and whole-number scales, so pixels stay hard. The big boards (desert, swamp, tunnel, sea) use 18-36 px cells and set the player to scale 1/3 so its pixels are 1:1.
- Anchor: each sprite's origin is its feet or base centre (`src/views/iso/spritemeta.js`, generated).

## Visual system
- One shared palette (`PAL` in `tools/pixlib.py`, about 60 colours): warm browns and sand, a four-step green, SNES-style blues, one red and one yellow-orange accent, greys.
- Hard 1-px near-black outline (`#1b1420`) added automatically around every sprite, flat two- or three-tone shading, light from the top left, a soft ground shadow; no gradients, no anti-aliasing.
- Floors and room walls are tileable 16x16 grey-scale textures (grass, dirt/sand, water, planks, stone, wall planks) that the game tints with each scene's colour, plus three flower sprites on grass; buildings are one pixel sprite per kind and footprint (roof from above, front wall below). The desert, swamp and sea boards use 8x8 mini tiles (sand, water, rock, marsh; 2-4 screen px per art pixel) and the swamp has pixel hedge pieces; the tunnel's rock, floor and back wall are tiled with the same mini tiles wherever a whole tile fits (the ragged edges stay flat colour). Mine walls (stone-tile tops, brick courses on the front) and room frames (rock mini tiles) are textured too. Furniture slabs have textured tops and plank/brick fronts. Still drawn in code: shapes with no sprite equivalent (panel fills, the torch glow, the lab/forest vines, the CRT).
- Exclusions: no text in sprites, no baked backgrounds.

## Pipeline
`python tools/make-people.py`, `python tools/make-props.py` and `python tools/make-world.py` (run from `game/`, Pillow only, any order) write `public/sprites/*.png`, update `src/views/iso/spritemeta.js` and leave a preview sheet. `src/views/iso/sprites.js` loads the PNGs and attaches each to the art object a scene already draws; if one is missing, the old vector drawing in `art.js` is used.

## Walk cycle
`sprites.js` watches a walker's position: moving more than ~0.4 px a frame plays the stride (stand, step, stand, step at 110 ms) facing the dominant direction, and it stands again 240 ms after it stops. Scenes that scroll the world around a fixed player (the mine) call `pl.walkDir(dx,dy)` instead.

## Manifest (114 sprites)
- Set pieces and puzzles (`make-setpieces.py`, `make-puzzle.py`): lab window/lamp/switch/top/pad, chips, lock boxes, submarine, 8 current arrows, tomb, trail dot, quicksand pit and cover, word-search cell; plus egg, crystal, keypad, signpost (`make-world.py`).
- Idle bob frames librarian-i1 and hermit-i1 (`make-people.py`).
- Font: `tools/make-font.py` builds public/fonts/pixel.ttf ("Dino Pixel", 5x7, text sizes snap to multiples of 5 px); panels, buttons and chips get stepped pixel corners from one patch in scene.js.
- Mini tiles: mt-sand/water/rock/marsh x4, hedge-h, hedge-v.
- World (`make-world.py`): tile-grass/dirt/water/plank/stone/wall x4 variants each, flower-w/y/r, and buildings bld-shed-2x2, bld-museum-2x2, bld-mine-2x2, bld-mine-3x2_4, bld-hut-2x2, bld-lab-3x2_4, bld-wreck-2_2x2_2.
- People (`make-people.py`): explorer x9 frames (facing down, up and right x standing / two strides; left is the right frame mirrored), librarian, hermit.
- Props (`make-props.py`): tree, rock, palm, campfire, snake-green/teal/brown, rowboat, wreckhull, chest, chest-open, chart, babydino, and seven tool icons (compass, torch, rope, keys, watch, axe, bag; shown at 2x or 3x).

## Provenance
Original art made for this project by Claude (Anthropic). Nothing was traced, downloaded or produced by an image-generation model, so no third-party licence applies and there is no AI-image disclosure for these files.

## Checked / not checked
- Checked: preview sheets at 4x; every scene in game at 1280x720.
- Not checked: other screen sizes and touch devices; no second person has approved the style. The librarian and hermit don't walk.
