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

## The trial of the first way (the way down begins one tick later), read whole (MEASURED, Dec 10 to 11)

Scratch only, named, offered and laid to no one: branch agent/blender-table-trial-fanlate, the red row
181fea47cbe044065b8a81243da78f63f49e49ea, the build a159ce212340e6561fc65a566093e1d84ee0c63c over the
fourth build 94f5589136f458af1160a9560f833efccb30f82c. Headset: UNKNOWN.

RED, first: tests/table.carryfan is red on a159ce21, 2 of 2, by the build (its line 105 reckons that tick
the first for both ways; "Vince fold.1@16: card.0 is 0.583 of its way", 20.3 mm against 0.01). NOT MET by
name. By bar 6: numbers only, no further build. The lead rules the words or the trial's close
(kit/notes/table-carryfan-words.b6061.md).

- Bar 1: the red row tests/table.fandown seen failing on 181fea47 (5 steps over 60 mm on tick 14,772, the
  largest 61.0 mm, card.24, Donnie "pull in the pot"); on a159ce21 it passes, 0 over 60 mm, the largest
  57.7 mm (tick 12,232, stack.Vince.7).
- Bars 2 and 3: the whole night of every seed from 1 to 24, the men's own givers, every thing as drawn, one
  night at a time, before (94f55891) and now (a159ce21):

| seed | before, on 94f55891: steps over 60 mm, largest | now, on a159ce21: steps over 60 mm, largest |
| --- | --- | --- |
| 1 | 0, 58.6 mm | 0, 58.6 mm, tick 8,144, stack.Vince.11, Vince "ante" |
| 2 | 0, 58.6 mm | 0, 58.6 mm (by tests/table.loosesteps, the group's own row for this night) |
| 3 | 0, 59.7 mm | 0, 59.7 mm, tick 53,912, card.49, Sal "lean back" |
| 4 | 2, 60.8 mm | 0, 58.6 mm, tick 18,644, stack.Vince.5, Vince "ante" |
| 5 | 0, 58.6 mm | 0, 58.6 mm, tick 27,144, stack.Sal.12, Vince "ante" |
| 6 | 3, 61.0 mm | 0, 58.6 mm, tick 45,024, stack.Donnie.19, Vince "ante" |
| 7 | 0, 58.6 mm | 0, 58.6 mm, tick 27,192, stack.Vince.11, Vince "ante" |
| 8 | 0, 58.6 mm | 0, 58.6 mm, tick 68,944, stack.Sal.14, Vince "ante" |
| 9 | 0, 58.6 mm | 0, 58.6 mm, tick 42,476, stack.Vince.8, Vince "ante" |
| 10 | 3, 61.1 mm | 0, 58.9 mm, tick 55,304, card.13, Sal "laugh" |
| 11 | 0, 57.7 mm | 0, 57.7 mm, tick 7,752, stack.Vince.7, Vince "call" |
| 12 | 0, 58.6 mm | 0, 58.6 mm, tick 13,592, stack.Vince.13, Vince "ante" |
| 13 | 0, 57.7 mm | 0, 57.7 mm, tick 9,380, stack.Vince.11, Vince "call" |
| 14 | 0, 56.1 mm | 0, 56.1 mm, tick 15,912, stack.You.4, Vince "raise" |
| 15 | 0, 57.7 mm | 0, 57.7 mm, tick 15,868, stack.Vince.13, Vince "ante" |
| 16 | 7, 61.0 mm | 0, 58.6 mm, tick 21,424, stack.Vince.1, Vince "ante" |
| 17 | 4, 60.7 mm | 0, 58.6 mm, tick 27,040, stack.Vince.1, Vince "ante" |
| 18 | 4, 61.2 mm | 0, 58.6 mm, tick 15,288, stack.Vince.13, Vince "ante" |
| 19 | 6, 60.9 mm | 0, 58.6 mm, tick 25,208, stack.Vince.9, Vince "ante" |
| 20 | 0, 58.6 mm | 0, 58.6 mm, tick 31,620, stack.Vince.1, Vince "ante" |
| 21 | 0, 57.7 mm | 0, 57.7 mm, tick 7,800, stack.Vince.11, Vince "call" |
| 22 | 2, 60.5 mm | 0, 58.6 mm, tick 54,736, stack.Donnie.7, Vince "ante" |
| 23 | 0, 59.8 mm | 0, 59.8 mm, tick 22,284, card.28, Sal "fold" |
| 24 | 4, 60.8 mm | 0, 59.1 mm, tick 26,712, card.27, Sal "lean back" |

Sums over the nights both read: before 35, now 0. Nights where the largest step is higher now: none.

  All nine nights that had steps over 60 mm read 0; on no night is the largest step higher. Seed 3's 59.7 mm
  (card.49, tick 53,912) and seed 23's 59.8 mm (card.28, tick 22,284) are the same steps as before: nothing
  is changed for them.
- Seed 19's six before, by name (the 94f55891 log): tick 18,896: card.1 60.1, card.32 60.9, card.33 60.5 mm;
  tick 61,976: card.5 60.9, card.26 60.5, card.37 60.1 mm.
- Seed 22, card.28, 60.5 mm at tick 13,188 before: the card is Donnie's, in his fan (slot 4), in no hand of
  the world; Donnie does "pull in the pot" since tick 13,168: the fan's way down. Now 45.3 mm on that tick
  and 47.0 mm the largest on that way down (tick 13,192).
- Not the table's and not touched: seed 24 holds five steps over 60 mm of cards that went with Vince's left
  hold in "pull in the pot" (the largest 67.6 mm, card.31, tick 107,780; his hold went 74.1 mm). The row
  counts them as the hand's; the line is the same letter for letter before and now.
- Bar 4: tests/table.handsteps 16 of 16 and tests/table.handsteps.moreseeds 3 of 3 pass; their 11 printed
  lines are the same letter for letter as on 94f55891.
- Bar 5: the group on a159ce21: 88 files (87 pass, 1 failed), 1,055 rows: 1,052 pass, 2 red (carryfan), 1
  expected fail. On 94f55891: 87 files, 1,054 rows, 1,053 pass, 1 expected fail. 1,054 + 1 = 1,055;
  1,053 + 1 - 2 = 1,052. The two logs differ in timings, carryfan's two rows and the new fandown line.
  NOT MET by carryfan alone. tsc 0; `new WeakMap` in src/scenes/table 4; no import from src/shop.
- Before any of it is named or offered (B6057 (5)): the nine nights (4, 6, 10, 16, 17, 18, 19, 22, 24) are
  read once on the joiner's tip as it then stands. Not done.

Not read: seeds past 24; the four files outside the table's group that name the fan's way; browser files;
the headset; seed 4 card.47's hand by name.

The logs: branch stills/table_builder_twenty, folder stills/table_builder_twenty/b6039/:
loose.a159ce21.s1.log to .s24.log (no .s2), group.a159ce21.log, rows.ona159ce21.log,
fandown.row.on181fea47.log, who.a159ce21.s22.card28.log.
