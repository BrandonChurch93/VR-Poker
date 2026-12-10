# Seed 10's three steps over 60 mm in "pull in the pot": the cause, by print (no mend)

Dec 10, 2026. Read on the joined tip 3d532969e4cbbdee711ac2e2ff9962a75e84be64, clean, the whole night of
seed 10 with the men's own givers, as drawn. Headset: UNKNOWN. Nothing is mended here; the lead rules.

## What is seen (MEASURED, card.22, a card of Donnie's fan, slot 4, held by no hand in the world)

Donnie does "pull in the pot" from tick 99,340 to 99,440. His left hold goes 46 mm on every fourth tick
and 0.0 mm on the three between (46.2, 46.0, 45.8, 45.7 and 45.8 mm on ticks 99,356, 99,360, 99,364,
99,368 and 99,372). The card is drawn in his built hand, 66.5 mm from that hold.

| tick | the card's step | his left hold's step | what the card does |
| --- | --- | --- | --- |
| 99,356 | 45.3 mm | 46.2 mm | in the hand, goes with it |
| 99,360 | 61.1 mm | 46.0 mm | he lays his fan down in what he plays: the way to the row begins |
| 99,361 to 99,363 | 24.3 mm each | 0.0 mm | on its way |
| 99,364 | 44.0 mm | 45.8 mm | on its way |
| 99,365 to 99,367 | 22.7 mm each | 0.0 mm | on its way |
| 99,368 | 28.8 mm | 45.7 mm | on its way |
| 99,369 to 99,371 | 21.7 mm each | 0.0 mm | on its way |
| 99,372 | 0.0 mm | 45.8 mm | in the row |

## The cause

`carryFan` (src/scenes/table/draw.ts, line 1833) places a card going down on the line from its row to
his hand of THIS tick, at the share of the way that is left. `fanWayShare` (src/scenes/table/cards.ts,
line 914) is (ticks + 1) / 12: on the very tick he lays the fan down one twelfth of the way is gone.
He lays it down on a tick his body steps (what he plays changes only then). So on that one tick the card
takes a twelfth of its own way (24.3 mm) and eleven twelfths of the hand's step (46.0 mm): 61.1 mm.

A second reckoning: 11/12 of 46.0 mm is 42.2 mm; with 24.3 mm that is between 48.7 mm (at right angles)
and 66.5 mm (in one line); 61.1 mm lies between. On tick 99,364 the share left is 7/12 (26.7 mm of the
hand's 45.8 mm) and the card goes 44.0 mm; on tick 99,368 3/12 and 28.8 mm; on tick 99,372 none and
0.0 mm. The print agrees with the rule on every row.

Two things meet: the hand's step of 46 mm in one tick out of four (the men's clip as the drawer plays it;
not the table's), and the table's way beginning on that same tick.

Not read: which two other cards make the three steps; other seeds and other men; a night where the
hand's step on that tick is larger than 46 mm.

## Ways to mend it, in words only (none built)

1. The table's way down begins one tick later: on the tick he lays the fan down the card goes with the
   hand (46.0 mm here), and its own way begins on the next tick. By sums: 46.0 mm, then 24.3 mm, and on
   the next step of the hand 8/12 of 45.8 mm with 24.3 mm, 54.8 mm at the most. One line of cards.ts, and
   every card's way down is one tick later.
2. The card going down takes its place, as it already takes its turn (B1084 (1)), from the hand as it
   stood on the tick it was laid. Then no later step of the hand is in it. The first tick is as it is
   today unless 1 is taken too.
3. The hand goes its 46 mm over the four ticks and not in one. Not the table's files.

The prints: branch stills/table_builder_twenty, commit 1f550fe4a65dc1da2a1b2d1f48e31857c813802a, folder
stills/table_builder_twenty/b5949/: looseh.3d532969.s10.card22.log, loosep.3d532969.s10.card22.log,
tools/zz_loosep2.test.ts.

## How wide it is: the whole night of every seed from 1 to 16 (MEASURED)

On scratch fef89216db664c8cb86cd2321c90ab8a8af27606 (the third build of B5949 (2) with b263872d), clean,
the men's own givers, every thing as drawn, one night at a time. Seed 2 is the group's own row
(tests/table.loosesteps). Headset: UNKNOWN.

| seed | steps over 60 mm by the table | the largest step of the night |
| --- | --- | --- |
| 1 | 0 | 58.6 mm, stack.Vince.11, Vince "ante" |
| 2 | 0 | 58.6 mm, stack.Vince.5 |
| 3 | 0 | 59.7 mm, card.49, Sal "lean back" |
| 4 | 2, both on tick 111,364: card.11 60.8 mm, card.47 60.3 mm | 60.8 mm |
| 5 | 0 | 58.6 mm, stack.Sal.12, Vince "ante" |
| 6 | 3, all on tick 85,744: card.0 61.0, card.20 60.6, card.32 60.2 mm | 61.0 mm |
| 7 | 0 | 58.6 mm, stack.Vince.11, Vince "ante" |
| 8 | 0 | 58.6 mm, stack.Sal.14, Vince "ante" |
| 9 | 0 | 58.6 mm, stack.Vince.8, Vince "ante" |
| 10 | 3, on tick 99,360 (card.22 61.1 mm) | 61.1 mm |
| 11 | 0 | 57.7 mm, stack.Vince.7, Vince "call" |
| 12 | 0 | 58.6 mm, stack.Vince.13, Vince "ante" |
| 13 | 0 | 57.7 mm, stack.Vince.11, Vince "call" |
| 14 | 0 | 56.1 mm, stack.You.4, Vince "raise" |
| 15 | 0 | 57.7 mm, stack.Vince.13, Vince "ante" |
| 16 | 7: 5 on tick 14,772 (61.0, 60.6, 60.4, 60.2, 60.0 mm), 2 on tick 59,440 (60.8, 60.3 mm) | 61.0 mm |

15 steps over 60 mm on 4 of the 16 seeds, on 5 ticks, the largest 61.1 mm; on every one of the 5 ticks
Donnie is doing "pull in the pot". 14 of the 15 are named to him by the probe; card.47 on seed 4 is named
by its old stamp (Sal, "sent as deal", first tick 110,535) and steps on the same tick as card.11; whose
fan it is in was not printed. No step over 60 mm of any other form on the 16 seeds.

Not read: seeds past 16; the print of card.22's kind on the other four ticks (their cause is taken from
the one print above, by the same action and the same size); browser files; the headset.

The logs: stills/table_builder_twenty, commit 86487ed925a55e59f99b6b814b99b53dfdbd3a44, folder
stills/table_builder_twenty/b5949/: loose.fef89216.s1.log to .s16.log (no .s2), tools/zz_loose.test.ts,
tools/loose.sh.

## The bars for a mend, on paper before any build (no build before the lead rules which way)

1. A row in a file of its own, tests/table.fandown.test.ts, not skipped and not marked: the night of
   seed 16 with the men's own givers, played to tick 14,800, every thing as drawn: 0 steps over 60 mm by
   the table. It is pushed before the build and shown red on the tree the build lies over (today: 5 steps
   on tick 14,772, the largest 61.0 mm).
2. The whole night of seeds 4, 6, 10 and 16 by the probe: 0 steps over 60 mm by the table (today 2, 3, 3
   and 7).
3. The whole night of the other twelve seeds from 1 to 16: 0 steps over 60 mm, and the largest step of
   each night no higher than today (the table above; the highest 59.7 mm on seed 3).
4. The 16 seeds with the made-up giver: 0 moves over 60 mm; the print no higher on any line.
5. The table's group otherwise as it reads on the tree the build lies over; tsc 0; `new WeakMap` in
   src/scenes/table 4.
6. No test line is changed, no limit is lengthened, the 60 mm stays. If a row that reads the 12 ticks of
   the way goes red by the build: numbers only, and no further build.

By sums for the first way (the way down begins one tick later): on the laying tick the card goes with
the hand, 46.0 mm; then 24.3 mm a tick; on the hand's next step 8/12 of 45.8 mm with 24.3 mm, 54.8 mm at
the most; then 4/12 of 45.7 mm with 24.3 mm, 39.5 mm at the most. The way down takes 13 ticks, not 12.
