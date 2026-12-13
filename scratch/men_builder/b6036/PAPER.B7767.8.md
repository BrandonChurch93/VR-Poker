# PAPER.B7767.8 — B7761 (6): the reader that teaches the rail count the drawn rail; the files it touches; the six held payments. ON PAPER; no start; nothing typed.
The men's builder, 12:08 PM MT, Dec 13. Forecasts first: FORECAST.B7761.7, .8 and FORECAST.B7767.3, .4 (each pushed before its reads). Nothing named, offered, laid; nothing MET; a read on scratch calls nothing MET.

## Misses, mine, first
- C81, a correction to PAPER.B7755.9 (pushed today, not rewritten): it said the count's reader is "about 40 lines", on paper. That number was PAPER.B6933's guess of Dec 12, 3:54 AM, before the reader was typed. BY MY OWN STORE the reader WAS typed on Dec 12 on scratch: a60e5165, 183 lines in and 2 out over two files (tests/men.padsin.helpers.ts 146, tests/men.padsin.test.ts 39). Your B7761 (6) took my "about 40": my store stands, 183.
- PAPER.B7755.9 also said Donnie's held payments against the drawn rail after the corner and the gate were NOT READ in the lines I re-read. They are in my kept print of Dec 12, 9:49 AM (below). I did not look there this morning.
- S1 FELL (I forecast 40 to 120 lines). N3 FELL (the paper needed the lines themselves). J2 and J3 of FORECAST.B7761.8 were NOT MADE, not needed.
- Nothing below was run today. Every reading is from kept prints of Dec 12; each is a reading on scratch.

## Where the reader stands (BY git log and merge-base on my store)
- a60e5165, parent 21dacbc7 (the count's two files over the lift), "the count's two files with the probe's reader of the rail as drawn, and the top ups' ticks". The lift 6e61bdeb is under it: YES. The corner 8ccf9448 and the gate 8e8ca908 are NOT under it.
- It is carried on (390a080a adds the wrist's steps) to 8e8ca908, 6f4e741c and f7018a58, which hold both padsin files.
- On the joined line 0743e0b4 and on de06a74e: no padsin file. And src/scenes/men/reach.ts there is another file: 1,198 lines on 0743e0b4 and 617c1049 (one blob), 1,226 on de06a74e; the lift's has 1,460, the gate's 1,483, 6f4e741c's 1,511, f7018a58's 1,518. So the lift, the corner, the gate and Vince's two rises are scratch only; none is on the joined line BY BLOB.

## The reader, line by line, as typed in a60e5165 (helpers; counts are of added lines)
1. 1 line: import readFileSync.
2. 6 lines: five new fields on a push's record: ticks under the rail's drawn face by part (in, held, after, gone, other), the deepest, the most points on a tick, the first and last such tick before the first touch.
3. 4 lines: the Rail type, 180 sectors, sectorOf(x, z), a cache by tier.
4. 37 lines, railOf(tier): reads public/models/table/table.<tier>.glb; finds node table.rail; throws unless it is an unmoved child of the scene with one primitive of float points and 16-bit indices; copies every face's three corners; files each face under the sectors it lies over, one more on each side.
5. 17 lines, railFacesAt(tier, x, z): the faces on the upright line through a place: how many, the highest, the lowest.
6. 13 lines, underRail(tier, points): a pad point counts when it is 515 to 601 mm out, under the highest face there, and (where there is an under face) over the lowest; the deepest is kept.
7. 11 lines in measureNight: on each drawn tick of a push, the same pad points against underRail; the counts by part.
8. About 57 lines more for the top ups (their own record, 18 lines; their ticks against the felt and the rail, 27; their gathering, 12). Not needed for the held payments.
9. In the test, 39 lines: a check line (faces at 545, 579 and 632 mm out), then per man: pushes with a pad under the drawn face, by part, by clip, EACH HELD PAYMENT on its own line, the 8 deepest plain pushes, the top ups.
- For the held payments alone: about 89 helper lines (1 to 7) and about 12 test lines. A least cut without the sectors (every face tried for every point) would be about 55 lines; its seconds are UNKNOWN and I would not take it.

## The files it touches
- tests/men.padsin.helpers.ts and tests/men.padsin.test.ts: scratch only, inside tests/men*, a test of no record, no pin.
- It READS public/models/table/table.rough.glb and table.film.glb (the table's; opened for reading, nothing written).
- No line under src, config or a head's file.
- To stand on another base both files come whole from f7018a58 or 6f4e741c. Whether the helper fits the joined line's reach.ts (it was written against the lift's) is NOT READ.

## The six held payments (MEASURED, kept prints; ticks under the rail's drawn face of the ticks drawn)
| payment | on the lift 6e61bdeb | on 6f4e741c (lift, corner, gate, top up's rise), rough | the same, film | on f7018a58 (the way home's rise), film |
|---|---|---|---|---|
| Vince, seed 1987, since 68,336, ante, touch 68,356, let go 68,380 | NOT READ here | 0 in every part | 0 in every part | 0 |
| Vince, seed 1987, since 93,704, call, touch 93,724, let go 93,756 | NOT READ here | 0 | 0 | 0 |
| Vince, seed 3, since 28,648, ante, touch 28,668, let go 28,716 | NOT READ here | 0 | gone: 8 of 20, deepest 1.6 mm; else 0 | 0 of 20 |
| Donnie, seed 2, since 47,408, call, touch 47,444, let go 47,468 | before the touch 8 of 63 ticks (47,424 to 47,431), 77 to 84 of 242 points, to 15.1 mm rough, 15.7 mm film (the probe 1f97403f) | 0 of 36 before the touch; 0 in every part | 0 | NOT READ line by line |
| Donnie, seed 1987, since 38,892, call, touch 38,928, let go 38,952 | NOT READ | 0 | 0 | NOT READ line by line |
| Donnie, seed 3, since 85,928, raise, touch 85,964, let go 85,992 | NOT READ | 0 | 0 | NOT READ line by line |
- Sources: PAPER.B6933 (the probe, Dec 12, 3:51 AM); b7064.railcount.txt (Dec 12, 9:49 AM, 6f4e741c, 196 lines, "0 differ from 8e8ca908's"); RUN.B7075.2 (Dec 12, 10:17 AM, f7018a58: film, held 0 of 3 for Vince; 7 lines differ, Vince's).
- So on scratch the rail on the held payments last read: 0 of 6 on rough from the gate on; on film 1 of 6 (Vince's way home, 8 ticks, 1.6 mm) until f7018a58, where it read 0 of 6 for Vince's three and Donnie's lines were not re-read one by one. ALL of it lives in src/scenes/men/reach.ts on scratch, where no one types (B7684 (5)). Nothing here is MET.

## Forecast for each of the six, if the count with its reader were brought to the joined line 0743e0b4 as it is (reach.ts without the lift) and started once (about 280 s; kept 275.03, 277, 280.86 s; bound 360 s)
- First, 5 in 10 that the two files run there unchanged; if not, the start ends red at import or type and reads nothing.
- Vince, 68,336 ante: 0 before the touch, 0 held, 0 after, 0 gone, both tiers. 7 in 10.
- Vince, 93,704 call: the same, 0. 7 in 10.
- Vince, 28,648 ante: 0 before the touch and held; film gone 8 of 20, about 1.6 mm (the clip's own way home, which no rise touches there); rough 0. 7 in 10.
- Donnie, 47,408 call: before the touch 8 to 12 ticks under the drawn face, deepest 13 to 17 mm (without the lift the pad stood 12.9 to 13.5 mm under the face at 528 mm out and about 15 mm at 579, PAPER.B6927); 0 from the touch on. 8 in 10.
- Donnie, 38,892 call: 4 to 12 ticks before the touch, 5 to 17 mm. 5 in 10 (never read without the corner and gate).
- Donnie, 85,928 raise: the same band. 5 in 10.
- RECKONED throughout: that the three nights' ticks stand on the joined line as on scratch (today's seat still at tick 68,404 read the same boxes on de06a74e and on fc90fc8d, which says so for one tick of one night).

## NOT DONE, by name
Any start; the helper against the joined line's reach.ts; the six on the lift apart from Donnie's seed 2; Donnie's three on f7018a58 line by line; what of the lift, corner, gate or rises is on 07307998 or main; film seen; a headset.
