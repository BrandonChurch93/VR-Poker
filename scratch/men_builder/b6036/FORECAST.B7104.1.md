# FORECAST.B7104.1 — the rise by hand on 47016648, a new scratch build (B7104 (1)); the type check and three starts (B7104 (2))

Written 10:55:15 AM MT, Dec 12, before any start. Root free 1793M; floor 1,640 MB, stop at 1,600 MB.
Branch scratch/men_builder-b7104-hand, cut from 47016648d340fbd4333409e8fef1294207bc02a2. The change is made in the work tree and not yet committed: src/scenes/men/reach.ts alone, 38 lines in and 3 out (MEASURED, git diff --shortstat): the 36 lines as they stand on f7018a58, and the 2 set at the same two lines of apply (the end of "if (!on)", and "share 0 and not paced"). The commit follows a type check with exit 0. Not named, not offered, not laid.

## Read before this paper, by file, with no forecast of their own
- tests/men.heldpush.test.ts is not on 47016648. The probe's copies are made from the file as it stands on f7018a58 (git show), under tests/, removed at once. What it imports is on 47016648 (handStepsOf, moveOf, namedTouchOf, readTheList, startNight, WRIST_PACE_M).
- tests/scene.vince.body-wholestep.test.ts is on 47016648 and is the same file as on f7018a58.
- Between 47016648 and f7018a58, beside reach.ts: src/scenes/men/holds.measured.json, lips.measured.json and src/scenes/vince/built/head.json differ (the joined line's), and the table's hold of 993a2475 is not on 47016648. So a number here may differ from f7018a58's by more than the rise.

## The starts, one at a time, stop at the first red
| # | start | bound s | cost s | forecast |
|---|---|---|---|---|
| 0 | type check, npx tsc --noEmit | 120 | 6 to 20 | exit 0, no line: 9 in 10 |
| 1 | probe on film, Vince's way home after his ante, seed 3, ticks 28,700 to 28,760 (copy tests/zz_men_b7104_home.test.ts, 8 lines changed) | 120 | 27 (20 to 60) | 1 passed, no OVER line: 7 in 10. The risen mark on three clip steps (push-a-bet.2 steps 22, 23, 25), their steps 49.1, 33.7, 12.6 mm within 1 mm: 6 in 10. The longest step 57.8 mm within 0.5 mm on clip steps 20 to 21: 7 in 10. Pad points under the rail's drawn face 0 of 61 ticks on both rails: 8 in 10. Whether the same ticks hold the clip's last steps here (28,740 to 28,751): UNKNOWN, the hold of 993a2475 is not under it; 6 in 10 the same |
| 2 | probe on film, Vince's top up before that ante, seed 3, ticks 28,600 to 28,700 (copy tests/zz_men_b7104_topup.test.ts, 4 lines changed) | 120 | 26 (20 to 60) | 1 passed, no OVER line: 6 in 10. The top up from tick 28,624: 7 in 10. The risen mark on its steps 1 to 3; steps 1 to 5 within 1.5 mm of my rough print on 6f4e741c (53.7, 56.0, 50.8, 47.4, 44.5), the longest 55 to 57 mm: 6 in 10. Pad points under the rail's drawn face on the top up's ticks 0 on both rails: 8 in 10. The payment cut in after it: no forecast in mm; on 47016648 the stacks are not held, so its way in is another form |
| 3 | tests/scene.vince.body-wholestep.test.ts, the file as it is, read only | 600 | 265 (150 to 420) | 6 passed, 3 expected fail (9): 6 in 10. Row 2 of each night: changes on whole-step ticks more than the header's 232, 462, 439, on 0 off-step ticks |

Root: 0 MB kept; a dip of about 14 MB in a run, to about 1,779 MB.

## Reds by name
- Start 1 or 2: an OVER line. On the way home 2 in 10. On the top up's window 3 in 10: the cut from the top up into the ante without the scratch line's forms is not read by me on this hash; an OVER there would be from under the rise where the top up's last step is not risen, and one start cannot tell.
- Start 3: row 2 of a night, off-step ticks not 0 (1 in 10); a row red from under the rise, the file never run by me on 47016648 (2 in 10); a talk row passing where it is marked to fail (1 in 10).
- A start that ends by its bound alone may go once more at 1.5 times the bound (B6937 (6)); said if so.

## Reads beside a running start, named before it
By git and my own papers only, no second process of the tree: for B7104 (3), git grep over tests/ and src/ for the files that read makeReach, registerReach, reachVince, cameAt's callers; a search of my papers under out/work/men for those files' seconds.
