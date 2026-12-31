# User Testing Log

Issues, improvements and errors flagged during user testing.
Classic mode is kept true to the 1985 original (bug fixes only); Modern mode is open to improvements.

**Status:** [x] done · [ ] open

| # | Mode | Area | Type | Status |
|---|------|------|------|--------|
| 1 | Classic | Title screen | Bug | [x] |
| 2 | Classic | Opening questions | Bug | [x] |
| 3 | Modern | The Hermit | Improvement | [x] |
| 4 | Both | Game start | Ask | [x] |
| 5 | Modern | Opening menus, UI and map | Improvement | [x] |
| 6 | Both | Mode switch on the title screen | Bug | [x] |
| 7 | Modern | Explored-area map | Improvement | [x] |
| 8 | Modern | The Mine | Improvement | [x] |

---

## 1. Title screen — Classic — Bug [x]
**Reported:** The magenta icons should be brontosauruses slowly walking left to right, with a basic footstep sound on each step, as in the original.
**Fix:** The brontosauruses now walk left to right (wrapping round) with an alternating low thud per step, until SPACE is pressed. Retest feedback: the first shape didn't look like a brontosaurus, so the sprite is now taken pixel for pixel from a screenshot of the original title screen (magenta body, yellow outline, black eye), at 2x, with the original's spacing. Second retest: the tree didn't match either, so it is now copied the same way (black outline, magenta leaves, black trunk and base line). Third retest: the title lettering (tall yellow letters with a black drop shadow) is also copied from the original instead of using the standard text.
**Files:** `src/views/bbc/title.js`

## 2. Opening questions — Classic — Bug [x]
**Reported:** When an answer is selected it is written over the existing question text, causing a graphical glitch (e.g. "Have you read the explorer's journal? Yes or No").
**Fix:** The typed answer was drawn on top of the prompt on the title screen only. Answers now sit after "Which?" on both opening questions. Other scenes were checked and already place the answer clear of the prompt.
**Files:** `src/views/bbc/title.js`

## 3. The Hermit — Modern — Improvement [x]
**Reported:** The hermit's text should have a write-on animation instead of showing the whole block on every click, plus a generic talking sound effect while it writes.
**Fix:** Dialogue types out letter by letter with a quiet babble blip. SPACE/ENTER shows the rest of the page at once. Implemented as an opt-in `type` flag on the Modern `ask()` panel, used only for the hermit; Classic is unchanged.
**Files:** `src/views/iso/scene.js`, `src/views/iso/hermit.js`

## 4. Game start — Both — Ask [x]
**Reported:** The game should always start in Classic mode by default.
**Fix:** The last-used mode is no longer remembered between visits; every page load starts in Classic. Switching still works during play (buttons or F2), and `#mode=modern` still works for testing.
**Files:** `src/main.js`

## 5. Opening menus, UI and map — Modern — Improvement [x]
**Reported:** The opening menus and options currently only exist in the Classic style. When Modern mode is selected, there should be Modern versions of the opening menus, the UI and the game map.
**Fix:** Modern now has its own title screen (walking dinosaurs with footstep sounds), credits, journal question, new/continue choice, saved-game list and save screen, all in the Modern panel style. The Modern map already existed, so it is unchanged. Skipped the Classic "press an arrow key" keyboard check, which only makes sense for the BBC keyboard. Not yet seen in a browser.
**Files:** `src/views/iso/title.js` (new), `src/views/iso/index.js`, `src/main.js`
**Restyle:** After the 16-bit restyle merged, the title's flat vector dinosaurs no longer matched. They are now a pixel-art brontosaurus (two walk frames, same palette and outline as the other sprites) made with `tools/make-bronto.py`; files `public/sprites/bronto-0.png`, `bronto-1.png`. Retest feedback: they looked like they hovered and were too small, so the shadow now touches the feet, they are drawn at 5x instead of 3x, and the ground and trees shake slightly on every step.

## 6. Mode switch on the title screen — Both — Bug [x]
**Reported:** Clicking "Modern" on the title screen does nothing and the page stays on "Switching…".
**Fix:** The switch only knew about map prompts and running scenes, so the title and opening menus ignored it. They now restart in the chosen view when you switch (they hold no game state). Also stopped the Modern title's dinosaurs from walking on after a switch.
**Files:** `src/core/loop.js`, `src/views/iso/title.js`

## 7. Explored-area map — Modern — Improvement [x]
**Reported:** The game map in Modern mode has not been updated and still shows in the old style.
**Fix:** The map panel on the junction screen and the atlas in the museum were still the Classic red, yellow and blue bitmap. They now use the same map data as a parchment chart: brown ink, green explored land, blue sea, a dark frame, crisp pixels and a red "you are here" cross. Classic's map is unchanged. The map drawing code takes an optional canvas and palette so both views share it.
**Files:** `src/views/bbc/map.js`, `src/views/iso/map.js`, `src/views/iso/museum.js`

## 8. The Mine — Modern — Improvement [x]
**Reported:** The whole mine needs reworking. It is far too small on the screen; you should be able to see a lot more of the mine.
**Fix:** The visible area grew from 7 x 5 cells (64 px) to 19 x 13 cells (48 px), which is the full width of the maze and over half its height. The torch glow and fade were widened to match, and the side panel was narrowed to make room. Gameplay and rules are unchanged, but you can now spot crystals and eggs from further away. Not yet seen in a browser; the cell size or view radius (`RX`, `RY`) are easy to tune if it feels wrong.
**Files:** `src/views/iso/mine.js`
