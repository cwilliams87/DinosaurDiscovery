# Pixel styles

Experiments in reusable pixel-art styles, drawn with [pxl](https://github.com/crsolver/claude-pxl) (pixel art as code).
A style is one small file: palette, light ramps and a few options (`S`). All styles `include()` the same
subjects, so the output is directly comparable and a new game can reuse a style by copying one file.

## Setup (once per machine)

```sh
git clone https://github.com/crsolver/claude-pxl.git ~/.claude/skills/pxl-pixel-art   # also installs it as a Claude Code skill
git -C ~/.claude/skills/pxl-pixel-art checkout 21fee41f7ecce00bc868d7567f24ffd0f3acc8fa   # pinned; v0.1.0, reviewed 2027-01-02
```

pxl needs **Node >= 22.18** (no other dependencies). If your `node` is older, point `PXL_NODE` at a newer one
(for example `npm i node@22` somewhere and use its `node_modules/node/bin/node`).
pxl runs art files in a `vm` sandbox, which is not a security boundary: only run art files you trust.

## Build

```sh
./pxl.sh build styles/chunky-ink.px.js --out out/chunky-ink     # also: soft-dusk, micro-flat
./pxl.sh serve styles/soft-dusk.px.js                            # live viewer at http://127.0.0.1:4321/
```

Look at `out/<style>/_preview/vignette.png` (scene) and `set.png` (all sprites). `out/<style>/sprites/*.png` are the 1x assets.

## The styles

| Style | Outline | Tones | Colours | Light | Feel |
|---|---|---|---|---|---|
| **chunky-ink** | 1px near-black | 3 per material, hard bands | ~22, saturated | 1 step light/shade, upper-left | Bold, readable at small sizes |
| **soft-dusk** | 1px plum | 3 + a 4th from dithered light | ~22, hue-shifted (cool shadows, warm highlights) | 2-step dithered light, glow on gems | Warm and moody; suits the parchment-chart look |
| **micro-flat** | none | 1 per material | 10 | none | Flat shapes, dark ground vs bright objects so shapes read without an outline; nod to Classic BBC mode |

Findings from the first pass: without an outline, contrast must come from the palette (micro-flat's first version
lost the dinosaur in the grass); dithering a band across a repeating 16px tile makes visible stripes, so tiles stay flat with a few tufts.

## SNES 16-bit (`snes/`)

The three styles above use a deliberately tiny test set and look simplistic. `snes/` is the fuller pass: a 256x224 scene
(the SNES frame) with sprites 2-4x larger, 5-6 tone hue-shifted ramps (every sprite stays under 16 colours), layered
parallax-style backgrounds (sky gradient, clouds, mountains, pine ridge, meadow, pond, path), cast shadows and glow.

```sh
./pxl.sh build snes/snes.px.js --out out/snes-16bit     # see out/snes-16bit/_preview/valley.png and cast.png
```

- `snes/palette.px.js`: palette, ramps and the shading helpers. `rim`/`bevel`/`blob` light any silhouette from the upper-left
  (bright rim, dark core shadow), which is what gives the rounded hand-shaded look without hand-drawing every pixel.
- `snes/sprites.px.js`: bronto, explorer, oak, pine, bush, rock, chest, gem, clouds, flower/tuft brush parts.
- `snes/scene.px.js`: the "Dino Valley" scene.

## Pokemon Emerald (`emerald/`)

GBA overworld look: 240x160 = 15x10 tiles of 16x16, top-down, drawn from a character map (`MAP` in `emerald/scene.px.js`).
What makes it read as Emerald: outline-free ground tiles (bright yellow-green grass with small V tufts, sand path with a
2-tone rim, sparkle water with a dark edge and light lip), dark-outlined objects (round scalloped trees packed into a border,
red-roofed house, 16x24 overworld character), flat 3-4 tone shading with only a subtle rim light, small oval cast shadows.
Each sprite stays inside one 15-colour palette. Tiles are authored once and reused by the map, so new areas are just new map text.

```sh
./pxl.sh build emerald/emerald.px.js --out out/emerald     # see out/emerald/_preview/valley.png and cast.png
```

### Emerald animation

- `water` is a 4-frame tile: ripple dashes scroll 4px per frame (wrapping at the tile edge) and sparkles twinkle. The map stamps it, so every pond animates.
- `explorer_walk` is a 4-frame cycle (stand, step, stand, step): shared upper body, legs redrawn per frame, one foot lifts each step. Front view only.
- `valley_walk` is the scene as a 12-frame animation at 8 fps: the explorer leaves the house door, walks down the path (4px a frame) and stands for 3 frames, with his shadow following.
  Output: `out/emerald/anims/*.gif`, plus `.json` frame tags and durations for engines. Anims stamped inside a function need `{ frame: n }` to pick their frame.

## Adding a style

1. Copy a file in `styles/`, change the header comment, `S` and `pal` (keys are fixed, see `subjects/test-set.px.js`).
2. `./pxl.sh build styles/<name>.px.js --out out/<name>` and compare its `vignette.png` with the others.

## Not done yet

- Wiring a chosen style into the game (`game/src/views/iso/spritemeta.js` registers sprites as key -> [w, h, originX, originY, scale]).
- The subjects are simple test shapes, not redraws of the game's real sprites.
- A `create-game-assets` art brief and manifest for the winning style(s).
