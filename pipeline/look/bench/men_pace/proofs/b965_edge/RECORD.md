# B965: Donnie's wrist through the table on a call after a top up; the rows whole's pin

Made Dec 5, 2026, 12:10 PM to 1:05 PM MT (clock read). Nothing here is approved; these are counts, not pictures.

Code commits on `agent/rough-bodies`: `3d4e0993` (the mend: `src/scenes/men/reach.ts` `overEdge`, and the wider
reading in `tests/men.reach.helpers.ts`), `2d0589f9` (the pin in `tests/men.rowswhole.test.ts`). The tool
`edge.ts` is in this folder and came in with this record's commit; it changes no game code.
`git status --short` printed nothing when each run began, but for the two kinds of run named "before the mend"
below: for those `src/scenes/men/reach.ts` was `339afd62`'s, written over the file for the run and put back after
(`git checkout`), never committed.

Rebuild: `npx tsx pipeline/look/bench/men_pace/proofs/b965_edge/edge.ts <out stem> <rough|film> 2 1987 3`

## What was read on the join (MEASURED)

- `reach_join_before.lines.txt`: `tests/men.reach.test.ts` on scratch `36edd542` (`339afd62` merged with the
  join's pushed tip `ad6669fb`): 2 of 6 fail; seed 1987, Donnie's wrist, ticks 38428 to 38431,
  `donnie.action.call.1` step 3, 6.4 mm under the felt.
- The run is a top up then a call. His stacks carry the top up's action; the reach finds none on the call's own
  move and gave the clip no reach; the call's poses are laid over the pocket's pose (wrist 730 mm out, 108 mm
  under the felt's level) and the wrist came in through the table.
- On `agent/rough-bodies` alone the wrist was under the felt too (8.7 mm, tick 38396 to 38399; and raise.2 on
  seed 3). The test read a wrist only while a stack of his was on its way: on this branch the stacks of that
  run had landed by step 3, on the join's tree they are on the world's path through step 3. The pass STATED
  before was the test not reading those drawings.
- UNKNOWN: which commit of the table's on the join changes the stacks' way from "alone" to the world's path.

## The mend, and the test failing once (MEASURED)

- `reach_failonce.lines.txt`: the wider test with `339afd62`'s reach.ts (before the mend), this branch alone:
  2 of 6 fail, "at other times of a push clip 8 of 19692" drawings (it read 9,880 drawings before it was widened).
- `tests_30_mine.lines.txt`: the men's 30 files on `3d4e0993`, this branch alone: 29 files pass; 1 fails,
  `tests/men.lookstand.test.ts` (three pinned counts read 20 / 29 / 37; the joiner writes those by hand; the
  same three readings as before the mend). Pierces 0 of 19,692.
- `tests_30_join.lines.txt`: the same 30 files on scratch `2604fc90` (`3d4e0993` merged with `ad6669fb`): 29
  files pass; 1 fails, the pin below. men.reach 6 of 6; pierces 0 of 19,632.
- `rowswhole_join.lines.txt`: `tests/men.rowswhole.test.ts` on scratch `bd12101f` (`2d0589f9` merged with
  `ad6669fb`): 3 of 3.

## The six runs "a push after a top up", three nights, list read (MEASURED, `edge.ts`)

night.first seeds 2, 1987, 3; nights end at ticks 70,864 / 120,390 / 101,226 before and after. "The top" is
the felt's level inside the felt's ring and the rail's top over the rail, out to the outer edge at 600 mm.
Files: `<tier>_night_first_2_1987_3.txt` (at `3d4e0993`) and `.before_the_mend.txt`.

| Donnie, his 3 runs, rough (film) | before | at 3d4e0993 |
| --- | --- | --- |
| drawings with the wrist's joint under the top | 20, deepest 56.0 mm (20, 56.0) | 0 (0) |
| drawings with a pad's point under the top | 176, deepest 198.5 mm (176, 200.5) | 156, deepest 56.9 mm (156, 57.1) |
| ticks with a wrist step over 60 mm | 14, longest 105.1 mm | 20, longest 104.5 mm |

Vince's 3 runs are the same before and after (his pocket's wrist is over the rail's top, the mend does not
touch them): wrist under the top 0; a pad under the top 144 drawings, deepest 49.1 mm; 18 ticks over 60 mm,
longest 79.9 mm.

What differs most from the bars, worst first:
1. A pad under the top: 156 drawings of Donnie's and 144 of Vince's in these six runs (bar B926 (2): 0). After
   the way in, the push clips' own poses have the pads 30 to 57 mm under the felt's top where no stack is under
   the hand: with no stack on the move nothing lifts the hand.
2. The wrist's steps on Donnie's way are 88.0 to 104.5 mm on 20 ticks, where they were to 105.1 on 14 (bar 60):
   the way over the edge is longer than the way through the table and has the same steps to its end.
3. Vince's ways: 77.9 to 79.9 mm on 18 ticks, not changed.
All three are B843 (3)'s way (the giver's steps for a top up), not built here.

## The pin (MEASURED by a probe, the same chain as the test, key false, silent lengths)

| seed | last tick, both trees | game alone, both trees | game and talk, 339afd62 | game and talk, 36edd542 |
| --- | --- | --- | --- | --- |
| 2 | 67,059 | ea2edb93d2ecbb64 | 3908ea50de4f0f16 | ef3ac5353cd495b4 |
| 1987 | 113,921 | d1abd424e7e25f96 | 55e2397091923303 | 717e881280732330 |
| 3 | 96,524 | e90043609c05ff53 | 7d9f3c93f6967826 | f94a8bc23542f4bf |

Of `world.talk` the keys `coming` and `memory` chain the same on both trees; `started`, `speaking` and `said` do
not. STATED by the faces' owner (12:32 PM MT): that is all `cb7d7f69` changes; on seed 2 three rows more (1,866
to 1,869). The pin goes with `cb7d7f69`: on this branch alone, which does not hold it, the file fails.
