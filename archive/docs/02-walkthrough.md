# 2. Walkthrough (complete, from the BBC code)

> Derived from the 1985 BBC disc's BASIC source, so the rules are exact. A few numbers
> (date, temperature, colours, tombstone letters, 30/60-minute offset) are **different in every
> game** — the walkthrough tells you where to find yours. Spoilers throughout.

## What you must end up with

1. An **egg** of the colour in the museum's "Brontosaurus" table.
2. **Crystals** of the colour the museum says Brontosaurus eggs need, **kept in the Bag**.
3. The **Sea chart** (from the wreck chest).
4. The **date** (museum wall) → today's **high-tide time** (tide table) → the correct start time.
5. The **incubation temperature** (museum).
6. The **three tombstone letters** (eastern desert) for the lab lock.
7. A **Watch** to set the start time exactly (± 6 minutes).

## 0. Before you play

Title → credits → "Have you read the explorer's journal?" (answer **Y**; the real journal was a
printed handout) → choose sound → **S**tart new or **C**ontinue. Answer prompts by typing the
**first letter** then RETURN (DELETE undoes). At any time **ESCAPE saves** and prints a game
number — write it down.

## 1. The shed — what to carry (max 5 tools)

The shed holds **Compass, Torch, Rope, Watch, Axe, Bag**; you can carry only **5** (the Keys
you get later also count).

| Need | Why |
|---|---|
| **Torch** | tunnel, mine |
| **Compass** | desert (tombstone letters) |
| **Bag** | carry crystals out of the mine |
| **Watch** | exact sea departure time |
| **Axe** | forest *and* opening the wreck chest |
| Rope | cliff only — optional; also hermit trade |

**Recommended carry: Torch, Compass, Bag, Watch, Axe. Leave the Rope.**
(You can return to the shed at any time to swap tools.)

![shed](../assets/screenshots/02-shed.png)

To leave you must solve the **word search** (DINOSAUR + 4 more words).
![](../assets/screenshots/03-wordsearch.png)

## 2. Choose a route to the museum

You need the museum's information first (date, temperature, colours, 30/60 min). From the shed:

- **West → node 3 → North → Forest** (needs Axe + decode a Caesar word) → arrives at the museum junction; or
- **South → Tunnel** (Torch; steer through) → mine node 11 → **West → Snakes** (3 anagrams) → museum.

Use the Axe route if you intend to use the axe at the wreck anyway.

## 3. The hermit (south of node 3)

Optional but he tells you: the sea chart is in the **wreck chest**; the lab code is on the **tombstone
in the east desert**; and he suggests leaving "two hours after high tide" — **ignore that; it is wrong.**
He'll swap keys for **rope or axe** — you don't need the keys if you keep the axe.
![](../assets/screenshots/12-hermit.png)

## 4. The museum — read all the books

Take notes:

- **Wall calendar**: JULY, day **D** (1–28).
- **Sea Charts**: leave **H = one hour** or **half an hour** before high tide.
- **Hatching Eggs**: Brontosaurus egg **colour E**, **temperature T °C**.
- **Incubators**: crystals **colour C** needed.
- **Crystallography**: don't mix colours; use the bag.

## 5. The mine — get egg E and crystals C

Torch on; node 11 → *Into the mine*. Use the approximate maze positions (±1 cell) in [05](05-technical-mechanics.md#the-mine-mine):

| Colour | Crystals (col,row) | Egg (col,row) |
|---|---|---|
| Yellow | (15,12) · (13,6) | (1,19) · (18,16) |
| Green | (17,6) · (13,21) | (6,12) |
| Violet | (9,3) · (5,19) | (17,21) · (12,13) |

Take **only egg E** and **only crystals C** (they need not be the same colour). Then go to the exit at
the top-left and on the "about to leave" screen choose the **Bag**. Mistakes:
a second crystal colour → **explosion (game over)**; a second egg → both eggs break; leaving without the Bag
→ crystals go grey (lost, re-enter to refill).

![](../assets/screenshots/09-mine.png)

## 6. The desert — get the tombstone letters

Use the **Compass**. Enter from the shed (East), or from node 20 / node 24. Mountains (red) are
impassable. The tombstone lies in the **eastern half**; type a direction and a distance (1–9 km). When the
screen flashes you are within ~3 km; walk onto it to read **three letters** — write them down. Leave via any of the three tracks.

![](../assets/screenshots/05-desert-tool.png) ![](../assets/screenshots/06-desert-map.png)

(The letters are the same every time you visit this game; do not rely on another game's letters.)

## 7. The wreck — get the sea chart

Reach node 24 (the beach): from the museum **South → Swamp → wreck side**; or from the desert's third track; or from node 20 South.
Go **Into the wreck**, choose "Try to open the chest", pick **Axe** (or Keys). **Take the chart — answer Yes.**
(If you answer No it blows away and is gone for good.)

![swamp](../assets/screenshots/07-swamp-maze.png)

## 8. The sea voyage

Return to node 24 → South → **the beach with a boat**.

1. Choose the **Watch** when asked how to tell the time.
2. Work out the start time: look up day D in the tide table ([06](06-tide-tables.md)), pick the high tide, and
   **subtract H (30 or 60 min)**. Your start must be **within 6 minutes** of that, and between **5:00 and 19:00**.
   Helper: `python -I tools/tide.py D`.
   Example: July 1, high tide 4.06 p.m., H = one hour → start **3.00–3.12 p.m.**
3. Set it with the arrows (left/right switch hours/minutes; up/down change). SPACE to confirm.
4. Steer to the island. With the chart and correct timing, rocks and currents are shown. Any rock ends the game.

![](../assets/screenshots/13-sea-voyage-clock.png) ![](../assets/screenshots/14-sea-crossing.png)

## 9. The island lab

Walk to the lab → "Try to open the door" → enter the **three letters** from the tombstone (up/down changes a
letter, left/right selects) → SPACE. Then in the machine:

1. **Alter the temperature** to T.
2. **Insert the crystals** (colour C).
3. **Put the egg in** (colour E).
4. **Switch on**.

Success (`I%=31`): **"Well done. You have hatched a dinosaur. THE END!"**

## Ways to lose

| Mistake | Result |
|---|---|
| Two crystal colours in the mine | Explosion |
| Switch on with no egg / no crystals / wrong crystals | Incubator explodes |
| Wrong temperature | "Hard boiled egg" |
| Wrong egg colour | "Hatched into a parrot!" |
| Wrong start time / hit a rock | Boat wrecked |
| Leave mine without Bag | Crystals lose power |
| Decline the chart | No chart (very hard) |
| Quicksand ×12 wrong letters | Retry |
