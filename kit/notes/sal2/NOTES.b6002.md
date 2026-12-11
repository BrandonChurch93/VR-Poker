# NOTES B6002 (Dec 10, 2026; Sal's scene's second builder)

By reading only. Nothing built, named, placed, mended or sent to the joiner; no bar, pin or limit moved; no row reworded.
45814ad0, 675acb13, 8dc9c5cd, 9c34e8e3 stay NOT MET by name; 65ae1d7d and 9c34e8e3 are scratch lays, named to no one.
Labels: MEASURED (I ran it; the command is given), STATED (another's word, or my read of code without a run that isolates it), UNKNOWN.

## (2) The ref, read by me

MEASURED (`git ls-remote origin refs/heads/agent/whole-game-upper`): 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5.
MEASURED (`git diff --stat 3d532969 0743e0b4`; `git merge-base --is-ancestor 3d532969 0743e0b4`, exit 0): one file differs,
src/scenes/table/cards.ts (+9 -2); 3d532969 is its ancestor.

## (3) The lay anew on 0743e0b4

MEASURED (`git merge-tree --write-tree`, no conflict; `git ls-remote` after the push, SAME as meant), pushed 5:54 PM MT:
- 65ae1d7d97f42647d200b986abe008945fcfcf78: the lay, the keys' eight files, on 0743e0b4.
- 9c34e8e3ad54be702164a3ecf3b0b5ccb25c5658: 45814ad0 over it. Branch agent/sal2-keys-place-on-0743-lay.
- Its diff against 0743e0b4 is line for line 3d532969..8dc9c5cd (9 files, +1109 -3; the diff of the two diffs: 0 lines);
  against 8dc9c5cd it differs in cards.ts alone.

Words before the runs: scratch/b6002.sh in commit 268a9d44 (5:55 PM MT; chain started 5:55:30 PM MT);
scratch/b6002.t.sh in commit 95f2d6ae (6:29 PM MT; started 6:29:11 PM MT).

## (a) The film frame and the bars' printed lines

MEASURED (`AGES=29 SEED=7 LOST=72515 node take.mjs <dir> film` on 9c34e8e3, EXIT 0, 5:57 PM MT; `sha256sum`; prints/b6002/pxdiff.print.txt):
the frame's sha256 is e8efdc28882dc98b6a7c2d214eac08d9d3186a3d7fe98ea08032d671af2afe4f, the same as 45814ad0's; the files pair byte
for byte; 0 px differ.

MEASURED (the probe zz.keysaway, `KM_MODE=abs KABSN=0 KM_SEEDS=7,3,11,13,12,14 KM_TIERS=rough,film npx vitest run tests/zz.keysaway.test.ts
--project unit`, 12 of 12 rows passed, EXIT 0, 6:00 PM MT; `cmp` of the 48 printed KA lines, prints/b6002/away.KA.txt, against
prints/b5981/away.lay.KA.txt): the 48 lines are the same byte for byte. Film numbers, nights 7/3/11/13/12/14, as for 45814ad0:

| bar | 45814ad0 | 9c34e8e3 |
|---|---|---|
| (B1) landing | (-35.9, -465.7) on six | the same |
| (B2) (f)/(g), bar 0 and 0 | 0/1, 0/0, 0/0, 0/0, 0/11, 0/0 | the same |
| (M6) hold's step, bar 60 mm | 21.6, 31.2, 56.3, 27.1, 25.9, 53.8 | the same |
| the hold's miss | 33.5, 35.9, 40.4, 33.5, 33.4, 40.4 | the same |
| (h) elbow's step, bar 60 mm | 106.4, 98.1, 413.9, 175.5, 125.4, 446.4 | the same |
| (i) elbow under the felt, bar 0 ticks | 1, 0, 0, 2, 0, 0 | the same |
| forearm under his money | 0 | the same |
| wrist over its limits | 0 | the same |

Nights 11 and 13 stay on the list as found faults (B5840 (5)).

## (b) The ten files on 9c34e8e3, each row's line beside the lay anew 8dc9c5cd's

MEASURED (`npx vitest run <file>`, one at a time, 6:00 to 6:19 PM MT, prints/b6002/r.rows.txt; compare scratch/b6002.rcmp.sh: the count
line, each row's name and state, each assertion line and printed number line; prints/b6002/rcmp.print.txt). Said before the run: a file is
THE SAME when every row has the same state and every assertion line and printed number line is the same.

| file | 9c34e8e3 | 8dc9c5cd | lines read |
|---|---|---|---|
| scene.sal.keys-part | 12 red, 4 green of 16 | the same | 52 |
| scene.sal.body-wholestep | 7 red, 20 green of 27 | the same | 110 |
| world.sal.bodymask | 1 red, 3 green of 4 | the same | 5 |
| scene.sal.idle-sipcut | 4 red, 2 green of 6 | the same | 28 |
| scene.sal.lip-rim | 1 red, 5 green of 6 | the same | 13 |
| scene.sal.rough-lid-dots-and-crease | 2 red, 1 green of 3 | the same | 13 |
| table.keysend (added by my default, K2) | 1 red, 2 green of 3 | the same | 9 |
| scene.sal.b2701-iris-lower-arc.browser | 2 red of 2 | the same | 19 |
| scene.sal.lid-rim.browser | 1 red of 1 | the same | 11 |
| scene.sal.lower-lip-step.browser | 1 red of 1 | the same | 6 |

Sum: 10 files, 69 rows: 32 red, 37 green. No new red. Ports of the browser files: 4558, 4812, 4719; each left one
vite process at its end, killed by the chain (state.txt).

## (c) The 8 rows red only with my work: which commit of mine turns each red

MEASURED (the two files on the lay alone 65ae1d7d, 6:20 to 6:27 PM MT, prints/b6002/c.rows.txt; on the tip alone 0743e0b4, 6:29 to
6:36 PM MT, prints/b6002/t.rows.txt):

| file | 0743e0b4 alone | 65ae1d7d (the lay) | 9c34e8e3 (45814ad0 over it) |
|---|---|---|---|
| world.sal.bodymask | 4 of 4 green | 1 red, 3 green | 1 red, 3 green |
| scene.sal.body-wholestep | 27 of 27 green | 8 red, 19 green | 7 red, 20 green |

So all 8 rows are green on the tip alone and red on the lay alone: each is turned red by THE LAY (8c675a58; today 65ae1d7d), none by
45814ad0. MEASURED (`git diff --stat`): the lay holds src/scenes/sal/built/keys.ts (+234), man.ts (+44 -1), handsteps.ts
(+8) and the table's keysend.ts, index.ts, handsteps.ts, with the two test files; 45814ad0 over it changes two files only,
src/scenes/table/keysend.ts and layout.ts (+10 -2). MEASURED (`git rev-parse <commit>:<file>`): seven of the lay's eight files are byte
for byte the keys trial bb5e3602's; man.ts is that trial's change laid on the joined man.ts.

One line a row (65ae1d7d | 9c34e8e3), all on night.first seed 3 inside "take the keys" since tick 101164:

1. Holds off-step (0.01 mm): red on the lay. Left hold 23 ticks | 22, first 15.21 mm at 101165, largest 54.00 mm at 101177; right hold
   59 ticks on both, largest 30.72 mm at 101173.
2. Right hold's money off-step move over 5 mm (B2905 (A)): red on the lay. 2 ticks, 24.32 mm at 101178, on both.
3. A point deeper than 2 mm in a standing stack's box of his (B1344 (3)): red on the lay. 26 ticks, 2.99 mm in stack.Sal.5 at 101216 |
   4 ticks, 2.99 mm in stack.Sal.3 at 101191 (the part, printed before: prints/b5950/pile.print.txt, vertex 2325 of sal_jacket).
4. Elbow further than hold on a money's off-step tick (B4541): red on the lay. 3 ticks | 1; 38.201 against 24.324 mm at 101178 on both.
5. Elbow's money off-step move over 5 mm (B3224 (2)): red on the lay. 2 ticks, 38.20 mm at 101178, on both.
6. Elbow off-step, not the money's (B2864): red on the lay. 59 ticks, 98.10 mm at 101166, on both.
7. The drawn money's off-step ticks, hold over 5 mm: red on the lay. 2 ticks, 24.32 mm at 101178, on both.
8. Film Lab record (world.sal.bodymask): red on the lay, the same line on both: src/scenes/sal/built/man.ts recorded c8e6dd98..., tree
   9692c17d.... Cause MEASURED by the line itself: the lay's man.ts differs from the sum held in pipeline/look/film-lab-record.json, a file
   that is not mine and stays as it is (B5303).

Cause of 1 to 7 by files: STATED by my read of the code, not isolated by a run. keys.ts gives the right hold a place for every tick of the
action (a closed form of the tick, `keysHoldAt`); man.ts steers his right arm (`keysHandOver`) and his lean (`keysPlanAt`, leanRad) by it on
every tick; so the holds and the elbow move between whole steps, and the row's measure tells apart the money's and the talk's ticks, not
the keys'. Earlier prints: NOTES.b5906.md, NOTES.b5981.md.

A further row, red on the lay alone and green on 9c34e8e3 (45814ad0 turns it green): "no point ... deeper than 2 mm inside the box of a
stack he has won (another man's id), drawn standing in his stacks' place": 19 ticks, the deepest 3.00 mm in stack.Vince.1 at tick 101228.

## Disk (MEASURED, `df -m /`)

1,676 MB before the draw; 1,674 after the draw and the probe; 1,674 before (b), 1,673 after; 1,673 after (c); 1,672 before and after the
read on the tip alone. Floor 1,400 not reached.

## Slips of mine, told

- The 6:29 PM mail's sum line of (b) read "79 rows ... 47 green"; right is 69 rows, 32 red, 37 green (corrected by mail at once).
- Two mails were stamped 6:29 PM and 6:30 PM without a read of the clock; the clock read 6:28 PM after both were sent.

## Standing

Tree on ff16c96a, status 0, no vite, chromium or vitest left after each chain (`ps -eo pid,etimes,args`). UNKNOWN: the ruling on naming
and on the readers' reading (the lead's, owed by B6002 (4)); whose mend the 8 rows are; whether the row's measure is to know the keys' ticks.
