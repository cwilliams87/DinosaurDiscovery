# Dinosaur Discovery — browser rebuild

Run: `npm install`, then `npm run dev` (or `npm run build` and serve `dist/`). Tests: `npm test`. Keyboard only.

| Key | Use |
|---|---|
| Arrow keys | move / steer / change values |
| Letter, then RETURN | answer a prompt by its first letter (BACKSPACE undoes), as on the BBC |
| SPACE | continue |
| ESC | save and show your game number (saved in the browser's localStorage; choose "C" at the start to continue) |

## Layout (Phaser 4 + Vite)
```
src/data/    game content shared by every view: items, word lists, map graph (MOVES/REVEAL), sea grid, hermit/museum/lab text
src/core/    rules.js (tides, items, lab), puzzles.js (pure generators), state.js (G, saves), loop.js (view-independent game flow)
src/views/bbc/   the classic look: 640x512 canvas, 40x32 text cells, MODE 1 palette; one file per scene in scenes/
src/views/iso/   the modern look: 1280x720 top-down 16-bit scenes in the style of A Link to the Past / Harvest Moon (pixel sprites in `public/sprites`, drawn pixel by pixel by `tools/make-people.py` and `tools/make-props.py`, see `ART.md`; floors, walls and buildings are drawn in code); shed (+word search), museum, hermit, forest, snakes, cliff, quicksand, wreck, island, desert, swamp, mine, tunnel, sea and the junction map so far; everything else uses the classic scene
src/views/display.js   which renderer is on screen (resizes the canvas, fades between them)
src/main.js  boots Phaser, shows the BBC canvas, runs core/loop.js with the active view
```
**Switching:** the Classic/Modern button (top right) or F2, at any time. On a map prompt it switches at once; inside a scene the scene is interrupted and re-run in the other view. Puzzle state (word search, code, quicksand word, desert/swamp/mine/tunnel/sea position, incubator contents, ...) lives in `core/session.js`, so the new view carries on where the old one stopped and skips the scene's intro. Typed-in answers for the forest, cliff and snakes restart from their first letter (the puzzle itself is kept).

**CRT option:** a CRT button (left of the mode switch, Classic view only, off by default, remembered) adds scanlines, a soft screen edge and a slight barrel curve to the classic picture. It is three built-in Phaser filters on the classic image (`setCrt` in `src/main.js`), nothing in the game logic.

A **view** is `{id, scenes:{name:async()=>...}, title, askDirection, interlude, saveScreen}`. `core/loop.js` reads the active view
before every scene, so a second (16-bit top-down) view can be switched in at scene boundaries without touching data or rules.
Debug: `#scene=mine&T=127&seed=3&P=11&reg=all` runs one scene; `&keys=A,B` pre-queues keys.

Each new game picks a random seed → date, temperature, colours, 3-letter lab code and the 30/60-minute rule, all found in-game
(museum, desert tombstone), exactly as in the original. The solution is in `../archive/docs/02-walkthrough.md`.

## Faithful to the original (decoded from the disc)
Shed 5-tool limit (6th drops everything) · word-search to leave the shed · hermit text incl. the false "two hours after" clue ·
Caesar-code forest · anagram snakes · alphabetical cliff · hangman quicksand · museum books · mine rules (mixed crystals explode, two eggs break,
crystals need the Bag) · wreck chest (keys or axe, decline = chart lost) · tide maths (±6 min window, 05:00–19:00) · the **original 19×11 sea grid** ·
lab lock, incubator, and all five outcomes · original word lists and wording.

## Deliberate differences (shortcuts)
- **Swamp, mine and tunnel layouts are generated** (random maze / passage), not the original bitmaps; the desert is a simplified map
  with the original rules (compass, 1–9 km legs, impassable mountains, 3 tracks, tombstone visible within ~3 km). Positions of mine items are random per game.
- **Overland map** is the original MAP1 picture (decoded from the disc), revealed region by region as in WANDER.
- **Returning from the island** (deliberate): "Return to the boat" puts you back at the wreck so you can fetch a missing egg, crystals or code. In the original it chains to `SEA2` with the tide going out, hidden rocks and no way to land on the mainland, so it is effectively a one-way trip that ends in a wreck. Kept friendlier on purpose.
- No sound-level menu; simple beeps only. Graphics are redrawn, not the original pictures.
- Verified by unit tests, headless-browser screenshots of every scene and one scripted lab win; the real-time scenes (tunnel, sea steering) were
  rendered but not played by hand.
