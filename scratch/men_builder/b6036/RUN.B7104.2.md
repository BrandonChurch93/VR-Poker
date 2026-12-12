# RUN.B7104.2 — the rise by hand on 47016648: beff21c1 (scratch), the type check and three starts; the tests that read it, by file

Written 11:03:11 AM MT, Dec 12. Root free 1793M. Forecast: FORECAST.B7104.1 at 5358d66e, pushed 10:55 AM before any start.
Build: beff21c1c6895f294c3d42f2dff8f68832440f41 on scratch/men_builder-b7104-hand, parent 47016648; src/scenes/men/reach.ts alone, 38 in and 3 out; committed after the type check. Tree clean before and after each start. MEASURED by me unless marked. Nothing is called MET; not named, not offered, not laid.

## Misses, first
- Start 1 did not read the rise on a way home. On this hash the ante after his top up is drawn whole by the form that is already on 47016648 (pushAfterTopUp): the mark reads share 1.000, late 1 through the clip's last step, never risen. That form lifts the pads by the same padsShort loop, and my line at the end of "if (!on)" stands behind it. Forecast: the risen mark on three steps, 6 in 10.
- My by-file read of 10:45 AM did not say this: on 47016648 a push after a top up never comes to the two lines of apply.
- The ticks: the clip's steps 22, 23, 24 fall on 28,736, 28,740, 28,744 here (late 1), not 28,740 to 28,751. Forecast the same ticks, 6 in 10.
- The type check took 5 s (forecast 6 to 20), the better side.
- Read with no forecast, between starts 1 and 2 with nothing running: pushAfterTopUp and afterTopUp in reach.ts on this hash.

## The starts
| # | start | wall, AM | s (bound) | result | root before / lowest / after MB |
|---|---|---|---|---|---|
| 0 | npx tsc --noEmit | 10:55:24 to 10:55:29 | 5 (120) | exit 0, 0 lines | 1,793 / not read / 1,793 |
| 1 | probe on film, way home, ticks 28,700 to 28,760 | 10:55:50 to 10:56:18 | 26.21 (120) | exit 0, 1 passed, no OVER | 1,793 / 1,779 / 1,793 |
| 2 | probe on film, top up, ticks 28,600 to 28,700 | 10:56:58 to 10:57:26 | 26.15 (120) | exit 0, 1 passed, no OVER | 1,793 / 1,779 / 1,793 |
| 3 | tests/scene.vince.body-wholestep.test.ts | 10:57:39 to 11:01:59 | 256.29 (600) | exit 0, 6 passed, 3 expected fail (9) | 1,793 / 1,779 / 1,793 |
Throwaway copies tests/zz_men_b7104_home.test.ts (8 lines changed) and tests/zz_men_b7104_topup.test.ts (4 lines changed), made from the row as it stands on f7018a58, each removed at once; git status 0 lines after each.

### Start 1, the way home after his ante (seed 3, film)
| tick | clip step | Vince R step mm | wrist over felt mm | mark | pad points over the rail's ring |
|---|---|---|---|---|---|
| 28,728 | 20 | 47.9 | 64.6 | share 1.000, late 1 | 0 of 450 |
| 28,732 | 21 | 57.8 | 66.6 | share 1.000, late 1 | 0 |
| 28,736 | 22 | 48.8 | 69.9 | share 1.000, late 1 | 86 |
| 28,740 | 23 | 33.7 | 69.8 | share 1.000, late 1 | 90 |
| 28,744 | 24 | 12.6 | 70.0 | share 1.000, late 1 | 111 |
| 28,752 (idle) | 0 | 2.2 | 67.8 | none | 111 |
Longest Vince R 57.8 mm on tick 28,732 (clip steps 20 to 21). Vince L 0.3 mm. Ticks with a pad point under the rail's drawn face: rough rail 0 of 61, film rail 0 of 61; under the felt inside the rail 0 of 61. HELD 0 (no hold on this hash).

### Start 2, his top up before that ante (seed 3, film)
| tick | step | Vince R step mm | wrist over felt mm | mark |
|---|---|---|---|---|
| 28,624 | top up 0 | 5.0 | 73.0 | none |
| 28,628 | top up 1 | 54.3 | 91.9 | risen |
| 28,632 | top up 2 | 55.3 | 115.6 | risen |
| 28,636 | top up 3 | 50.9 | 128.2 | risen |
| 28,640 | top up 4 | 47.4 | 130.4 | none |
| 28,644 | top up 5 | 44.5 | 143.3 | none |
| 28,648 | ante 0 | 54.2 | 136.8 | share 0.200, late 1 |
| 28,652 to 28,664 | ante 1 to 3 | 52.1, 53.6, 52.5, 52.5 | 136.7 down to 112.2 | share 0.400 to 1.000 |
Longest Vince R 55.3 mm on tick 28,632 (top up steps 1 to 2). Vince L 5.7 mm. Ticks with a pad point under the rail's drawn face: rough rail 0 of 33, film rail 0 of 33; under the felt inside the rail 0 of 33.

### Start 3, the whole-step file
| night | row 1 | row 2, the reach's share | row 3, the talk's (it.fails) |
|---|---|---|---|
| seed 2 | green, 0 and 0 of 53,619 off-step ticks | green: 249 whole-step, 0 off-step | failed as marked, 3 ticks |
| seed 1987 | green, 0 and 0 of 91,732 | green: 508 whole-step, 0 off-step | failed as marked, 5 ticks |
| seed 3 | green, 0 and 0 of 76,361 | green: 489 whole-step, 0 off-step | failed as marked, 9 ticks |
On f7018a58: 249, 514, 494. The file's header on cf3cf59d: 232, 462, 439. The file was not run on 47016648 itself, so the rise's own share of the counts is NOT READ.

## The tests of record that read what the rise touches, by file on this hash (seconds from my own prints or papers where said)
1. tests/men.wrists60.test.ts: builds both reaches, three nights, every tick, the 60 mm bar. About 400 s (my prints on the scratch line).
2. tests/men.reach.test.ts with tests/men.reach.helpers.ts: 322 s (my print on 6f4e741c).
3. tests/scene.vince.body-wholestep.test.ts: 256 s (run here, green).
4. tests/men.moneyhand.test.ts: builds the reach, names the top up. About 440 to 477 s (my paper).
5. tests/men.reach-aftertopup.test.ts: 5 s; by my C8 it reads drawnOf alone and does not see the rise.
6. tests/men.reachlook.test.ts: 16 s (my paper).
7. tests/men.reachjoins.test.ts, tests/men.pacebefore.test.ts, tests/men.actlaugh.test.ts, tests/men.breathact.test.ts: build the reach; seconds UNKNOWN.
8. tests/men.headdrawn.test.ts: reads reach.ts, headsum and the head's table; seconds UNKNOWN; whether a pinned sum reads the arm NOT READ.
9. By the helper: tests/men.laughbuild.test.ts, tests/men.laughover.test.ts, tests/men.walk.test.ts; seconds UNKNOWN; whether they draw a push's end or a top up NOT READ.
10. tests/men.sipcuts.test.ts (237 s, my paper), tests/men.pacejoin.test.ts, tests/men.joinread.test.ts: take a name from reach.ts; whether they build his reach NOT READ.
11. tests/scene.donnie.body-wholestep.test.ts: Donnie, who has no rise; seconds UNKNOWN.
12. tests/men.rowswhole.test.ts on this hash reads Sal's puppet alone, not the reach.
13. The page makes his reach (src/scenes/vince/built/index.ts), so the browser files read it; they stay UNKNOWN by name.

Prints: /dev/shm/men_builder-b6106/b7104/ tsc.txt, probe.home.film.txt, probe.topup.film.txt, wholestep.hand.txt (not committed).
