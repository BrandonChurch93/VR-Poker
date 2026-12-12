# RUN.B7075.2 — the way home's rise for Vince, a scratch trial: three starts on f7018a58

Written 10:18:08 AM MT, Dec 12. Root free 1793M. Forecast: FORECAST.B7075.1 at a02e1ddd, pushed 10:05 AM before the first start.
Trial: f7018a58be2ca9d6548c5baf4c1cb15bb38b03db on scratch/men_builder-b7075-home, parent 6f4e741c. One file, src/scenes/men/reach.ts, 11 lines in, 4 out. Scratch: not offered, not laid, nothing called MET.
MEASURED by me from my own prints unless marked STATED.

## Misses, first
- M1 (neither side). The forecast said every other line of the rail count stays as the 9:49 AM print. Two more lines changed, both Vince's "by clip" lines (rough and film): their counts after the last let go went to 0 with the sums. 7 lines differ in all, every one Vince's, none Donnie's or Sal's.
- No red, no line over 60 mm, no stop met. Seconds inside the forecast.

## The three starts, one at a time
| # | start | wall (AM) | seconds (bound) | result | root low MB |
|---|---|---|---|---|---|
| 1 | type check, npx tsc --noEmit | 10:05:31 to 10:05:37 | 6 (120) | exit 0, 0 lines | 1,793 |
| 2 | tests/men.wrists60.test.ts | 10:05:42 to 10:12:26 | 402.08 (520) | 6 passed of 6, exit 0, 0 OVER lines; 13 lines, 0 differ from 6f4e741c's (8:46 AM) | 1,779 |
| 3 | tests/men.padsin.test.ts (the rail count) | 10:12:37 to 10:17:21 | 280.86 (360) | 2 passed of 2, exit 0; 196 lines, 7 differ from 6f4e741c's (9:49 AM) | 1,779 |

Root 1,793 MB before and after each.

## (5) Against the forecast
| what | on 6f4e741c | forecast | on f7018a58 |
|---|---|---|---|
| Film, way home of seed 3's ante (since 28,648, let go 28,716): ticks with a pad point under the rail's drawn face | 8 of 20, deepest 1.6 mm | 0 of 20 | 0 of 20 |
| Rough, the same way home | 0 of 20 | 0 of 20 | 0 of 20 |
| Film, pushes with a pad under the rail's drawn face at any time of the clip | 41 of 131 (held 1 of 3, plain 40) | 0 | 0 of 131 (held 0 of 3, plain 0) |
| Film, part gone: ticks under | 408 of 4,494, deepest 2.6 mm, most 3 points | 0 | 0 of 4,494 |
| Rough, pushes with a pad under the rail's drawn face at any time | 19 of 131 (held 0, plain 19) | 0 | 0 of 131 |
| Rough, part gone: ticks under | 100 of 4,504, deepest 0.5 mm, most 2 points | 0 | 0 of 4,504 |
| Vince's longest right wrist step, rough, each of the three nights | 57.8 mm | 57.8 to 58.8 mm | 57.8 mm, the same tick and steps on each night |
| Vince L, rough | 58.6, 59.2, 59.1 mm | as before | 58.6, 59.2, 59.1 mm |
| The 12 steps under the table's top (the first table's builder's count, film) | 12 of 20, 3.1 mm (STATED) | 0 of 20 | NOT READ by me: my count has no such row |

The other parts of Vince's pushes (before the touch, held, after, other) read 0 under on both tiers, as before. Pads under the felt inside the rail: 0, as before.

## What these reads are and are not
- The rail count draws rough and film bodies over the three whole nights. The wrists60 file draws rough files only.
- NOT READ: the wrist's steps on film on any way home; how many mm the wrist rises on a way home, step by step (no print of mine holds it); the first table's builder's count under the table's top; tests/scene.vince.body-wholestep.test.ts on 6f4e741c or f7018a58 (it reads the draw's reached.share as null or a number, and the rise answers 0 where null stood); what is seen from a seat. Headset: UNKNOWN by name; the emulator is not a headset.

Prints: /dev/shm/men_builder-b6106/b7075/tsc.txt, wrists60.home.txt, railcount.home.txt (not committed).
