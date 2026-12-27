# 8. Sources, conflicts and open questions

## Sources used

| Source | Used for |
|---|---|
| [MyAbandonware – Dinosaur Discovery (BBC Micro)](https://www.myabandonware.com/game/dinosaur-discovery-euk) | 14 screenshots; player comments (tide table, museum date, currents); download pointers |
| [Everygamegoing – Dinosaur Discovery](https://everygamegoing.com/litem/Dinosaur-Discovery/107805) | 4Mation BBC B/B+/Master 128 listing, 5 hi-res screenshots, covers, price |
| [MyAbandonware BBC downloads](https://www.myabandonware.com/game/dinosaur-discovery-euk) | **Both BBC disc images** (1985 Jacaranda Wiley, 1986 4Mation) |
| [Internet Archive – Apple II disk](https://archive.org/details/a2_Discovery_Dinosaurs_1985_Jacaranda_Wiley) | Apple II image analysed in `sources/apple2` |
| [MBeeTech forum thread](https://microbeetechnology.com.au/forum/printthread.php?tid=420) | Teacher's manual info (40 A5 pages + extras), credits (David L Smith), Dec 1985 |
| [MobyGames](https://www.mobygames.com/game/dinosaur-discovery), [Giant Bomb](https://www.giantbomb.com/games/3030-68533/) | Summary text (pages blocked to automated fetch; search snippets only) |
| [Giant Bomb wiki](https://giantbomb.com/wiki/Games/Dinosaur_Discovery) | Goal blurb (via search snippet) |

## Conflicts

- **Dates:** 25 Jun 1984 (one Everygamegoing line), 18 Dec 1986 (4Mation release), Dec 1985
  (Jacaranda Wiley, manual and title screen). The in-game copyright screen says **1985**.
- **Publisher:** Jacaranda Wiley (Australia, original) vs 4Mation (UK BBC distribution).
- **Platform list:** some sites list Apple II and BBC; Microbee also existed.

## Remaining unknowns

1. The **printed manual/explorer's journal** (MBeeTech `dinosaur_discovery_teachers_manual.pdf`, login required) — it holds educational aims and extension activities; not needed to solve the game.
2. **Emulator confirmation.** The rules were read from code, not played. Particular points worth testing: exact tombstone coordinates for a seed, and mine glyph positions (±1 cell).
3. **Which `R%` a given game uses** is not visible to the player; the values are only discoverable in-game.
4. Whether the 4Mation 1986 programs differ in rules from 1985 (spot checks — hermit text and tide formula — match).
5. Conflicting release dates (1984/1985/1986 on Everygamegoing).

## Method

Web search + fetch of the pages above (MyAbandonware's download links were followed with an ordinary
browser-style session: game page → download redirect → zip). DFS images parsed with `tools/dfs_extract.py`;
BBC BASIC II detokenized with `tools/bbc_detok.py`; disc 2 programs found by scanning for pointer-valid line chains;
the Apple II image with `tools/dos33_extract.py`, `detok_bin.py`, `scan_applesoft.py`. The tide formula was checked
against the full printed table (`tools/tide.py`). Third-party screenshots and disc images remain the property
of their rights holders and are kept for reference/preservation.
