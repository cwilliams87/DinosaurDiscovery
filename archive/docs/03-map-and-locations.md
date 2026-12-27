# 3. Map and locations

Everything here is from `WANDER.bas` (the navigation hub) and the place programs.
`P%` is the player's current **map node**. Locations with a name (shed, mine, museum,
wreck, island) offer "Into the …"; the others are plain junctions.

## Overland map [seen]

![overland map](../assets/screenshots/04-overland-junction.png)

The map is revealed piece by piece as you walk (bit-mask `A%`; `MAP1` holds the full picture,
which you can view in the museum's *Atlas*). Compass directions are typed as N/E/S/W; the
spot you are at flashes as a small ✕.

## Connection graph [code]

```
                       FOREST (axe + cipher)
                  ┌───────────────┴───────────────┐
   QSAND ── (3) JUNCTION ─East─ (1) SHED ─South─ TUNNEL (torch) ─── (11) MINE
   (west)      │ South                │ East                         │ West   │ East
             HERMIT              DESERT (compass)                SNAKES    CLIFF (rope)
                                 3 exit tracks ──┐                  │         │
                                                 │            (9) MUSEUM     │
                                    (9) MUSEUM ──┤ South            │ South   │
                                                 │                SWAMP      │
                                                 ▼                  │         ▼
                                     (20) JUNCTION ── South ── (24) WRECK/BEACH ── South ── SEA ── (29) ISLAND
                                      East=Desert  West=Cliff      West=Swamp  East=Desert         (lab)
```

| Node | Exits (direction → destination) | Notes |
|---|---|---|
| **1 Shed** | South → Tunnel; East → Desert; West → node 3; Into the shed | Start point |
| **3 Junction** | East → node 1; North → **Forest**; South → **Hermit**; West → **Quicksand** | Forest leads to node 9 |
| **9 Museum** | North → Forest (to node 3); East → **Snakes** (to node 11); South → **Swamp** (to node 24); Into the museum | |
| **11 Mine** | North → **Tunnel** (to node 1); East → **Cliff** (to node 20); West → **Snakes** (to node 9); Into the mine | |
| **20 Junction** | East → Desert; South → node 24; West → **Cliff** (to node 11) | |
| **24 Wreck / beach** | North → node 20; East → Desert; South → **Sea**; West → **Swamp** (to node 9); Into the wreck | |
| **29 Island** | "You are on the island" → Lab | arrive by boat |

The desert has **three entry/exit tracks**, leading to nodes **1 (shed)**, **20** and **24**; the
tombstone is somewhere in the desert's eastern half.

## Place programs

| Program | Place | Gate | Puzzle |
|---|---|---|---|
| `SHED` | Shed | — | choose tools; word-search to leave |
| `HERMIT` | Hermit (west of shed) | — | listen; optional key trade |
| `QSAND` | Quicksand (far west) | — | hangman; returns you to node 3 either way (dead end) |
| `FOREST` | Forest (north of node 3) | **Axe** | Caesar-code word → node 3 ⇄ 9 |
| `TUNNEL` | Tunnel (south of shed) | **Torch** | steer through a winding passage → node 1 ⇄ 11 |
| `SNAKES` | Path between museum and mine | — | 3 anagrams → node 9 ⇄ 11 |
| `CLIFF` | Between mine and node 20 | **Rope** | alphabetical-order words → node 11 ⇄ 20 |
| `SWAMP` | Between museum and wreck | — | 32×20 maze → node 9 ⇄ 24 |
| `DESERT` | East of shed/20/24 | **Compass** | dead-reckoning to the tombstone |
| `MUSEUM` | Node 9 | — | read 8 books (the key information) |
| `MINE` | Node 11 | **Torch**, Bag on exit | collect crystals + egg |
| `WRECK` | Node 24 | **Keys** or **Axe** | open chest → Sea chart |
| `SEA`/`SEA2` | South of node 24 | **Watch**, **Sea chart** | timed boat crossing |
| `ISLAND` | Island | 3-letter code | lab: hatch the egg |

## Screens

![tunnel/mountain pass](../assets/screenshots/10-mountain-pass.png)
*Tunnel (screenshot 10; the BBC text says "To the shed ← → To the mine").* In the code it
is the TUNNEL program, not a "mountain pass".

![swamp](../assets/screenshots/07-swamp-maze.png) ![desert map](../assets/screenshots/06-desert-map.png)
![sea crossing](../assets/screenshots/14-sea-crossing.png)
