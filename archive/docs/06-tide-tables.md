# 6. Tide tables for Stegosaurus Straits (July)

Extracted verbatim from the Apple II `UTILITY` program (lines 7260â€“7410), which prints the
teacher/player handout titled *"Tide Tables for Stegosaurus Straits, for the month of
July. Times of high tides are shown below."* The original was supplied in print with the
manual; players of the BBC and Apple versions report it is **required to finish** the
game. Times are written `h.mm`, a.m./p.m. columns as in the printout.

| Date | High tide a.m. | High tide p.m. |
|---:|---:|---:|
| 1 | 3.40 | 4.06 |
| 2 | 4.31 | 4.56 |
| 3 | 5.22 | 5.47 |
| 4 | 6.12 | 6.38 |
| 5 | 7.03 | 7.29 |
| 6 | 7.54 | 8.19 |
| 7 | 8.45 | 9.10 |
| 8 | 9.36 | 10.01 |
| 9 | 10.26 | 10.52 |
| 10 | 11.17 | 11.42 |
| 11 | — | 12.08 |
| 12 | 12.33 | 12.59 |
| 13 | 1.24 | 1.49 |
| 14 | 2.15 | 2.40 |
| 15 | 3.05 | 3.31 |
| 16 | 3.56 | 4.22 |
| 17 | 4.47 | 5.12 |
| 18 | 5.38 | 6.03 |
| 19 | 6.28 | 6.54 |
| 20 | 7.19 | 7.45 |
| 21 | 8.10 | 8.35 |
| 22 | 9.01 | 9.26 |
| 23 | 9.52 | 10.17 |
| 24 | 10.42 | 11.08 |
| 25 | 11.33 | 11.58 |
| 26 | — | 12.24 |
| 27 | 12.49 | 1.15 |
| 28 | 1.40 | 2.05 |
| 29 | 2.31 | 2.56 |
| 30 | 3.21 | 3.47 |
| 31 | 4.12 | 4.38 |

## Using it **[code]**

1. Read the date from the museum wall (day 1–28 of July) and "one hour / half an hour" from the
   museum's *Sea Charts* book.
2. Find a **high tide** that day (above). The correct start is **that time minus H**, ± 6 minutes, and
   between 5:00 and 19:00. (The BBC `SEA` program takes the first high tide at or after your start time.)
3. Set it exactly with the **watch**; without a watch you can only choose 8:00, 11:00, 14:00 or 17:00.

Examples: July 1 — 3.40 a.m. (too early in the day) and 4.06 p.m. → H = 60: **3.00–3.12 p.m.**; H = 30: **3.30–3.42 p.m.**
All 28 days and both offsets are pre-computed in [`sources/bbc/departure_windows.txt`](../sources/bbc/departure_windows.txt).

**The hermit's "leave two hours after high tide" advice is a deliberate false lead** (the museum's rule
is authoritative). That explains the player report that "2 hrs after didn't work, about 15 mins before did":
15 minutes before is not the exact window — the game wants ~30 or ~60 minutes before, within ±6.

## Formula (verified)

High tide *k* occurs at `(3.678−12.423)×60 + 745.38·k` minutes after midnight 1 July
(a 12 h 25.38 min cycle); this reproduces every printed time above (checked for all 31 days).
Source: `SEA.bas` line 840. The BBC `UTILITY` program prints this table by calculation; the Apple II hard-codes it.
