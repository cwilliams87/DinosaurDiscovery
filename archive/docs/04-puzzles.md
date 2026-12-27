# 4. Puzzles (all verified in the BBC source)

| # | Puzzle | Program | Skill | Rules |
|---|---|---|---|---|
| 1 | **Shed word search** | SHED | Reading | 8×8 grid; 5 hidden words chained across the grid (first is **DINOSAUR** along the top row); cursor with the grey arrow keys; words found are starred. Required to leave the shed. |
| 2 | **Hermit dialogue** | HERMIT | Reading | Yes/No "go on listening"; optional trade of rope or axe for the keys. |
| 3 | **Quicksand** | QSAND | Hangman | Guess a hidden word from the list (MINING, DESERT, CRYSTAL, TRACK, MUSEUM, ISLAND, YELLOW, VIOLET, HERMIT, TUNNEL, WRECK, MACHINE, FOREST, SNAKES, CLIFF, SWAMP, COMPASS, EXPLORE, CHART, BOOKS, PATH, TOMBSTONE, CARVE, TREE, MOUNTAIN). You start 12 levels up; each wrong letter sinks you one level and the 12th wrong letter loses; then you retry with a new word. |
| 4 | **Forest magic word** | FOREST | Codes | With the **Axe**. "In this code, A stands for …" (Caesar shift of ±1 or ±2, shown for A–E); decode the word and type it. Word list: DOWN ROPE SWAMP OPEN NAME SHED DESERT NORTH DIARY ROAD SHIP UNDER REEF NOON ISLAND COMPASS TORCH KEYS WATCH CHART CRYSTAL MAPS FOSSIL TUNNEL MINE MUSEUM TIDE WATER BOAT HERMIT WRECK TRACK MOUNTAIN BOOKS CARVE. |
| 5 | **Tunnel** | TUNNEL | Motor skill | **Torch** switched on. Steer a cursor through a randomly generated winding passage, **two arrow keys at once** allowed; "Time taken" and "Number of bumps" are shown (bumps don't end the game). Reach the far end. |
| 6 | **Snake anagrams** | SNAKES | Spelling | 3 anagrams (from 3 word lists of 4-, 5- and 6–7-letter words: DOWN PATH OPEN SHED ROAD BOOK DOOR MINE BOAT AXES KEYS DATE EGGS / SWAMP SOUTH DIARY UNDER WRECK TRACK SHAFT WATCH WATER CHART TORCH / ISLAND CARVED DESERT TUNNEL HERMIT MUSEUM FOSSIL CRYSTAL COMPASS). Wrong letters buzz; letters are typed in order. |
| 7 | **Cliff** | CLIFF | Alphabetical order | With the **Rope**: four words are shown scrambled; type them **in alphabetical order** one at a time (the climber moves one stage per correct word). |
| 8 | **Swamp maze** | SWAMP | Spatial | A fixed 32×20 maze with 8 randomly chosen "gaps"; blink cursor; exits left (museum) and right (wreck). |
| 9 | **Desert navigation** | DESERT | Navigation | **Compass** (other items: "That won't help!"). Mountains (red) are impassable. Choose N/S/E/W and a distance 1–9 km (1 km = 32 px); the track is traced; the picture's colour flashes when you are within ~3 km of the tombstone; walk onto it: "It has the letters X Y Z written on it." Three exit tracks lead out. |
| 10 | **Museum library** | MUSEUM | Reading comprehension | 8 books (below). Pure information, no test. |
| 11 | **Mine** | MINE | Resource management | See [05](05-technical-mechanics.md#the-mine-mine). |
| 12 | **Wreck chest** | WRECK | Logic | **Keys** or **Axe**. Take the chart (Yes) or lose it forever (No → "the wind blows it out to sea"). |
| 13 | **Sea voyage** | SEA/SEA2 | Time, maps | Choose the departure time precisely (see [06](06-tide-tables.md)), then steer through rocks/currents to the island. |
| 14 | **Lab lock** | ISLAND | Recall | Set 3 letters with the arrow keys; they must equal the 3 letters on the tombstone. |
| 15 | **Incubator** | ISLAND | Applying data | Put in the right-colour egg and crystals, set the right temperature, switch on. |

## Museum books [code]

Choose with grey arrow keys + RETURN; "Point here to leave" exits.

| Book | Content |
|---|---|
| **Sea Charts** | Notes on Stegosaurus Straits: "The only safe time to cross is **one hour / half an hour** before high tide." (per game) A sea chart is essential; "the chart has been torn from this book and is lost." |
| **Incubators** | "The hatching of ancient eggs needs a special machine…" **Brontosaurus eggs need T °C** and **X crystals** (T and X are per game). |
| **Hatching Eggs** | Table of animals/colour/temperature: Platypus White 38°, **Brontosaurus (egg colour E)**, Skylark Grey 40°. |
| **Geology** | Crystal deposits; mines Klondike No.1, Last Chance Mine, **Arcanjada**, which "contains several types of coloured crystals". |
| **Explorers** | A famous explorer's boat wrecked on the **south-east** coast; he may have built a laboratory on an island. |
| **Dinosaurs** | Dinosaurs laid eggs in caves; some may survive in the deepest caves. |
| **Crystallography** | **Never mix crystals of different colours — they explode.** Crystals lose power in sunlight; wrap them. |
| **Atlas** | "A complete map of the local area." |
| (door) | A **calendar page "JULY – day N"** on the museum wall shows **today's date** (a random day 1–28). |

![hermit](../assets/screenshots/12-hermit.png)

The hermit (HERMIT) adds, in order: (1) the explorer was wrecked in the Straits and he "thinks he knows how to
cross safely"; (2) **"he isn't sure … but thinks you should leave *two hours after* high tide"
— this is wrong (see [06](06-tide-tables.md)); (3) a **sea chart** should be in the museum (it isn't) and
another is in the **wrecked boat's chest**; (4) the explorer's lab has a 3-letter combination lock, the letters
being on the **explorer's tombstone in the eastern desert**, visible only within about 3 km; (5) he held the keys
to the chest and will swap them for an **axe or rope**.
