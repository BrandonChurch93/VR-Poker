# tests/table.carryfan: the words for the way down, reworded by the lead's B6093 (2)

Dec 11, 2026, table_builder_twenty. Scratch only (branch agent/blender-table-trial-fanlate), named, offered
and laid to no one. A read on scratch calls no bar MET (B6093 (4)): bar 5 of the trial stays NOT MET by name
until the lead rules. Headset: UNKNOWN.

## The ruling

B6093 (2), 1:12 AM MT Dec 11, 2026: "the words. ... on the way down the laying tick takes no share, as the
trial has it. The way up keeps its words, that tick the first. The straight line, both tiers and the bar of
0.01 mm stay as they are. B785 (4) is reworded for the way down by this ruling and in nothing else."

## The old lines (tests/table.carryfan.test.ts as on a19f66b1 and on 94f55891, the same file)

Lines 8 to 10:

    // scene. Within FAN_WAY_TICKS ticks of the tick he lays the fan down or takes it up (`fanFlipTicks`) a card is
    // on its way between the two places (B785, 4): on the straight line between them, at the share of the way
    // that is gone. Both tiers. No browser: the body files are joined from this machine's disk.

Lines 103 to 105:

    // How much of the way between row and hand is gone at this tick (B785, 4): FAN_WAY_TICKS ticks from
    // the tick he lays his fan down or takes it up in what he plays, that tick the first.
    const gone = Math.min(1, (held.fanFlipTicks(world.men[who], tick) + 1) / FAN_WAY_TICKS);

## The new lines (commit aefc6df97396522b7dedbdb6d3e8b6f94c71ef9e, the row's file alone: 10 lines in, 3 out)

Lines 8 to 14:

    // scene. Within FAN_WAY_TICKS ticks of the tick he lays the fan down or takes it up (`fanFlipTicks`) a card is
    // on its way between the two places (B785, 4): on the straight line between them, at the share of the way
    // that is gone. On the way up the tick he takes it up is the first of the way. On the way down the laying
    // tick takes no share and the way begins on the tick after (the lead's B6093 (2), Dec 11, 2026, which rewords
    // B785 (4) for the way down and in nothing else): the card is at its place in his hand on the laying tick
    // and in its row FAN_WAY_TICKS ticks after it. Both tiers. No browser: the body files are joined from this
    // machine's disk.

Lines 107 to 112:

    // How much of the way between row and hand is gone at this tick (B785, 4): FAN_WAY_TICKS ticks from
    // the tick he lays his fan down or takes it up in what he plays. On the way up that tick is the
    // first of the way. On the way down that tick takes no share (B6093 (2)): the way's first tick is
    // the one after it.
    const since = held.fanFlipTicks(world.men[who], tick);
    const gone = Math.min(1, (isDown ? since : since + 1) / FAN_WAY_TICKS);

Nothing else in the file is changed. The lines that place the card on the straight line and hold it to
0.01 mm (old 108 to 117, now 115 to 124) are as they were, and so are both tiers. The sum is written in the
row itself, not taken from the trial's `fanWayShareDown` (src/scenes/table/cards.ts), so the row does not
read the code by the code, and the same file runs on a tree that has no such name.

## At which tick the card reaches its row

By the new words: FAN_WAY_TICKS = 12, so the share gone is 0 on the laying tick, 1/12 on the tick after, and
whole on the 12th tick after the laying tick. By the old words it was whole on the 11th tick after. So the
card reaches its row one tick later than before, 12 ticks after the tick he lays it down.

MEASURED on aefc6df9 by a probe that reads every tick (a copy of the row with prints, rough tier; card 0 of
the hand):

| the man's action | laying tick: from its place in the hand | 11 ticks after: from its place in the row | 12 ticks after: from its place in the row |
|---|---|---|---|
| Vince fold.1 | 0.00 mm | 23.37 mm | 0.00 mm |
| Donnie fold.1 | 0.00 mm | 19.51 mm | 0.00 mm |
| Donnie show his cards.1 | 0.00 mm | 31.32 mm | 0.00 mm |

## What the row reads of the way down

The row reads every fourth step of each action, four ticks a step. MEASURED by the same probe, each tier:
7 reads on the way down (Vince fold.1 at 4 ticks after the laying tick; Donnie fold.0, .1, .2 at 8 ticks;
Donnie show his cards.0, .1, .2 at 4 ticks) and 5 on the way up (Donnie pull in the pot, at 0, 4 and 8 ticks).
The row itself reads no laying tick of a way down and no 12th tick after one; those two are read by the probe
above and not by the row. I have added no read to the row: the ruling is on the words.

## The reads (each from a clean commit, 0 changes, tsc 0)

- (b) The reworded file over the old way down: commit 4e56a7c81bf08bf56b8f7ef6786c91215db8ae8b (94f55891 with
  this one file, byte for byte the file of aefc6df9; branch agent/blender-table-trial-fanwords-old), run once.
  Forecast in the commit before the run: 2 of 2 red on the way down. MEASURED: 2 of 2 red, on the way down:
  "rough Vince fold.1@16: card.0 is 0.667 of its way from row to hand, mm: expected 20.312593360648588 to be
  less than 0.01", and the same number on film. 20.3 mm is a twelfth of that tick's 243.8 mm from row to hand
  (243.8 / 12 = 20.3). So the new words still catch the old way down.
- (c) The reworded file alone on the trial's tip aefc6df9, twice. MEASURED, both runs: 2 of 2 pass, by name:
  "rough: Vince's and Donnie's cards in the spot "fan" are drawn fanned at his left hold, laid in his row
  where his cards are out of his hand, and no man has a fan of his own" and "film: ..." the same words.
  Each run and each tier: Vince 253 steps in his hand, 1 on the way, 7 in his row; Donnie 222, 11 and 33.
- (d) The four files outside the table's group that name the fan's way, each alone on aefc6df9, once.
  MEASURED: tests/scene.men.holds 15 of 15 pass; tests/scene.sal.actions-props 5 of 5; tests/scene.sal.smoke-track
  3 of 3; tests/scene.sal.transitions 5 of 5. Red 0, skipped 0.
- The table's group was not run again: no other file of it is changed (B6093 (3)(c)). Its last read is on
  a159ce21 with the old words: 88 files, 1,055 rows, 1,052 pass, 2 red (this row), 1 expected fail.

## NOT READ

- The reworded row in the whole group in one run.
- Browser files; the headset.
- The nine nights on the joiner's tip (owed before any naming, B6057 (5)).

The logs and the probe: branch stills/table_builder_twenty, folder stills/table_builder_twenty/b6080/.
