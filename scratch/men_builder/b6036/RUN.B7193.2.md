# RUN.B7193.2 — the men's builder, what is done on the lead's B7193 by 2:01 PM MT, Dec 12, 2026

Clock read 2:00:40 PM MT. Root 1,792 MB free now; 1,792 to 1,793 MB before each start; lowest in any run 1,778 MB. All MEASURED by me unless marked. Forecast: FORECAST.B7193.1 (bb3f0fb8), pushed 1:45:11 PM, before the first start at 1:45:17 PM.

## Misses first
1. C13 (in the forecast): RUN.B7162.2 said the ticks of the top up before his call were not in my prints. They were (b7056, probe.call.txt).
2. The forecast's head says "Written 1:46 PM"; it was pushed at 1:45:11 PM. That time was typed, not taken from the clock.
3. The idle, better than forecast twice: rough, seed 1987, ticks 68,300 to 68,311: forecast 1 to 3 points under, read 0 of 229 on 12 of 12 on both rails. Film, before his call, ticks 93,668 to 93,679: forecast 1 to 2 of 450, read 0 of 450 on 12 of 12 on both rails.
4. Seconds: 26.23 for 27; 54.27 for 56; 76.16 for 76; the row 162.98 for 190.
5. Reads with no forecast, no run on, at 1:49 PM: by grep, four files (tests/men.wrists60.test.ts, src/scenes/men/reach.ts, src/sound/testing/listread.ts, tsconfig.json), to see how the row of record seats its men and that tests/ is in the type check's list. Kept as readings.
6. A reading not forecast, no red: before his call on 186b70d5 the print reads "HELD 0" and the call "late 0"; my older print on an older trial base read 2 held stacks there.

## (1) rough in the probes, on 186b70d5, each exit 0, none ended by its bound
- Seed 3, ticks 28,600 to 28,700 (copy tests/zz_men_b7193_r3.test.ts, 1 line changed, removed at once, status 0 lines): 26.23 s. 0 of 229 pad points under the rail's drawn face on 33 of 33 ticks on both rails; 0 under the felt on 33 of 33; risen marks on steps 1 to 3; wrist 73.0, 90.1, 115.4, 127.7, 130.4, 143.3 mm over the felt; steps 5.0, 53.7, 56.0, 50.8, 47.4, 44.5 mm; longest 56.0 mm at tick 28,632.
- Seed 1987 before his ante, ticks 68,290 to 68,350 (copy tests/zz_men_b7193_r1987.test.ts, 6 lines changed, removed at once, status 0 lines): 54.27 s. 0 of 229 on 41 of 41 ticks on both rails (the top up's 24, the idle's 12, the push's 5); 0 under the felt on 41 of 41; wrist 67.2, 90.1, 115.4, 127.7, 126.4, 139.9; steps 4.7, 55.4, 55.9, 50.7, 48.4, 46.8; longest 55.9 mm at tick 68,320.

## (2) film, seed 1987, the top up before his call, on 186b70d5, exit 0
Ticks 93,656 to 93,756, pads 93,668 to 93,708 (copy tests/zz_men_b7193_call.test.ts, 9 lines changed, removed at once, status 0 lines): 76.16 s. His top up on 93,680 to 93,703, his call from 93,704 (call.3). 0 of 450 on 41 of 41 ticks on both rails (the top up's 24, the idle's 12, the call's 5); 0 under the felt on 41 of 41; risen marks on steps 0 to 3; wrist 68.8, 95.4, 115.6, 128.2, 127.8, 141.5; steps 5.1, 56.6, 53.4, 50.3, 48.0, 46.6; longest 56.6 mm at tick 93,684; the call's steps 52.4, 52.2, 53.6, 52.5, 52.5.

## (3) the row, written and started once
Commit de06a74eb0de3a74bcb5018bb782707dc51cdf6b on scratch/men_builder-b7162-top, parent 186b70d5, tests/men.topuprise.test.ts alone, 268 lines in; pushed and read back by ls-remote at 1:49:50 PM. One start, bound 300 s: exit 0, 162.98 s, 5 passed of 5.
- 1 film seed 3: 24 ticks, 450 points, 0 and 0. 2 film seed 1987 before his ante: 24 ticks, 0 and 0. 3 rough, both: 24 ticks each, 229 points, 0 and 0. 5 film seed 1987 before his call: 24 ticks, 0 and 0.
- 4 the wrist: longest step 55.3 (film seed 3, tick 28,632), 55.8 (film 1987 ante, 68,316), 56.6 (film 1987 call, 93,684), 56.0 (rough seed 3, 28,632), 55.9 (rough 1987 ante, 68,320) mm; none over 60. Each the same as its probe's.
What I chose in it, for the lead to rule: each body is read against the rail of its own set (film on film, rough on rough; the probes read both rails for both bodies and read 0); row 4 reads 20 ticks of the idle before and 16 ticks after (four steps); every row first says so if the night's ticks have moved off the ticks in its title, and that the 24 ticks were read (a guard, not a bar on the hand); four nights are stepped in one process, a fresh seating each.
NOT DONE by name: a type check with the new file in it (tests/ is in the type check's list; not granted); the row on 0743e0b4 itself, to see it red without the rise.

## (4) the thirteen other tests on de06a74e (186b70d5 with the row over it): eight done, each exit 0, none by its bound
reach-aftertopup 4.37 s, 2 passed; laughover 10.64 s, 9; reachjoins 26.04 s, 2; walk 48.69 s, 5; pacejoin 63.75 s, 3; breathact 72.96 s, 6; actlaugh 70.86 s, 2; laughbuild 142.35 s, 30. Counts as forecast.
NOT DONE yet by name: rowswhole, sipcuts, pacebefore, joinread, headdrawn (about 33 minutes; they start after this paper is pushed).

## The idle's count (the lead's question in B7193 (4))
My paper holds 1 of 450: the film body's pads against the rough rail's drawn face, idle before his ante on seed 1987 (0.0 to 0.1 mm); against the film rail 2 of 450 (0.2 to 0.3 mm). His 2 of 229 is the rough body's pads, his own count, STATED. Mine of today on the rough body: 0 of 229 on the 12 idle ticks I read (68,300 to 68,311), both rails. Which idle ticks his count reads is UNKNOWN to me.

## Standing
186b70d5 and de06a74e stay on scratch: not named, not offered, not laid; nothing called MET; 47016648 stays the named hash. No bar, pin, limit, tick, seed or test of record changed; no clip or body file changed.
