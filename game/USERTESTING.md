# User Testing Report
A list of inconsistensies, improvements or errors flagedd during user testing. 

## Testing Log

[x] Title Screen (Classic Mode): Magenta icons are suppose to be brontasaurus images slowly walking from left to right on the screen. Basic footprint sounds would happen with each step in the original game.
  Fixed: the four magenta brontosauruses now plod left to right (wrapping round) with an alternating low footstep thud per step, until SPACE is pressed (`bbc/title.js`).
[x] Opening questions (Classic Mode): Before beginning a game, the user is prompted to asnwer a few questions. When the answer is selected, it often writes the text over the existing question, causing a graphical glitch - see "Have you read the explorer's journal? Yes Or No"
  Fixed: the typed answer was drawn on top of the prompt text (title screen only; other scenes already placed it clear). Answers now sit after "Which?" on both opening questions (`bbc/title.js`).
[x] The Hermit (Modern Mode): As the hermit talks to you it would be more apealing if the text has a write animation, rather than just displaying the whoe block of text on every click. The Hermit should also make a generic talking sound effect, as the text writes.
  Done: hermit dialogue now types out letter by letter with a quiet babble blip; SPACE/ENTER shows the rest of the page at once. Added as an opt-in `type` flag on the Modern `ask()` panel and used only for the hermit (`iso/scene.js`, `iso/hermit.js`).