# B1291 (2): the sound's words against the mouth on the drawn heads

Read at 9:22 PM MT, Dec 5, 2026 by the sound's ninth owner, on a scratch merge (never pushed) of the sound's named tip
`f37411b2e618ec4461c62c2415ed4510bda7d6f5` with the heads' tip `048b3f94e44ed35f29e8019d5c703571b1911282`.
Nothing was bought. Nothing under `src/` was changed. Nobody heard or saw anything: every line below is a number read by a tool.

## How it was read (MEASURED unless marked)

- The takes: `review.hand` seed 27 (`node tools/take.mjs --preset review.hand`, 9,600 ticks, sha256 978e91a7...3bcd); and, for the peanut, a take of `night.later` seed 1987, 2,700 ticks (sha256 e9d379bf...0b63), with ONE script row `{tick: 60, moves: [{do: "thing", name: "peanut.in_glass", man: "Sal"}]}`. No preset and no code under `src/` raises `peanut.in_glass` (`rg` finds it only in the talk's lists); the script row hands it in at the game's own door (`thing_done`), and the talk then says moment C6.m05 itself.
- What the talk said in the peanut take, in ticks: E3.04 Donnie 12-130, A1.01 Sal 130-189, C6.19 Donnie 220-389, C6.20 Sal 434-689, A1.10 Sal 689-829, C6.21 Vince 829-1064, A1.11 Sal 1089-1227, C6.22 Sal 1227-1325, C6.23 Donnie 1337-1496, C6.24 Vince 1487-1543. Four table rows are said between the six of the piece; C6.24 starts 9 ticks before C6.23 ends.
- The sound's word times: `public/audio/manifest.json`, `items.<id>.timing.words`, counted from the tick of the row's sound event in the take. In both takes every row's sound event is on the tick the talk starts the line (0 rows differ).
- The mouth: at every tick (60 a second) of each row said, from 45 ticks before it to 45 after, `worldAt(take, t)` then `faceAt({man, world, tick, config, performance, lastPerformance, stepped: true})`, the shapes put on the man's rough head (`public/assets/men/<man>-head.rough.glb`) with `deformMesh`, and the faces' reader's `measureMouth(...).dMouthOpenMm` (`tests/faces.sheet-reader.ts`, heads' branch). The face is stepped 15 times a second, so the drawn opening changes only every 4 ticks (67 ms): no reading here is finer than that.
- STATED, not measured: the page also hands `faceAt` the body's puff, smile, brow and laugh and the seat's eyes; these were left out, and the numbers were not read back from the pictures of the clips.
- "The start of the mouth's opening" of a word: the first tick of a run in which the drawn opening rises by 1.0 mm or more (changes under 0.3 mm are not counted), the run nearest to where the mouth file itself places that word (`public/faces/<id>.json`, `words`), within 134 ms (two steps). "The end": the first tick at the bottom of a run falling by 1.0 mm or more, nearest to the mouth file's end of the word, within 134 ms. A word with no such run has "no opening (closing) of its own": the mouth runs on from the word before or into the next.
- Difference = mouth minus sound. Plus is the mouth late.
- "As made" = the mouth file's own word times minus the sound's, no head drawn.
- C6.21 (Vince) and D2.r04 (Vince) have no word times in their sound rows; they are not in the counts.

## The peanut in Sal's glass (take peanut.in_glass.s1987, 10 rows said, 9 with words)
- all words: 53 words. START on the drawn head: read on 49, median -5 ms, late by more than 80 ms: 8, early by more than 120 ms: 6, no opening of its own: 4. END on the drawn head: read on 46, median +3 ms, late by more than 80 ms: 14, early by more than 120 ms: 5, no closing of its own: 7. AS MADE (the mouth file's own word times against the sound's): start median -1 ms, late >80: 7, early >120: 4; end median +4 ms, late >80: 8, early >120: 6.
- the six rows of the piece (C6.19, C6.20, C6.22, C6.23, C6.24; C6.21 has no words): 32 words. START on the drawn head: read on 29, median -17 ms, late by more than 80 ms: 2, early by more than 120 ms: 0, no opening of its own: 3. END on the drawn head: read on 28, median +30 ms, late by more than 80 ms: 7, early by more than 120 ms: 0, no closing of its own: 4. AS MADE (the mouth file's own word times against the sound's): start median -1 ms, late >80: 0, early >120: 0; end median +6 ms, late >80: 0, early >120: 0.
- Sal's two rows of the piece (C6.20, C6.22): 14 words. START on the drawn head: read on 12, median +0 ms, late by more than 80 ms: 1, early by more than 120 ms: 0, no opening of its own: 2. END on the drawn head: read on 12, median +20 ms, late by more than 80 ms: 4, early by more than 120 ms: 0, no closing of its own: 2. AS MADE (the mouth file's own word times against the sound's): start median +0 ms, late >80: 0, early >120: 0; end median +7 ms, late >80: 0, early >120: 0.
- the four table rows said between them (E3.04, A1.01, A1.10, A1.11): 21 words. START on the drawn head: read on 20, median +7 ms, late by more than 80 ms: 6, early by more than 120 ms: 6, no opening of its own: 1. END on the drawn head: read on 18, median -65 ms, late by more than 80 ms: 7, early by more than 120 ms: 5, no closing of its own: 3. AS MADE (the mouth file's own word times against the sound's): start median -10 ms, late >80: 7, early >120: 4; end median -70 ms, late >80: 8, early >120: 6.

Worst ten on the drawn head (mouth minus sound; plus is the mouth late):

| # | row | man | mouth file made from | word | which | sound s | mouth s | difference ms | as made ms |
|---|---|---|---|---|---|---|---|---|---|
| 1 | E3.04 | Donnie | silent | Saved | end | 1.152 | 0.467 | -685 | -569 |
| 2 | E3.04 | Donnie | silent | your | start | 1.192 | 0.533 | -659 | -559 |
| 3 | E3.04 | Donnie | silent | Saved | start | 0.849 | 0.267 | -582 | -516 |
| 4 | A1.11 | Sal | silent | your | end | 1.049 | 1.583 | +534 | +484 |
| 5 | A1.11 | Sal | silent | ten, | start | 1.150 | 1.650 | +500 | +450 |
| 6 | E3.04 | Donnie | silent | seat. | start | 1.414 | 0.933 | -481 | -514 |
| 7 | E3.04 | Donnie | silent | your | end | 1.334 | 0.867 | -467 | -484 |
| 8 | A1.11 | Sal | silent | new | end | 1.675 | 2.117 | +442 | +392 |
| 9 | A1.11 | Sal | silent | guy. | start | 1.775 | 2.183 | +408 | +342 |
| 10 | A1.11 | Sal | silent | new | start | 1.554 | 1.917 | +363 | +329 |

## One hand at the table (take review.hand.s27, 24 rows said, 23 with words)
- all words: 87 words. START on the drawn head: read on 68, median -12 ms, late by more than 80 ms: 4, early by more than 120 ms: 5, no opening of its own: 19. END on the drawn head: read on 62, median +29 ms, late by more than 80 ms: 16, early by more than 120 ms: 1, no closing of its own: 25. AS MADE (the mouth file's own word times against the sound's): start median +0 ms, late >80: 0, early >120: 0; end median +3 ms, late >80: 0, early >120: 0.

Worst ten on the drawn head (mouth minus sound; plus is the mouth late):

| # | row | man | mouth file made from | word | which | sound s | mouth s | difference ms | as made ms |
|---|---|---|---|---|---|---|---|---|---|
| 1 | A5.27 | Sal | checked | for | end | 0.290 | 0.450 | +160 | +77 |
| 2 | A5.01 | Sal | checked | many? | end | 1.176 | 1.317 | +141 | +7 |
| 3 | A5.16 | Donnie | checked | three. | start | 3.057 | 2.917 | -140 | -7 |
| 4 | A5.20 | Sal | checked | one. | start | 0.973 | 0.833 | -140 | -6 |
| 5 | A10.18 | Vince | checked | for | end | 0.780 | 0.917 | +137 | +70 |
| 6 | A6.27 | Donnie | checked | betting, | end | 0.720 | 0.850 | +130 | -3 |
| 7 | A5.07 | Vince | service | One. | start | 0.230 | 0.100 | -130 | +3 |
| 8 | A9.16 | Vince | checked | Is | start | 1.211 | 1.083 | -128 | +6 |
| 9 | A6.22 | Vince | checked | out. | end | 1.107 | 1.233 | +126 | -7 |
| 10 | A10.18 | Vince | checked | the | start | 0.860 | 0.983 | +123 | +7 |
## The mouth files against the sounds, all rows (MEASURED on the same merge)

`public/faces/` holds 658 files; 568 have a sound row in the manifest. By the mouth file's own `timing.from`:

| made from | files | worst word differs from the sound by more than 0.05 s | more than 0.10 s | more than 0.25 s | more than 0.5 s | file's length differs from the sound's by more than 0.02 s |
|---|---|---|---|---|---|---|
| `checked` (the sound's checked word times) | 69 | 26 | 0 | 0 | 0 | 0 |
| `silent` (letters, no sound read) | 467 | 460 | 430 | 321 | 211 | 458 |
| `silent`, pulses (no words in the sound row) | 25 | - | - | - | - | 25 |
| `pulses` | 4 | - | - | - | - | 0 |
| `service` | 3 | 0 | 0 | 0 | 0 | 1 |

The worst of the 69 `checked` files: D2.79 0.095 s, A5.27 0.077, D2.70 0.075, D2.01 0.073, A6.27 0.070, D1.12 0.070, A10.18 0.070, D2.74 0.068.
In the two takes: the 23 rows of the hand and the six of the peanut are `checked` (A5.07 `service`); E3.04, A1.01, A1.10, A1.11 are `silent`.

## The bar proposed (a proposal; nothing is added to any test)

1. AS MADE, every row with a voice file and a mouth file: each word of the mouth file starts and ends within 0.10 s of the same word of the sound, and the two lengths agree within 0.02 s. Today: 69 `checked` files inside (worst 0.095 s); 430 of 467 `silent` files outside.
2. ON THE DRAWN HEAD, the rows of the two review pieces: a word's opening starts no more than 147 ms late and no more than 187 ms early (the lead's 80 and 120 plus one step of the face, 67 ms, because the head is drawn in steps and the reading is no finer); its closing ends no more than 187 ms late and no more than 147 ms early. Today, on the `checked` rows of both takes: starts -140 to +138 ms, ends -122 to +172 ms: all inside. On the `silent` rows of the peanut take: starts -659 to +500 ms, ends -685 to +534 ms: outside.
3. Where it would live: (1) reads only `public/faces/` and the manifest. (2) needs the heads' reader (`tests/faces.sheet-reader.ts`), which is on the heads' branch, beside `tests/talk.ahead.test.ts`; neither file is on the sound's branch.
