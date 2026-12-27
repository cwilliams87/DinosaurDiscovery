# 9. Apple II analysis (secondary source)

> **Superseded for gameplay by [05](05-technical-mechanics.md), which is based on the actual BBC disc.** This page keeps the earlier Apple II findings, which agree with the BBC code where they overlap (items, mine rules, tide table, save format).

All facts here come from the **Apple II** disk (Internet Archive item
`a2_Discovery_Dinosaurs_1985_Jacaranda_Wiley`), detokenized by scripts in
[`tools/`](../tools). The BBC version shares the manual and the game design but is a
separate code base (BBC BASIC with machine-code helpers), so treat code line numbers as
Apple-specific. Recovered listings are in [`sources/apple2/listings`](../sources/apple2/listings).

## What was recoverable

The image is a DOS 3.3 disk whose catalog lists only: `DINOSAUR`, `UTILITY`, `R`,
`HELLO.BIN`, `HELLO`, `H3`, `D.PIC`, `MAP`, `MAP2`, `C.T`, `TRY.TRY` — i.e. the *startup*
disk. The place files (`A.BIN`…`T.BIN`) are not catalogued, but **partial copies of the
engine and the mine code survive in unlisted sectors** (233 pointer-consistent line chains
→ 430 distinct BASIC line numbers). So the mine, shed exit, save system and tide-table
utility are fully readable; the other place scripts are not.

## Program map

| File | Role |
|---|---|
| `DINOSAUR` (BASIC) | Loader: sets HIMEM/LOMEM, defines arrays, reads item names, menu "Start / Continue", save-game loader |
| `HELLO` / `H3` | Startup / disk-check programs ("Checking disk, please wait"), swap to the GAME DISK, chain to `UTILITY` |
| `TRY.TRY` (BIN at `$6000`, tokenized BASIC) | **Main engine:** place dispatcher, input routines, inventory screen |
| `D.PIC`, `MAP`, `MAP2`, `C.T` | Hi-res picture/shape/colour data |
| `UTILITY` (BASIC) | Teacher utility: print tide tables, make new games file, restore games, catalog |
| `R` | Random-access file `R` (record length 104) = save-game database |

## Core variables

| Var | Meaning |
|---|---|
| `P` | Current place number (1–20) |
| `S` | Sub-state within a place (0 arriving, 1 left, 3 in-mine-exit etc.) |
| `PG%` | Place currently loaded in memory (avoids reloading) |
| `P(1..16)` | Visit counters per place (and two extra flags 15,16) |
| `U(1..14)` | Item state: 0 = not owned, 1 = carried, 2 = also listed as carried (meaning unclear), 5 = destroyed/broken |
| `T$(1..14)` | Item names (below) |
| `X, Y` | Player position (hi-res pixels) |
| `K%` | Per-game seed (stored in the save) — used with `RND(-K%+P*4)` so a mine layout is repeatable per game |
| `G` | Last crystal picked up (item number) |
| `M` | Parsed direction |
| `F(1..8)`, `X(J)`, `Y(J)` | Mine item scratch variables / item grid positions |

### Item table **[code]**

| # | Item | # | Item |
|---|---|---|---|
| 1 | Compass | 8 | Sea chart |
| 2 | Rope | 9 | Orange crystals |
| 3 | Watch | 10 | Green crystals |
| 4 | Axe | 11 | Violet crystals |
| 5 | Bag | 12 | Egg (orange) |
| 6 | Torch | 13 | Egg (green) |
| 7 | Key | 14 | Egg (violet) |

## Input

- Keys are read directly from the Apple keyboard strobe: `PEEK(-16384)`, then `POKE -16368,0`.
- `ESC` (code 155) at any wait → `POP : GOTO 60000` (leave to the menu).
- Direction decode (`1000`): up = 139 / `I` / `i` → `M=1`; left = 136 / `J` → 2; right = 149 / `K` → 3; down = 138 / `M` → 4.
- Compass-direction prompts (`1200`): `N`/`S`/`E`/`W` → 1–4; `E1`/`E2` are per-place extra keys (the shed uses `I` for "Into").
- Yes/No and menu answers use the **first letter**, then RETURN or LEFT-ARROW/DELETE to undo.

## Place dispatcher (`TRY.TRY` lines 100–430)

```basic
200 A$ = CHR$(P+64)            : REM place 1 -> "A", 2 -> "B" ...
400 IF PG% = P THEN FOR J=1 TO 2000:NEXT : GOTO 420   : REM already loaded
405 PRINT Z$;"BLOAD";A$;".BIN"                         : REM load place module
420 P(P) = P(P) + 1*(P(P)=0) : PG% = P                 : REM mark visited
```

Place 5 with `S<>1` jumps to line 10000 (the mine). Place 1 jumps to 3800 (the shed
exit menu). Place 15 loads module `B`. The mine runs in this same file.

## The shed exit (`3800`)

```basic
3820 "You are outside the shed. Which way do you want to move?"
3830 E1=201:E2=233:X=136:Y=35 : GOSUB 1200 : ON M GOTO 3840,3850,3860,3870,3880
3850 P=4 : "South"        3860 P=2 : "East"
3870 P=7 : "West"         3880 P=1 : "Into the Shed"
```

## The mine (`10000–11930`)

**Setup.** `10014` clears the screen and draws the maze from a compressed DATA stream
(`11300 DATA XY,32,52,59,76,…`) via machine code at `$9040` (36928). `11700` places six
objects:

- random cell `K = INT(RND(1)*40)+1` on an 8×5 grid (40 cells);
- **cells 11, 18, 22, 26, 28, 30 are forbidden** (they are walls/rock), re-roll if hit;
- no two objects share a cell;
- objects 1–3 are crystals, 4–6 are eggs; colours: 1 & 4 orange (`HCOLOR=5`), 3 & 6
  violet (`HCOLOR=2`), 2 & 5 green;
- pixel coordinates `F(7)=((K−1 mod 8)*35)+19`, `F(8)=INT((K−1)/8)*36+10`; grid cell is
  recovered as `N=INT((H−18)/11.67)+1`, `R=INT(V/12)+1`.

**Movement** (`10100–10185`): each key moves 3 pixels (`X±3`/`Y±3`), erases and redraws
via `POKE D,<mask>` + `CALL 36928`; reaching `X<6` (the left edge) triggers the exit
question. Collision with maze walls is read from `PEEK(38369)`.

**Pickup** (`10600–10894`):

| Situation | Result |
|---|---|
| Standing on an item | `"You have found some <colour> crystals / <colour> eggs."` then `"Do you want to take some? / one?"` |
| Crystal of a colour you already hold | `"You already have some <colour>…"` |
| Crystal while carrying a different colour (`L>0 and F(1)=9`) | → line `11900`: `"You collected crystals of two different colours. They exploded! That is the end of your adventure."` |
| Egg while already carrying an egg (`L>0`) | `"Two eggs are too much to carry! You drop them, and they both break."` → both set to state 5 |
| One crystal colour / one egg | Item state → 1; status line updates: `"You have orange crystals and an orange egg from the mine."` |

**Leaving** (`10400–10560`): "Do you want to leave the mine?" → Y → item picker ("You are
about to leave the mine.") listing carried items by first letter, or `N` for Nothing.
If you pick the **Bag**: `"You put the crystals into the bag. Now they will keep their
power. You leave the mine safely."` If you pick nothing: `"As you step outside into the
sunshine the crystals turn grey and lose their power. Remember that the crystals always
lose their power in sunlight. You must keep them in a bag."` The effect on the ending is
not in the recovered code **[inferred: crystals become unusable]**. On the inventory
screen, crystals (items 9–11) are listed ", in the bag" except in place 5 / state 3 (the mine exit).

## Tide table (UTILITY)

`UTILITY` is a teacher program that prints the **hard-copy tide table** for *Stegosaurus
Straits, for the month of July* to screen or a printer (slot 1–6, 1–20 copies). The table
is hard-coded in lines 7260–7410 and is reproduced in [06](06-tide-tables.md). The
game's sea section reads times from the player's watch rather than from the table.

## Save system

- File `R`, record length 104 bytes, 100 slots. Record 0 holds a 100-char string of
  flags: `1` = slot used, `0` = free.
- Saved fields: `K%, S%, S, P, X, Y, G`, then for items 1–14 `U(i)` and `P(i)`, then `P(15)`, `P(16)`.
- Slot chosen is the first `0` after position 1; maximum 99 saves ("The disk is full").
- Loading restores place and inventory; the mine layout reproduces from `K%`.
- UTILITY can: make a new blank games file, restore erased games ("games in play (P)
  cannot be changed"), start the game, or print the tide table. The restore option warns:
  *"the spirit of the game really calls for lost or tampered-with games to be lost."*

## Graphics and sound (Apple II)

- Hi-res page 2 with shape tables (`DRAW/XDRAW`, `SCALE=`, `ROT=`), pictures loaded from
  `D.PIC`/`MAP`; machine-code line/blit helpers at `$9040`; a small sound routine at
  `$0300` (768) gated by `S%` (sound on/off flag).
- The player cursor blinks via `XDRAW 57` (shape 57) with `SCALE=2`.

## BBC differences visible from screenshots

- Cursor keys are called "the **grey arrow keys**".
- Low-res palette (4–8 colours), MODE 1-style text, text-cursor arrow `⇒` prompts.
- Mountain pass shows `Time taken:` and `Number of bumps:` — an extra scoring stat.
- Desert screen is a text menu with an arrow selecting `Compass`.
