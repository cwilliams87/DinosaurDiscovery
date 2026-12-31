# User Testing Log

Issues, improvements and errors flagged during user testing.
Classic mode is kept true to the 1985 original (bug fixes only); Modern mode is open to improvements.

**Status:** [x] done · [ ] open

| # | Mode | Area | Type | Status |
|---|------|------|------|--------|
| 1 | Classic | Title screen | Bug | [x] |
| 2 | Classic | Opening questions | Bug | [x] |
| 3 | Modern | The Hermit | Improvement | [x] |

---

## 1. Title screen — Classic — Bug [x]
**Reported:** The magenta icons should be brontosauruses slowly walking left to right, with a basic footstep sound on each step, as in the original.
**Fix:** The brontosauruses now walk left to right (wrapping round) with an alternating low thud per step, until SPACE is pressed. Retest feedback: the first shape didn't look like a brontosaurus, so the sprite is now taken pixel for pixel from a screenshot of the original title screen (magenta body, yellow outline, black eye), at 2x, with the original's spacing.
**Files:** `src/views/bbc/title.js`

## 2. Opening questions — Classic — Bug [x]
**Reported:** When an answer is selected it is written over the existing question text, causing a graphical glitch (e.g. "Have you read the explorer's journal? Yes or No").
**Fix:** The typed answer was drawn on top of the prompt on the title screen only. Answers now sit after "Which?" on both opening questions. Other scenes were checked and already place the answer clear of the prompt.
**Files:** `src/views/bbc/title.js`

## 3. The Hermit — Modern — Improvement [x]
**Reported:** The hermit's text should have a write-on animation instead of showing the whole block on every click, plus a generic talking sound effect while it writes.
**Fix:** Dialogue types out letter by letter with a quiet babble blip. SPACE/ENTER shows the rest of the page at once. Implemented as an opt-in `type` flag on the Modern `ask()` panel, used only for the hermit; Classic is unchanged.
**Files:** `src/views/iso/scene.js`, `src/views/iso/hermit.js`
