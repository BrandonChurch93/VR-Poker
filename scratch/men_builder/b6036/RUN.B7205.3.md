# RUN.B7205.3 — the men's builder, on the lead's B7205 (4): twelve stills from the seat, two sheets

Clock read 3:16:06 PM MT, Dec 12, 2026 (taken from the clock by the script that wrote this line). Root 1,792 MB free, memory's available column 6,989 MB (MEASURED, 3:15:18 PM). Checkout back on scratch/men_builder-b7162-top at de06a74e, git status 0 lines. No process of the tree is on.

## Misses first
1. Film on 186b70d5 ended by its 600 s bound (exit 124, 601.72 s) with two of three stills; I pushed FORECAST.B7205.3 and took the third by a start of its own instead of stopping and mailing. The lead's B7240 rules: a start ended by its bound stops the list and is mailed before the next start, reading or no reading. Kept from here on.
2. Rough on 186b70d5: 75.12 s for a forecast of 90 to 300 s (better side).
3. I removed my own throwaway view files under /dev/shm (cuts and half-size copies of the stills made to look at them, about 13 MB by the sizes the reads showed, not measured before they went) without saying what goes and its MB first. Nothing of the tree and none of the twelve stills went.
4. The first sheets I made used one cut rectangle for all three ticks; his hand left it on the first and last tick. I made them again with one rectangle a column; the first two files were written over.
5. FORECAST.B7205.3 said "no cut is owed" and I added cuts all the same: see "The hand's width" below.
6. The page's own info names 25 stand-ins on every page (the made-up player, Vince's and Donnie's idle at the table, the room's things, three shop things, the banded stack) and under "men" names Sal alone as built; I had written in my notes that I would check for "no stand-ins". The list is the same on both trees for a tier (the info's line without the drawer's name reads the same hash: rough 26795b6d7d86, film c7d81e0279c2). What that list means for the look of Vince's body in the still: NOT READ.
7. The page's info says rough 4 samples; the still's own line says "1 samples, 80 or 81 calls" for rough and "16 samples, 4,561 to 4,578 calls" for film. Why rough says 1: NOT READ.

## The starts, MEASURED (each the gate's read before: root 1,792 MB; memory 7,054 to 7,085 MB)
| start | tree | tier | ticks | bound s | exit | s | lowest root MB | lowest memory MB |
|---|---|---|---|---|---|---|---|---|
| 1 | 186b70d5 | rough | 68,312 68,320 68,335 | 600 | 0 | 75.12 | 1,790 | 5,241 |
| 2 | 186b70d5 | film | 68,312 68,320 (68,335 not made) | 600 | 124 | 601.72 | 1,786 | 4,089 |
| 3 | 186b70d5 | film | 68,335 | 450 | 0 | 241.49 | 1,786 | 4,095 |
| 4 | 0743e0b4 | rough | 68,312 68,320 68,335 | 200 | 0 | 73.51 | 1,790 | 5,076 |
| 5 | 0743e0b4 | film | 68,312 68,320 68,335 | 1,000 | 0 | 632.66 | 1,786 | 3,825 |
On every still made the page's own tick was the tick asked and the page said Vince "top up since 68312". Seed 1987, preset night.first, the made-up player on from tick 0, the page's still("eyes") at 2,720 x 1,530. Drawn in software (SwiftShader): not a headset.

## The stills, sha256 first 16
| | 68,312 | 68,320 | 68,335 |
|---|---|---|---|
| 0743e0b4 rough | c735210ea49d7db9 | 4ae9115f2b5f86d6 | 94f7b9d426b679f0 |
| 186b70d5 rough | 6868eb9386df51cd | 270c1cbba5eda7d6 | 94f7b9d426b679f0 |
| 0743e0b4 film | 801af23244a984a3 | e205547f1589f0a2 | f8e29b7919580823 |
| 186b70d5 film | 4e26b83e1ba0bebe | fbe17fd7c306c56b | f8e29b7919580823 |

## What differs between the trees, counted on the stills (MEASURED; a pixel differs when any of its three colours differs)
| tier | tick | differ at all | by over 8 of 255 | by over 32 | the box that holds them (x0, y0, x1, y1) |
|---|---|---|---|---|---|
| rough | 68,312 | 18,342 px | 208 | 38 | 0, 813, 748, 1401 |
| rough | 68,320 | 174,441 px | 84,363 | 41,130 | 0, 791, 772, 1514 |
| rough | 68,335 | 0 | 0 | 0 | the two files are the same bytes |
| film | 68,312 | 112,879 px | 22,874 | 6,164 | 0, 789, 755, 1402 |
| film | 68,320 | 177,705 px | 85,076 | 39,600 | 0, 788, 774, 1359 |
| film | 68,335 | 0 | 0 | 0 | the two files are the same bytes |
All of it is in the frame's left third, where his arm is. On the last tick the two trees draw the same picture.

## By eye, from the sheets (not computed)
- 68,320: on 186b70d5 his cuff and the back of his hand sit higher in the frame than on 0743e0b4, by about 20 px at the still's drawn size; his fingers hang down from a higher wrist.
- 68,312: the difference is small to the eye. From the seat the player's own stack of banded notes stands in front of his finger ends on this tick.
- Whether a pad is over or under the rail's face CANNOT be read by eye from the seat on any of the three: the hand is seen from above and behind and the pads are on its far side. The row reads that; the sheet shows the look.

## The hand's width
By eye on the still at its drawn size, tick 68,320: about 240 px from cuff to finger end and about 125 px across the knuckles. Not under 120 px, so by the lead's rule no cut is owed. I added them all the same, and say why: a sheet at the stills' drawn size would be 8,160 x 3,060; I set each still at half size, where his hand is about 120 by 62 px, and under each a cut of the hand and the rail at 3x from the still at its drawn size (each drawn pixel a block of 3 x 3, no smoothing), so nothing drawn is lost by the halving.

## The sheets (under /dev/shm, not committed, not pushed)
Each 4,080 x 3,060, no mark, no gap. Columns: ticks 68,312, 68,320, 68,335. Rows from the top: 0743e0b4 the still; 0743e0b4 the cut; 186b70d5 the still; 186b70d5 the cut.
The cut's rectangle in the 2,720 x 1,530 still, the same for both trees in a column: 68,312 x 400 to 854, y 1,000 to 1,255; 68,320 x 450 to 904, y 930 to 1,185; 68,335 x 440 to 894, y 850 to 1,105 (the right 2 px of each 3x cut are trimmed to fit the column).
- sheet.b7205.rough.png, 6,706,845 bytes, sha256 90ef21609837bd3fe6046b784307a390a9087b4c19980a7f2786288575e869e1
- sheet.b7205.film.png, 7,737,348 bytes, sha256 ef64fdbfbe26695a6cc825d09fc0d29e1c32eee1c1e0270e31d87baa5e300afb

## NOT DONE, by name
Sameness of the page's drawing of his wrist with Node's of the row; the top up before his call and seed 3's top up from the seat; Donnie; any other tick of the 24; a still from any eyes but the player's; a headset.

## Standing
186b70d5 and de06a74e stay scratch: not named, not offered, not laid; nothing called MET; 47016648 stays the named hash. No bar, pin, limit, tick, seed or test of record changed; no clip or body file changed; no file of tools/ or src/ changed. Headset: UNKNOWN.
