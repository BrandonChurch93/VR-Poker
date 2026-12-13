# RUN.B7272.2 — the men's builder, on the lead's B7272 (2): A1 read green, A2 stopped on a count not forecast

Clock read 5:56:59 PM MT, Dec 12, 2026 (taken from the clock by the script that wrote this line). Root 1792 MB free, memory's available column 7027 MB (MEASURED by the same script). Checkout scratch/men_builder-b7162-top at de06a74e, git status 0 lines. No process of the tree is on. Forecast: FORECAST.B7272.1 (1b47941f), pushed 5:50 PM, before the first start at 5:50:27 PM.

## Misses first
1. A2: Vince's two counts read 79 of 549 and 78 of 550. My forecast named 24, 24 or 27, 27 and said a count outside those stops me. STOPPED; mailed at 5:56 PM.
2. A1: the reach's share on seed 2 changes on 237 whole-step ticks; my forecast's range was 240 to 530. Over the header's 232, the row green, 0 off-step. I took it as a miss of my range, no red, and went on; mailed at 5:55 PM for the lead to rule.
3. The lead's B7272 (2) asks the counts "your paper holds for 0743e0b4's line": my paper holds none for that line (said in the forecast before the start).

## A1. tests/scene.vince.body-wholestep.test.ts on de06a74e, ONE start, bound 600 s (MEASURED)
5:50:27 to 5:54:57 PM, 270.01 s, exit 0; 6 passed, 3 expected fail (9). Root before / lowest / after 1,792 / 1,779 / 1,792 MB; memory 7,028 / 6,499 / 7,031 MB.
| night | row 1, off-step ticks over 0.01 mm and not told apart | row 2, the reach's share | row 3, the talk's (marked to fail) |
|---|---|---|---|
| seed 2 | green, 0 and 0 of 53,619 | green: 237 whole-step, 0 off-step | failed as marked, 3 ticks |
| seed 1987 | green, 0 and 0 of 91,732 | green: 466 whole-step, 0 off-step | failed as marked, 5 ticks |
| seed 3 | green, 0 and 0 of 76,361 | green: 441 whole-step, 0 off-step | failed as marked, 9 ticks |
On beff21c1 (my RUN.B7104.2): 249, 508, 489. The file's header: 232, 462, 439.

## A2. tests/men.pacestep.test.ts on de06a74e, ONE start, bound 60 s (MEASURED)
5:55:29 to 5:55:42 PM, 13.28 s, exit 1; 2 failed, 12 passed, 7 expected fail (21). Root 1,792 / 1,778 / 1,792 MB; memory 7,034 / 6,519 / 7,015 MB.
- tests/men.pacestep.test.ts:289, "Vince, cutting sip.1: the read is made, and its count is the one the row below says (64 of 549 drawn steps of the count)": expected '79 of 549' to be '64 of 549'.
- tests/men.pacestep.test.ts:289, "Vince, cutting sip.2: … (63 of 550 drawn steps of the count)": expected '78 of 550' to be '63 of 550'.
| row | de06a74e | title | feff06f0, 4c45e1e9 | fc51f11b | c6abe358, f0ce806f |
|---|---|---|---|---|---|
| Vince, cutting sip.1 | 79 of 549, RED | 64 of 549 | 24 | 27 | 27 |
| Vince, cutting sip.2 | 78 of 550, RED | 63 of 550 | 24 | 27 | 27 |
| Donnie, cutting sip.1 | 68 of 606, green | 68 of 606 | 40 | 40 | 68 |
| Donnie, cutting sip.2 | 65 of 609, green | 65 of 609 | 41 | 41 | 65 |
| Donnie, cutting sip.3 | 68 of 606, green | 68 of 606 | 40 | 40 | 68 |
Green beside them: Vince from his rest 9 of 122; Donnie from his rest 17 of 151. The print's worst step for Vince: push-a-bet.1 cut after step 8, drawn step 10 (its step 2), the turn -4.98 to -4.58 degrees, 0.398.
By git merge-base --is-ancestor (the read named in the forecast): feff06f0, 4c45e1e9, fc51f11b, c6abe358, f0ce806f each NOT under de06a74e; 47016648, 0743e0b4, 186b70d5 under it.
UNKNOWN: whether 79 and 78 come from the rise or from 0743e0b4's own line. No read of this file by me on 0743e0b4, 47016648 or 186b70d5.
Asked, not taken: the same file over 0743e0b4 itself, one start, bound 60 s.

## NOT DONE, by name
B7272 (3), the list of names under tests/; A3 to A8.

## Standing
Nothing called MET; the five counts stay red by name. de06a74e and 186b70d5 stay scratch: not named, not offered, not laid; 47016648 stays the named hash. No bar, pin, limit, tick, seed or test of record changed; no title re-worded, no count pinned again; no clip or body file changed; no rebase. Headset: UNKNOWN.
