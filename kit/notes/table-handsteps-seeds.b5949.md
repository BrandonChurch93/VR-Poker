# The four moves over 60 mm on seeds 10, 11 and 15 (B5949 (2)): paper before the build

Written Dec 10, 2026, before any line of the mend. Base: the joined tip
3d532969e4cbbdee711ac2e2ff9962a75e84be64. The red row is
`tests/table.handsteps.moreseeds.test.ts`, commit 1269eca0b572226f1bcb45990079d0ae222739be.
Headset: UNKNOWN.

## The cause, by print (MEASURED on 3d532969 with the made-up giver of the row)

| seed | card | move | first | written | touch | step over 60 mm | way left at "written" |
|---|---|---|---|---|---|---|---|
| 10 | card.21 | Donnie discard, 1 of 3 | 5873 | 5876 | 5881 | 62.2 mm, ticks 5877 to 5881 | 310.8 mm |
| 11 | card.19 | Donnie discard, 1 of 3 | 6505 | 6508 | 6513 | 62.2 mm, ticks 6509 to 6513 | 310.8 mm |
| 15 | card.33 | Sal gather, 18 of 27 | 8690 | 8692 | 8702 | 64.1 mm, ticks 8693 to 8702 | 641.2 mm |
| 15 | card.1 | Sal gather, 2 of 27 | 8690 | 8692 | 8702 | 61.4 mm, ticks 8693 to 8702 | 614 mm (10 x 61.4) |

All four are cards that leave a man's fan onto a path (a discard; Sal's gather of cards still in
Donnie's fan). Such a card carries a way from the hand down to where it lies (`wayLeftOf`, cards.ts).
It is drawn in two stretches (`drawnOnMove`, src/scenes/table/onmove.ts lines 141 to 148):

1. From the move's first tick until the man's action is written (`stampMen` waits 0 to 3 ticks for his
   puppet step; a gather waits for him to begin it) the card comes down at the world's own pace:
   19.4 mm a tick on seeds 10 and 11, 24.7 mm a tick on seed 15. The touch is not known in these ticks.
2. From the tick the action is written, what is left of the way goes evenly to nothing at the giver's
   touch. Every step of that stretch is (way left) / (ticks from written to touch).

So the step over 60 mm is every step of the second stretch, and the "5 and 10 ticks left" are its
divisor: 310.8 mm / 5 ticks = 62.2 mm; 641.2 mm / 10 ticks = 64.1 mm; 614 mm / 10 = 61.4 mm. The
ticks spent waiting gave up only 19 to 25 mm each, so too much way was left for the ticks that
remained. In seeds 2, 5 and 9 the same form stays under: seed 2's card.8 is written 3 after first with
5 ticks left and 296.5 mm of way, 59.3 mm a step.

## The mend, in words

While a card with a way from a hand waits for its man's action at a seat with a giver, it gives up
50 mm of its way a tick (`STEPS.goFirstStepM`, the step the code already names as under the 60 mm),
and never less than the world's own share. From the tick the action is written:

- with a hand's steps: what is left then goes evenly to nothing at the touch, as now;
- going alone (no steps): the world's share rides on, made smaller by what the wait already gave up
  (one ratio, fixed at the written tick), so the card does not step back up.

A move whose action is written on its first tick has no wait: it is drawn as now, to the last bit.
One file changes: src/scenes/table/onmove.ts. No line outside src/scenes/table; no test line changed;
no new WeakMap; tests/table.handsteps.test.ts untouched; the 60 mm and the 30 mm stand.

Why 50 mm and not more: seed 9's longest step reads 50.0 mm today, and bar 3 below says no higher.

## By sums, before the build (not yet MEASURED)

- seed 10 card.21 and seed 11 card.19: way at first 310.8 + 3 x 19.4 = 369.0 mm; 3 ticks at 50 mm
  leave 219.0 mm; / 5 ticks = 43.8 mm a step.
- seed 15 card.33: 641.2 + 2 x 24.7 = 690.6 mm; less 100 = 590.6; / 10 = 59.1 mm a step.
- seed 15 card.1: 614 x 28 / 26 = 661 mm; less 100 = 561; / 10 = 56.1 mm a step.
- seed 2 card.8: 296.5 + 3 x about 19 = about 354 mm; less 150; / 5 = about 41 mm (59.3 today).

## The bars

1. 0 moves over 60 mm on seeds 1 to 16 by the 16-seed probe (`zz_late`), run on every build.
2. The row of B5949 (1), tests/table.handsteps.moreseeds.test.ts, passes, 3 of 3, unchanged.
3. Seeds 2, 5 and 9 in tests/table.handsteps.test.ts read no higher than today: longest step
   59.3 mm, 56.7 mm and 50.0 mm; left early 0; over 30 mm at the touch 0.
4. The table's group otherwise as it reads on the tip: 85 files, 1,047 rows; the tip's own red rows
   are tests/table.fansteps and tests/table.loosesteps (seed 2), by name, and no other.
5. tsc exit 0; `new WeakMap` in src/scenes/table stays 4.

Any bar NOT MET is reported as numbers only; no bar is moved.

## Not proven by this mend

- A card whose way is longer than 60 mm x (ticks from first to touch) cannot be drawn in steps of
  60 mm or less and still be within 30 mm of the hold at the touch, whatever the wait gives up; the
  touch is the giver's. Seed 15 card.33 is 0.9 mm under by sums.
- The four moves with the men's own givers; seeds past 16; seed 10's three "pull in the pot" moves
  with the men's own givers (cause UNKNOWN); the headset.

## After the builds (MEASURED, Dec 10, 2026; Headset: UNKNOWN)

First build 3a8ff0096d1faa45b52fa7716cdcccc97aa5358a (the 50 mm taken of the world's way): the row 3 of 3;
the 16 seeds 0 over 60 mm; the group 86 files, 1,050 rows, 3 red: tests/table.fansteps (2 steps, as the
tip), tests/table.hyp (one Math.hypot in onmove.ts) and tests/table.loosesteps, 78 steps over 60 mm on
seed 2 where the tip has 2: 25 Sal "idle" sent as fold, 25 Sal "fold", 16 Sal "dealer draws" sent as
discard, 10 Sal "idle" sent as discard, 2 Sal "deal the draw". Bar 4 NOT MET on that build. The cause: the
drawer draws such a card from the built man's hand, a longer way than the world's, so 50 mm of the
world's way is more than 60 mm as drawn.

Second build a5830b379abbbb7cc5aceb80e9f0805f5608005f (the 50 mm is of the way as drawn; the drawer says
how long that is, `saysDrawnWayFar`; two files, onmove.ts and draw.ts), read from its clean commit:

| bar | reads |
|---|---|
| 1 | 16 seeds: 0 moves over 60 mm; over 55 mm only seed 15, 59.1 mm (card.33) and 56.1 mm (card.1), as the sums said |
| 2 | the row 3 of 3: longest step seed 10 50.0 mm, seed 11 50.0 mm, seed 15 59.1 mm |
| 3 | seed 2 50.0 mm (59.3 before), seed 5 50.0 mm (56.7), seed 9 48.1 mm (50.0); left early 0; over 30 mm at the touch 0 |
| 4 | group 86 files, 1,050 rows: 1,047 pass, 1 expected fail, 2 red: tests/table.fansteps and tests/table.loosesteps, each 2 steps, the largest 60.5 mm at tick 31,056, card.39, Sal "deal the draw" |
| 5 | tsc exit 0; `new WeakMap` 4 |

A trial between the two (not committed): the drawn way's length handed to `drawnOnMove` by the drawer
alone. tests/table.fansteps then read the drawn hand's offset changing 36.4 mm in a tick (card.43, tick
14,412): that row asks `drawnOnMove` with no drawer's word and must get the drawer's answer.

Not read: the group on 3d532969 by me (its two red rows are STATED by the joiner); the four moves with
the men's own givers; seeds past 16; browser files; the headset.

## A fault found on the second build, and the third build's paper (before its build)

MEASURED on a5830b37, the whole night with the men's own givers as drawn (the group reads seed 2 only):
seed 10 has 6 steps over 60 mm by the table where bfa3d3fa has 3; the 3 new are cards of Sal's, "dealer
draws", sent as discard, the largest 65.2 mm at tick 44,720 (card.15). Seed 11: 10 and 10. Seed 15: 0 and
0, the largest 59.7 mm where bfa3d3fa has 57.7 mm. The second build is not to be taken.

The cause, by print (card.15, seed 10): first tick 44,717; the wait's ticks 44,718 and 44,719 step
50.0 mm as drawn; on tick 44,720 Sal's action changes from "idle" to "dealer draws", and the place the
drawer gives for his hand as it was on tick 44,717 moves 16.7 mm (the drawn hand's offset (257.0, -99.6,
-16.5) mm before, (242.0, -99.4, -9.3) mm after); the drawn way reads 413 mm before and 398 mm after, so
the wait is reckoned anew (5.5 mm more). 50 + 5.5 + about 10 = 65.2 mm. The same move on the tip
3d532969 (MEASURED): 23.0, 23.0, then 36.0 mm on tick 44,720, then 22.1 mm; the offset moves the same
16.8 mm there. So the hand's move at the change of action is the tip's own (tests/table.fansteps reads it
on seed 2 only, under 0.5 mm; its cause is not in words yet and is not mended here), and a wait of 50 mm
as drawn leaves it 10 mm where it takes 15. The touch on that night is 20 ticks after the action is
written: the fast wait was not needed there.

The third build, in words: in the wait the card gives up, a tick, no more than 50 mm of the world's way
(as the first build) and no more than 40 mm of the way as it is drawn (twice the world's own 20 mm; 20 mm
are left for the hand's move at the change of action). With no drawer the first holds alone, so the
made-up giver's reads are those of the second build.

By sums, before the build: the 16 seeds and the row as the second build (59.1 and 56.1 mm on seed 15,
50.0 mm on seeds 10 and 11). Card.15 on seed 10's whole night: 40.0 mm on ticks 44,718 and 44,719, about
54 mm on tick 44,720.

The bars: 1 to 5 as above, and
6. The whole night with the men's own givers as drawn, seeds 10, 11 and 15: no more steps over 60 mm by
   the table than bfa3d3fa reads (3, 10 and 0) and the largest no higher (61.1, 64.6 and 57.7 mm).

## After the third build (f381d2d775362bdcc703331f2c06e7a63b6068f8), MEASURED from that commit, 0 changes

Headset: UNKNOWN against every time here.

1. The 16 seeds, made-up giver: 0 moves over 60 mm on seeds 1 to 16; over 55 mm 2, both on seed 15
   (59.1 mm, card.33, tick 8,699; 56.1 mm, card.1, tick 8,701), as the sums. MET.
2. The row of B5949 (1), tests/table.handsteps.moreseeds: 3 of 3 (longest 50.0, 50.0 and 59.1 mm). MET.
3. tests/table.handsteps, seeds 2, 5 and 9: longest 50.0, 50.0 and 48.1 mm (the tip: 59.3, 56.7 and
   50.0 mm); left early 0; over 30 mm at the touch 0. MET.
4. The table's group: 86 files, 1,050 rows: 1,047 pass, 1 expected fail, 2 red, the two that are red on
   the tip (tests/table.fansteps, 2 steps; tests/table.loosesteps, 2 steps, the largest 60.5 mm at tick
   31,056, card.39, Sal "deal the draw"). 720 s. MET.
5. tsc 0; `new WeakMap` in src/scenes/table 4. MET.
6. The whole night with the men's own givers as drawn: seed 10: 3 over 60 mm by the table (Donnie "pull in
   the pot", as bfa3d3fa), the largest 61.1 mm; seed 11: 10, the largest 64.6 mm; seed 15: 0, the largest
   57.7 mm. bfa3d3fa: 3, 10, 0 and 61.1, 64.6, 57.7 mm. MET.

The print of card.15 on seed 10 (read on the tree before its commit, the same lines): 40.0 mm on ticks
44,718 and 44,719, 55.3 mm on tick 44,720 (Sal's action changes), then 13.9 mm a tick to the touch at
44,740. The sums said about 54 mm.

Not read: the group on 3d532969 by me; seeds past 16; the whole night on other seeds than 10, 11 and 15
(the group reads seed 2); browser files; the headset. Not in words: why the drawer's place for a man's
hand as it was when the card left it moves at a change of his action (16.8 mm on the tip, seed 10,
card.15, tick 44,720). It is the tip's own and is not mended here.

The logs: branch stills/table_builder_twenty, commit 8e51dc79e249bd3aa5a88365e949048dc6c7bf24, folder
stills/table_builder_twenty/b5949/: group.f381d2d7.log, late.build3.log, late.build3.print.txt,
loose.f381d2d7.s10.log, .s11.log, .s15.log, loosep.f381d2d7-tree.s10.log, loosep.a5830b37.s10.log,
loosep.3d532969.s10.log, loose.a5830b37.s10.log, .s11.log, .s15.log, tools/zz_loosep.test.ts.

## The third build with the lay of B5949 (3), read together (scratch, named to no one)

fef89216db664c8cb86cd2321c90ab8a8af27606 on agent/blender-table-trial-handsalfan: f381d2d7 and b263872d
merged, no clash (onmove.ts on one side, cards.ts on the other). MEASURED from that commit, 0 changes;
Headset: UNKNOWN.

- tsc 0; `new WeakMap` in src/scenes/table 4.
- The table's group: 86 files, 1,050 rows: 1,049 pass, 1 expected fail, 0 red. 728 s.
- The 16 seeds, made-up giver: the 18 lines of the print are those of f381d2d7, line for line (0 over
  60 mm; 59.1 and 56.1 mm on seed 15).
- The whole night with the men's own givers as drawn: seed 10: 3 over 60 mm (Donnie "pull in the pot",
  61.1 mm, tick 99,360, card.22); seed 11: 0, the largest 57.7 mm; seed 15: 0, the largest 57.7 mm.

What is left over 60 mm on these three seeds is the one form of kit/notes/table-fandown-handstep.b5949.md.
The logs: stills/table_builder_twenty, commit a2318af255f9195a6b48181298301b325d24f158, folder
stills/table_builder_twenty/b5949/: group.fef89216.log, late.fef89216.log, late.fef89216.print.txt,
loose.fef89216.s10.log, .s11.log, .s15.log.

## Seeds 17 to 24, and the group with the new row in it (Dec 10, 6:08 PM to 6:23 PM MT, reading only)

MEASURED, one run at a time, each from a clean checkout. Headset: UNKNOWN.

The wider probe (tools/zz_late.test.ts, the handsteps row's own read with its made-up giver), seeds 17
to 24:

| tree | moves over 55 mm | moves over 60 mm | the longest step |
|---|---|---|---|
| the tip 3d532969e4cbbdee711ac2e2ff9962a75e84be64 | 5 (seed 19: 2, seed 21: 2, seed 23: 1) | 1 | 62.2 mm, seed 21, tick 7,221, card.4, Donnie "discard card" nth 0 of 3; first 7,217, written 7,220, touch 7,225, 5 ticks from written to touch |
| d69238e83945e47caa661139e9ef726ffb51356e (src of fef89216, the third build with b263872d) | 0 | 0 | under 55 mm on all 8 seeds |

So the tip has a fifth move over 60 mm in the same form (5 ticks left) on a seed past 16; the third
build reads 0 over 60 mm on seeds 1 to 24. Seeds past 24: not read.

The table's group on d69238e8 (the first read with tests/table.fandown.test.ts in it): 87 files,
1,051 rows: 1,049 pass, 1 expected fail, 1 red, 720.7 s, read with nothing beside it. The red row is
tests/table.fandown (5 cards, Donnie "pull in the pot", seed 16). The other 86 files and 1,050 rows
read as on fef89216 (1,049 pass, 1 expected fail, 0 red).

The prints: branch stills/table_builder_twenty, commit d6912e3d145d9d9de7db773ba023726f66c9a1fc, folder
stills/table_builder_twenty/b5949/: group.d69238e8.log, late.d69238e8.s17-24.log,
late.3d532969.s17-24.log.
