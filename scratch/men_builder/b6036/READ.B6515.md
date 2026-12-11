# READ.B6515: Donnie's late pushes on seeds 1987 and 7 (D3-TURN), and F6's rows by file, as mailed

The men's builder, Dec 11, 2026, 2:42 PM MT. Every line MEASURED unless it says RECKONED, STATED or UNKNOWN. Emulator's
unit rows in Node. Headset: UNKNOWN by name. Read only: nothing built; no row, pin, mark, bar, tick, seed, clock or
title changed; tests/men.joinread not changed and not run; F6 stays NOT MET on 4c45e1e9 (7 failed, 1 passed of 8);
nothing is called MET. Words and forecast first: WORDS.B6515.md at 979aaf50. Disk 1,859 MB before the start, lowest
sampled 1,859.

## D3-TURN

4c45e1e9, branch scratch/men_builder-b6344-turn, one process, 2:38:01 to 2:41:05 PM MT, 184 s, exit 0, Tests 2 passed
of 2. Copy tests/zz_b6515_d3.test.ts (source b6466/zz_d3.ts) removed at once; git status 0 lines.

| seed | night ends | ticks on another step | on a push's clip | on none | his pushes | late pushes | his top ups |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1987 | 122,309 | 684 | 684 | 0 | 74 | 10 | 1 |
| 7 | 73,166 | 144 | 144 | 0 | 39 | 2 | 0 |

Seed 1987, his pushes by where the highest stack lay: on a pile 72 (late 9, 632 ticks); on neither pile 1 (late 0);
no stack on its move, come into from a top up 1 (late 1, 52 ticks). Seed 7: on a pile 39 (late 2, 144 ticks).
His reach's count (`Reach.lateOf`) and the table's (`lateOnTop`) differ on 0 pushes with a stack.

The late pushes (action, since; clip, first touch's step of steps; late ticks; steps late; stacks; top y; way):

| seed | action since | clip | late ticks | steps late | where | top y | way mm |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1987 | call 38892 (line A12.09) | call.1, 5 of 21 | 52 (38900 to 38951) | 4 | no stack; before it top up since 38868 | none | none |
| 1987 | call 67096 | call.2, 4 of 19 | 64 | 1 | on a pile (2 stacks) | 0.9110 | 274.0 |
| 1987 | ante 68284 | push-a-bet.2, 4 of 21 | 72 | 1 | on a pile | 0.9050 | 270.0 |
| 1987 | ante 95000 | push-a-bet.2 | 72 | 1 | on a pile | 0.9170 | 278.2 |
| 1987 | push a bet 96348 | push-a-bet.2 | 72 | 1 | on a pile | 0.9110 | 274.0 |
| 1987 | call 101076 | call.2 | 64 | 1 | on a pile | 0.9350 | 291.0 |
| 1987 | ante 104424 | push-a-bet.2 | 72 | 1 | on a pile | 0.9170 | 278.2 |
| 1987 | push a bet 106000 | push-a-bet.2 | 72 | 1 | on a pile | 0.9110 | 274.0 |
| 1987 | push a bet 110060 | push-a-bet.2 | 72 | 1 | on a pile | 0.8990 | 266.0 |
| 1987 | ante 119252 | push-a-bet.2 | 72 | 1 | on a pile | 0.9110 | 274.0 |
| 7 | push a bet 50888 | push-a-bet.2 | 72 | 1 | on a pile | 0.9170 | 278.2 |
| 7 | ante 59304 | push-a-bet.2 | 72 | 1 | on a pile | 0.8990 | 266.0 |

By file: these two clips have 5 steps to the first touch, 300 mm at 60 a step, less startM 35: a way over 265 mm is
late (src/scenes/men/latestep.ts lines 72 and 83). So on seed 1987 it is the HEIGHT of his pile that makes the way
long. RECKONED, not read: why the pile stood so high (he pulls in the pot 9 times on 1987, 6 on seed 7); the
felt's height. NOT READ: the tops of the pushes that were not late; the other five nights push by push.

FORECAST AGAINST THE READ: held: 2 of 2; 684 and 144; the nights' ends; 0 ticks on no push's clip; 8 to 13 and 2 or
3 late pushes; more top ups on 1987; the two counts differ on 0. WRONG: "no push on a pile is late" (11 of 12 lay
on a pile); "each late push is on neither pile or from a top up"; "the larger share on neither pile"; the length
(184 s against 285 to 330).

## B6515 (3): F6's rows on 4c45e1e9, by file, no run

tests/men.joinread.test.ts lines 180 to 213; counts from the raw of 11:32 AM MT (WORDS.B6394 names it as 4c45e1e9).
Each night's row asks in this order, stopping at its first red: (i) over 50,000 ticks drawn; (ii) an ask of his
face seen on every tick; (iii) on the ticks of the join's read his body and his sum ask his face for the same ticks;
(iv) the same on every tick; (v) the shoulders' yaw the same between the joins; rows 5 to 8 also (vi) the join's
read on at least one tick.

| row | seed | reads | red on | (iii) | (iv) |
| --- | --- | --- | --- | --- | --- |
| 1 | 3 | RED | (iv) | 0 of 0 | 34,872 |
| 2 | 2 | RED | (iii) | 92 of 92 | 22,516 |
| 3 | 1987 | RED | (iv) | 0 of 0 | 39,732 |
| 4 | 3, 2, 1987 together | PASSES | none | 92 ticks over 0 | |
| 5 | 1 | RED | (iii) | 112 of 112 | 34,140 |
| 6 | 5 | RED | (iii) | 360 of 376 | 33,064 |
| 7 | 7 | RED | (iii) | 124 of 124 | 22,162 |
| 8 | 1988 | RED | (iii) | 412 of 420 | 31,708 |

What stands between F6 and MET: the row's wrap writes down the asks of `faceAt` alone (lines 82 to 91); on 4c45e1e9
his body asks the turn alone through `turnAt` (src/scenes/vince/built/man.ts line 376). With turnAt written down
(R1, a copy) the ticks differ on 0 of 661,323, 8 of 8. Neither way to MET by the letter is built; both are the
lead's to rule.
A copy with his reach: by file no row would turn, the reds being the wrap's. Whether the counts move with the reach
(man.ts 297 to 300 and 692: the reach has the faces read for the step before the action's first): NOT READ.
