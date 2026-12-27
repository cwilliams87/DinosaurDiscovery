# Dinosaur Discovery (BBC Micro) — Knowledge Hub

An archive of everything about the educational adventure **Dinosaur Discovery**
(Jacaranda Wiley, 1985; UK BBC Micro release by 4Mation, 1986). You hunt for a
dinosaur egg and crystals, learn the hatching requirements, sail across tidal
Stegosaurus Straits at exactly the right time, and hatch the egg in an island laboratory.

**Both BBC disc images were downloaded and analysed**, so the walkthrough and mechanics
are exact (read from the game's own BASIC source), not guessed from screenshots.

**Playable rebuild:** [`../game/index.html`](../game/index.html) (see [`../game/README.md`](../game/README.md)).

## Read in this order

| # | File | What it holds |
|---|------|---------------|
| 1 | [docs/01-overview.md](docs/01-overview.md) | What the game is, story, aims, versions, credits |
| 2 | [docs/02-walkthrough.md](docs/02-walkthrough.md) | **Complete step-by-step solution** |
| 3 | [docs/03-map-and-locations.md](docs/03-map-and-locations.md) | The map as a connection graph, with gating items |
| 4 | [docs/04-puzzles.md](docs/04-puzzles.md) | All 15 puzzles, museum books, hermit clues |
| 5 | [docs/05-technical-mechanics.md](docs/05-technical-mechanics.md) | State variables, per-game randomisation, tide maths, mine, lab, saves |
| 6 | [docs/06-tide-tables.md](docs/06-tide-tables.md) | July tide table + exact departure rule |
| 7 | [docs/07-screenshot-gallery.md](docs/07-screenshot-gallery.md) | All 14 BBC screenshots, annotated |
| 8 | [docs/08-sources-and-open-questions.md](docs/08-sources-and-open-questions.md) | Sources, conflicts, remaining gaps |
| 9 | [docs/09-apple2-analysis.md](docs/09-apple2-analysis.md) | Earlier Apple II analysis (secondary) |

## Folder layout

```
archive/
├── README.md
├── docs/                      the knowledge base
├── assets/
│   ├── screenshots/           14 BBC screens (320x256)
│   ├── screenshots_hires/     5 larger BBC screens (560x448)
│   ├── covers/  apple2/       cover images
├── sources/
│   ├── bbc/                   BBC disc images, extracted files, detokenized BASIC (see its README)
│   └── apple2/                Apple II disk image + recovered code
└── tools/                     dfs_extract.py, bbc_detok.py, tide.py, dos33_extract.py, ...
```

## Headline discoveries

- The hermit's "leave **two hours after** high tide" is a **false lead**; the museum says leave
  **30 or 60 minutes before** high tide, and the game accepts only **±6 minutes**.
- Date, temperature, egg colour, crystal colour, and the 3-letter lab code are **random per game**
  (seeded by `R%`); all are discoverable in-game (museum books and wall calendar, desert tombstone).
- You can carry only **5 of the 6 shed tools**; the Axe is dual-use (forest + wreck chest).
- The tide table is a formula (`745.38`-minute cycle) that reproduces all 31 printed days.

## Method and reliability

All claims in docs 02–06 are **[code]**-verified from the BBC BASIC listings in
`sources/bbc/listings`. Screenshots are tagged **[seen]**. Not done: running the game in an
emulator, and the 4Mation disc's programs were only scanned (not line-by-line compared to disc 1).
Third-party screenshots and disc images remain the property of their rights holders and are kept for
reference/preservation.
