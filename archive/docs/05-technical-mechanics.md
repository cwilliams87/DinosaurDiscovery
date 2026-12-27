# 5. Technical mechanics (BBC Micro, from the disc)

Source: the 1985 Jacaranda Wiley BBC disc image (`sources/bbc/d1/…ssd`, DFS, 80-track,
31 files) and the 1986 4Mation repack (`sources/bbc/d2`). Programs were extracted with
[`tools/dfs_extract.py`](../tools/dfs_extract.py) and detokenized with
[`tools/bbc_detok.py`](../tools/bbc_detok.py); full listings are in
[`sources/bbc/listings`](../sources/bbc/listings). Everything below is **[code]**.

## Credits (START, lines 220–230)

Authors: R. B. Cosgrove, E. A. Hartley, J. M. Pitot, P. Pryce-Davies, R. Thrupp.
Software design and BBC programming: D. L. Smith. Title screen: © Jacaranda Wiley Ltd 1985.

## Disc layout (1985 disc, title `DINOSAUR`, `!BOOT` = `*BASIC` / `CHAIN"START"`)

| Program | Role |
|---|---|
| `START` | Title animation, credits, sound-level menu, "Have you read the explorer's journal?", New/Continue |
| `LOAD` | Lists saved games (1–80), restores `A%…Z%` |
| `SAVE` | Writes the game to file `GAME`; triggered by error 17 (ESCAPE) at any prompt |
| `SHED` | Inventory swap + word-search to leave |
| `WANDER` | Overland navigation hub (the map); dispatches to place programs |
| `TUNNEL CLIFF FOREST DESERT HERMIT QSAND SNAKES SWAMP MUSEUM MINE WRECK SEA SEA2 ISLAND` | One program per location/puzzle |
| `SHOWEGG`, `EXPLODE` | Hatching animations/outcomes |
| `UTILITY` | Teacher menu: print tide tables, make new `GAME` file |
| `MAP1`, `PICDIN/PICEGC/PICFAC/PICPAR/PICWRK` | Screen-memory pictures (map, dinosaur, egg, face, parrot, wreck) |
| `GAME` | 80 save records × 128 bytes (10 KB) |
| `INUSE` | Marker file used on network discs |

All are BBC BASIC II programs loaded at `&1200` (`PAGE=&1200`), with `HIMEM=&3000`
reserved for picture/save data. `START` also warns if a second processor is attached (switch it off and reboot, or press SPACE to continue).

## Game state: the 26 resident integers `A%`–`Z%`

State lives in `A%`…`Z%` (preserved across `CHAIN`), saved as 26 words. Key ones:

| Var | Meaning |
|---|---|
| `P%` | Current map node (1 = shed junction; see [03](03-map-and-locations.md)) |
| `A%` | Bit-mask of map segments already revealed/visited (drawn in `WANDER`); bit 1 = shed puzzle solved |
| `T%` | **Tools carried** (bit-mask, below) |
| `S%` | Items still **in the shed** (same bits; new game = 119 = all but Keys) |
| `J%` | 1 while the hermit still holds the keys; 0 after a trade |
| `K%` | 1 while the wreck chest is locked/unopened; 0 after |
| `Q%` | Current save-game number (0 = new) |
| `R%`, `L%` | Per-game **random seed** (`R%=RND(2^20)` set in START). Almost every puzzle parameter is derived from `RND(-R%)`, so each game differs but is repeatable on reload |
| `O%` | Sound volume (0 none, 2 quiet, 4 medium, 5 loud) |

### Item bit-mask `T%` / `S%`

| Bit | Value | Item | Bit | Value | Item |
|---|---|---|---|---|---|
| 0 | 1 | Compass | 7 | 128 | Sea chart |
| 1 | 2 | Torch | 8 | 256 | Yellow crystals in bag |
| 2 | 4 | Rope | 9 | 512 | Green crystals in bag |
| 3 | 8 | Keys | 10 | 1024 | Violet crystals in bag |
| 4 | 16 | Watch | 11 | 2048 | Egg (yellow) |
| 5 | 32 | Axe | 12 | 4096 | Egg (green) |
| 6 | 64 | Bag | 13 | 8192 | Egg (violet) |

## Carry limit (SHED 130, 420)

`FNTOOLS` counts the first seven bits (Compass…Bag). Holding **6 or more** makes you drop
**all** of them ("You are carrying so much that you have dropped the …"; only the Bag is kept if you hold crystals). So you may carry at most
**5 of the 7 tools**, and the shed starts with 6 of them (Keys come from the hermit).
You can come back to swap — this is the game's main planning puzzle.

## Item-use pattern

Every obstacle uses the same helper: list `T%` items, ask "Which one of these do you want to
use (or None)?", read the first letter, compare the chosen bit with the required bit:

| Place | Needs | Test |
|---|---|---|
| Desert | Compass (1) | `FNTOOLS(1)` |
| Tunnel | Torch (2) | `X%=2` |
| Mine | Torch (2) to enter; Bag (64) to exit with crystals | `FNTOOLS(2)`, `FNTOOLS(64)` |
| Cliff | Rope (4) | `X%=4` |
| Forest | Axe (32) | `X%=32` |
| Wreck chest | Keys (8) **or** Axe (32) | `X%=8 OR 32` |
| Sea | Watch (16) for exact time | `FNTOOLS(16)` |
| Sea | Sea chart (128) shows hazards (no choice needed) | `T% AND 128` |

Choosing the wrong item gives "That won't help!" and you may try again or turn back.

## Per-game random parameters (all from `R%`)

`RND(-R%)` re-seeds the generator; the **n-th value** is shared by all programs, so
different screens read the same numbers:

| n-th draw | Used for |
|---|---|
| 1 | **Date in July** `RND(28)` (1–28) — museum calendar, and the SEA tide calculation |
| 2 | **Incubation temperature** `18+RND(20)` (18–37 °C), museum "Brontosaurus" table, lab control |
| 3 | **Crystal colour** (1 yellow, 2 green, 3 violet) needed — museum text and lab check |
| 4 | **Egg colour** needed — museum table and lab check |
| (SEA) next | `RND(2)` → **H = 60 or 30 min** before high tide (museum text: "one hour" / "half an hour") |
| `RND(-R%)` then 4 draws then 3×`RND(26)` | **Lab combination letters** (3 letters) — printed on the tombstone and checked by the lab lock |
| `RND(-R%-200)` | **Tombstone position** in the desert (east side) |
| Forest/Cliff/Snakes/QSAND | Use the separate `L%` seed → different words each visit |

## Tide and the sea voyage (SEA, SEA2)

- High tides: `G = (3.678−12.423)·60 + 745.38·k` minutes from midnight 1 July, `k = 0,1,2…` (period 12 h 25.38 min).
  This **exactly reproduces the printed July tide table** (verified for all 31 days).
- You choose a start time `B` (watch: hours ±60, minutes ±1 with the grey arrow keys; start 1:00 p.m.;
  allowed 05:00–19:00 else "It's too dark then!"; no watch: Early morning 8:00, Morning 11:00,
  Afternoon 14:00, Late afternoon 17:00).
- `Y = (next high tide ≥ B) − B − H`. If `−6 < Y < 6`, i.e. you leave **within 6 minutes of
  (high tide − H)**, the tide state is *correct* (E=1 with chart, 3 without). Other values
  give E = 8 / 32 / 16 (strong unpredictable currents; chart useless) or E = 2/4 (tide turns mid-crossing).
- The sea chart (bit 128) merely **reveals** rock/current symbols when the timing is right;
  without it the same hazards exist but are hidden ("unknown strong currents and dangerous rocks").
- SEA2: a 19×11 grid, boat starts at (18,4); grid cell values: `1` land, `2` visible rock
  (wreck), `4` rock ("submerged" if the tide is high/correct, ordinary "rock" otherwise — **both wreck you**), `16/32/64/128/144/192` currents that push the boat
  in a direction, `240` = island landing. A wreck ends the game: "Your boat is wrecked! That is the end of your adventure…"
- Tool: [`tools/tide.py`](../tools/tide.py) prints start-time windows per date.

## The Mine (MINE)

- Needs torch to enter ("It is very dark inside the mine"); it's the **Arcanjada** mine.
  If you already carry mine items you're asked to throw them down a deep hole first.
- MODE 2 maze (about 19×23 character cells); you steer a cursor; the torch beam shows only a small area.
  Layout has 8 variants (3 random bits choose which passages are open).
- Item positions (col,row; from the pickup test, treat as ±1 cell because the drawn glyphs sit one cell off): violet crystals (9,3) (5,19); green crystals (17,6) (13,21);
  yellow crystals (15,12) (13,6); yellow egg (1,19) (18,16); green egg (6,12); violet egg (17,21) (12,13).
  Exit at (0,1).
- Pickup prompts "Do you want to take some … ?"
- **Rules in `PROCTOOMUCH`:** taking a crystal while holding a different colour →
  `CHAIN"EXPLODE"` (game over). Taking a second egg → both eggs lost, crystals kept.
- **Exit:** if your crystals changed, choose the **Bag** ("Now they will keep their power") or
  "the crystals turn grey and lose their power" (`T% AND 14591` clears crystals, keeps eggs).

## The Lab (ISLAND, SHOWEGG, EXPLODE)

Menu: Alter the temperature / Insert the crystals / Put the egg in / Switch on / Return to the boat.
Progress word `I%`: +1 crystals inserted, +2 crystals correct colour, +4 egg inserted, +8 egg correct
colour, +16 temperature equals the seed temperature.

| `I%` check on Switch on | Result |
|---|---|
| no egg (`I%`&4=0) | EXPLODE: "…so it exploded!" |
| no crystals | EXPLODE: "…didn't put any crystals into it!" |
| wrong crystal colour | EXPLODE: "The crystals you used were the wrong colour…" |
| temperature wrong | "…all you have is a hard boiled egg!" |
| egg wrong colour | "It has hatched into a parrot!" |
| `I%`=31 | **"Well done. You have hatched a dinosaur. T H E  E N D !"** |

The combination lock (3 letters, up/down arrows change letters, SPACE confirms) opens the
door first; wrong → "You have not got the right combination."

## Other engine notes

- Input is mostly `INKEY`/`GET` with `*FX21`/`*FX202,32,7` to flush the buffer and set shift state; Y/N/first-letter answers need RETURN (or DELETE to undo).
- Two arrow keys at once are read with `INKEY(-negative)` in TUNNEL (diagonal steering).
- Custom characters via `VDU23` for the pointer (`240/241`), ship (`245/246`), rocks (`250/251`), currents (`252…254`).
- Machine-code snippets are assembled in START (title animation; `PROCASSEMBLE`).
- Error trapping: error 17 (ESCAPE) → `CHAIN"SAVE"`, giving "WRITE THIS NUMBER DOWN!" with the game number.
- Save file `GAME`: 80 records of 32 words; word 0 = record number if used; words 1–26 = `A%…Z%`. Network note: the user needs a writable, unlocked `GAME` in their own directory.
