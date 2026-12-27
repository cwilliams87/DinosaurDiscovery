# Playtest report

Method: real keyboard events sent to the game in headless Edge (DevTools protocol), with on-screen text read back to solve
the puzzles, plus line-by-line comparison with the decoded BBC BASIC in `archive/sources/bbc/listings/`.

## Played end to end with real keys
Title/credits, shed (take tools, 6th-tool drop, word search), junction movement, hermit (all pages, rope for keys), forest (axe, coded word),
snakes (3 anagrams), museum text, sea (watch, time entry, tide message, steering into a rock), tunnel (held keys, bump counter),
mine (torch, moving), island (scripted win). No console errors in any scene.

## Fixed on branch `bug`
- Credits screen: "Authors:" overprinted the first author's name.
- Shed: the "you have dropped the ..." list ran off the right edge; now wraps and ends "... axe and bag." as in the original.
- Forest and cliff: the item prompt overprinted its own heading.
- Forest and cliff: choosing the wrong item threw you out; the original asks "Do you want to try again?" (now the same).

## Matches the original (checked against the BASIC)
Hermit text and key trade; forest code shift and range; snakes anagram lists and `P%=20-P%`; museum pages, their order, the per-game
colour/temperature, and the Atlas revealing the whole map permanently (`A%=-1`); island lock, machine bits and temperature rule; shed word search
(cursor only moves over word letters).

## Known differences still open
- Leaving the island returns you straight to the wreck. This is deliberate: the original chains to `SEA2` (tide going out, hidden rocks, no mainland landing), a one-way trip that ends in a wreck. Documented in README.
- Swamp: random maze with random entrance rows; original is one fixed maze entered at row 1. Mine and tunnel are also generated.
- Forest word list is the shared list, not FOREST.bas's own list; the original shows "You leave the forest" after a refusal.
- Hermit: no "You walk back to the junction" screen.
- Desert, sea steering and the mine's pick-up/explode flow were only lightly exercised (no full hand-played run to a win with real keys).
