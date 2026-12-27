# BBC disc images

| Folder/file | What |
|---|---|
| `disc1.zip`, `d1/` | **1985 Jacaranda Wiley** DFS image, title `DINOSAUR`, 31 files. Fully readable. (MyAbandonware download, "Dinosaur-Discovery_BBC-Micro_EN.zip", 49 KB) |
| `disc2.zip`, `d2/` | **1986 4Mation** repack, 43 KB. Nonstandard/protected catalogue: files are nameless and the programs sit inside the large `DINO` blob. Boot text: "UK Copyright: 4MATION 1986". |
| `files1/` | The 31 files extracted from disc 1 (`S.NAME`; `S` = `$` directory) |
| `files2/` | Entries from disc 2's (nonstandard) catalogue |
| `listings/` | Disc 1 BASIC programs detokenized to text — **the primary source** |
| `listings2/` | 23 BASIC programs recovered from disc 2 by scanning for line chains. Names unknown (`unkN`); content is the same game with whitespace squeezed (e.g. the hermit still says "two hours after high tide"; SEA contains the same `745.38` tide formula). |
| `departure_windows.txt` | Correct start-time windows for every date, from `tools/tide.py` |

Disc 2 `S`, `E`, `UTILITY` (small named files) are in `listings2/` as `S.bas`, `E.bas`, `UTILITY.bas`; `E` is the same 942-byte EXPLODE program as disc 1.
The disc 2 `DINO` entry is declared 196608 bytes long (a protection/compaction artefact), so a sector-chain scan was used instead of the catalogue.
