# The reach's way in and the look (B1586 (1) to (4)), and the head down on a man's own line (B1581 (5))

Written 9:44 AM MT, Dec 6, 2026, by the men's builder. Branch `agent/rough-bodies`.
Every number here is MEASURED by the builder unless it says STATED or UNKNOWN. No score is given.
Nothing in `references/approved/` was written, moved or handed to a tool.

## Commits

| commit | what |
| --- | --- |
| `04fda8b8da895e92ecb1b971d009cadb1e9b565a` | the reach: the way's start takes the look's yaw of the step before; the wrist is held on the action's first tick; `tests/men.reachlook.test.ts` |
| `ce5042513d86824ee0431ec7129a155345401556` | headturn pin, Vince seed 1987 |
| `30fd9d5bf9daef6a492661907b5bcd363422a36a` | headturn pin, Vince seed 3 |
| `24b48504f928a3c754ef42ca0d0d7da25782242a` | headturn pin, Donnie seed 3 |
| `30538ea4808f16a1557de94efccb605f68717b14` | the drawing's own `told = poseOf(...)` line kept in both `man.ts`, so a merge with the join's a06ad906 has no conflict in them |

Rebuild: `npx vitest run tests/men.reachlook.test.ts tests/men.reach.test.ts`

## (1) The reach

The cause said at 9:05 AM MT (the way's start read with the look's yaw of the action's first step) is withdrawn
as the cause of the 0.33 mm: with the yaw mended alone `tests/men.reach.test.ts` failed by the same 0.33 mm
(seed 1987, tick 61601, Vince's ante: 72.8 mm against the even step 70.5 mm + 2 mm on rough; 73.0 against
70.6 + 2 on film).

The cause: the table stamps his stacks with the action on the tick AFTER the action begins. On the action's
first tick no stack was on the move, so the arm was the clip's own going-over (Vince's wrist 38.8 mm toward the
clip's first step at mix 0.2), and on the next tick it went from there to the way's first share.

Both are mended in 04fda8b8: the way's start is read with the look's yaw as it stood on the step before the
action's first (`lookTickBefore`), and on the action's first tick the wrist is held where it was.

| unit row `tests/men.reachlook.test.ts` (seed 2, first antes, look from 50 degrees either side) | on e099d8e3's code | after |
| --- | --- | --- |
| the way's start off the wrist of the tick before, at most, Donnie | 9.41 mm | 0.00 mm |
| the same, Vince | 1.28 mm | 0.00 mm |
| Vince's wrist step on the action's first tick | 39.3 mm | 0.00 mm |

Files: `proofs/reachlook.failing_once.e099d8e3.txt`, `proofs/reachlook.after.txt`,
`proofs/way.seed1987.tick61600.after.txt` (the one way of seed 1987, tick by tick, after: steps 0.5, 69.7, 69.6,
69.7, 69.8 mm).

`tests/men.reach.test.ts` is not touched; its bar (the larger of 60 mm and the way's even step + 2 mm) is not
moved. 4 of 4 rows pass on rough and on film (night.first, seeds 2, 1987, 3, LIST READ, read on 04fda8b8).

| three nights, rough | before (e099d8e3) | after (04fda8b8) |
| --- | --- | --- |
| Vince's longest wrist step on a way in | 74.1 mm | 72.4 mm (film 72.5) |
| Vince's steps over 60 mm, of 654 | 31 | 36 |
| the furthest a step is over its way's even step, Vince | 2.33 mm (NOT under the bar's 2 mm) | 0.2 mm |
| Donnie's longest step; steps over 60 mm; furthest over the even step | | 59.7 mm; 0; 0.3 mm |

NOT MET, by name: Vince's steps over 60 mm, 36 of 654 (5 more than before: the wrist's first-tick step, which
was short, is now 0 and the way's four steps are even). They all lie on 9 ways whose even step is itself over
60 mm; see "The ways over 60 mm" below.

## (2) The three headturn pins

Each is its own commit. The commit that moved the number: e099d8e3 (a look on his own row stays on its own row;
a look past 90 degrees is held). The bar each pin stands under: the head's largest turn in one tick under
0.30 degrees. Read on 04fda8b8, SILENT LENGTHS, rough.

| row | old pin | new value | bar | holds |
| --- | --- | --- | --- | --- |
| Vince, seed 1987 | 0.2341 | 0.2415 (tick 87,092, idle) | 0.30 | yes |
| Vince, seed 3 | 0.2411 | 0.2518 (tick 92,852, idle) | 0.30 | yes |
| Donnie, seed 3 | 0.2597 | 0.2359 (tick 56,228, idle, line D3.30) | 0.30 | yes |

Earlier today: `3ed71d67` Donnie seed 1987, 0.2557 to 0.2382. All six readings on 04fda8b8: Vince 0.2548,
0.2415, 0.2518; Donnie 0.2461, 0.2360, 0.2359 (seeds 2, 1987, 3). On a merge with the join's tree the join's own
file has other pins (the lead's B1595 (3)); the six values on that merge go to the joiner for his own commit.

## (3) The lookstand pins

`8bce3b87` set 38 / 58 / 71 against 19 / 30 / 36 with wrong stands 0, READ ON THE SCRATCH MERGE with the join.
On this branch alone the three rows read 44 / 64 / 64 and fail against those pins; wrong stands 0 there too.
No pin is moved here. The reading on the merge with a06ad906 is in the next record.

## (4) tests/men.test.ts

The looks still against moving: before 569 still / 867 moving; after 572 still / 739 moving. The old reading
kept beside it: 739 against 569 times 1.3 (= 739.7).

## The men's files on 04fda8b8, this branch alone

`proofs/mens.files.04fda8b8.txt`: 44 files; 210 passed, 1 skipped, 6 failed:
lookstand 3 (above); headturn 1 (re-pinned after this run by the three commits above; not run again yet);
`tests/men.rowswhole` key-false 1 (chain 3908ea50de4f0f16 against ef3ac5353cd495b4);
`tests/ui.portraits` 1 (the sha of `vince-body.film.glb`).

## B1581 (5): the head down on a man's own line

Tool `proofs/headdown.tool.ts`, output `proofs/headdown.tennights.txt`. Ten nights, night.first, seeds 1 to 10,
LIST READ, rough clock; the tree is merge 22 (bf79c0dd) with this branch's e099d8e3 looks. The head's pitch is
the look's own head pitch (`lookAtTick`, at the seat at rest), not a drawn frame. A word's letters are spread
evenly over the word's frames. Not acting: his action is idle, or the tick is at or past `actionUntil`.

| | Vince | Donnie |
| --- | --- | --- |
| sayings of his own rows | 859 | 1,357 |
| letters | 7,270 | 16,657 |
| letters said while not acting | 5,025 | 11,981 |
| of those, with the head more than 12 degrees down | 727 (14.47%) | 831 (6.94%) |
| by night, seeds 1 to 10 | 93, 39, 45, 106, 73, 61, 57, 80, 93, 80 | 88, 74, 90, 91, 95, 71, 67, 78, 94, 83 |
| the look is then on | Sal 306, You 280, Donnie 141 | You 346, Sal 274, Vince 211 |
| the row is said to | the table 283, Sal 174, you 137, Donnie 133 | the table 487, Vince 123, Sal 111, you 110 |
| the look began inside the row / before it | 719 / 8 | 826 / 5 |
| ticks since that look began: 0 to 12 / 13 to 24 / more | 527 / 200 / 0 | 536 / 295 / 0 |
| the look before it was on | pot 232, cards 212, discards 103, glass 61, table 48, deck 44, You 15, Donnie 12 | cards 299, pot 273, discards 64, glass 44, table 40, deck 40, You 39, Sal 17, Vince 15 |
| most letters, by row | A5.09 115, A6.73 72, A6.38 54 | A9.24 53, A9.05 52, A6.43 49 |
| furthest down on such a letter | 28.00 degrees | 28.00 degrees |
| rows with no letters counted | D2.r01, D2.r04 | D1.r02, F1.31 to F1.35 |

What sets their look then: `src/scenes/sal/puppet/system.ts` lines 662 to 676: with a line on and the man not
acting under an action with a look of its own, `saidToOf` (`src/scenes/men/saidto.ts` line 103; for a row said
to the table `tableLookOf`, line 119) gives the listener, and line 674,
`if (s.lookAt !== one) look(s, one, T, s.lineUntil - T, world, ctx, k)`, begins the look; `look()` (lines 233 to
262) writes the from-points from where the eyes, head and shoulders are drawn on that tick.

Every one of the 727 and the 831 letters lies within 24 ticks of that look's beginning: the look is already on
the listener and the head is still rising from where it was (the pot, his cards, the discards). STATED, from the
comment at lines 246 to 247 of that file and `src/faces/live.ts` line 378 (not the builder's file): the faces'
head arrives in `headSeconds` after `headDelaySeconds`. No letter stands with the head more than 12 degrees down
later than 24 ticks into its look.

No change is made on this; the lead rules.

## The ways over 60 mm (the lead's B1614 (2), first reading)

Tool `proofs/soon.tool.ts`, output `proofs/ways.over60.rough.txt`: night.first, seeds 2, 1987, 3, LIST READ,
rough, read on 30538ea4 (this branch alone).

Vince's 36 steps over 60 mm lie on 9 ways (seed 2: 1; seed 1987: 1; seed 3: 7), 4 steps each. On each of the 9:
the top stack stands 123 to 200 mm over the felt (his tall piles), the drawn way is 241.8 to 289.5 mm, and it is
gone on the clip's own 4 steps to its touch (the touch is on the clip's step 3), so the even step is 60.5 to
72.4 mm: the way's length over its ticks.

What gives such a way more steps is rule (a) of `src/scenes/men/reach.ts` (`lateOn`): the touch comes later by
`ceil((way + 35 mm) / 60 mm)` less the clip's own steps, and the way is counted to the place of the highest
stack of the move, which the table stamps on the stack (`mvTx, mvTy, mvTz`, written by
`src/scenes/table/handsteps.ts`). On this branch alone that stamp is not written (the table's file here is an
older copy; the table's files are never committed on this branch, B989 (3)), `lateOf` is given no top and
answers late 0 on all 9. With the stamp, the test's own unit row reads: a stack 200 mm up, way 290.9 mm, late 2
(6 steps where the clip has 4; 290.9 / 6 = 48.5 mm a step).

The trial is therefore the merge with the join's tree, where the table's stamp is written: the same three nights
read there are in the next record. UNKNOWN until that run: the count of steps over 60 mm on the merge.
