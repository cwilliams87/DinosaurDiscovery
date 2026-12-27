# Dinosaur Discovery — browser rebuild

Open `index.html` in any modern browser (no build step, no dependencies). Keyboard only.

| Key | Use |
|---|---|
| Arrow keys | move / steer / change values |
| Letter, then RETURN | answer a prompt by its first letter (BACKSPACE undoes), as on the BBC |
| SPACE | continue |
| ESC | save and show your game number (saved in the browser's localStorage; choose "C" at the start to continue) |

`rules.js` holds the pure rules (tide formula, item limits, lab outcome, per-game parameters); `node test_rules.js` checks
them against facts decoded from the original BBC BASIC and the printed tide table. `game.js` is the canvas UI.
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
