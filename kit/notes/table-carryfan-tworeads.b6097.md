# tests/table.carryfan: the two ticks its new words stand on, read by the row (the lead's B6097 (2))

Dec 11, 2026, table_builder_twenty. Scratch only (branch agent/blender-table-trial-fanlate), not named, not
offered, not placed. Headset: UNKNOWN.

## What was added (commit 2a58bbd1740b441f58afbe1d21f9c944728c13b1, the row's file alone: 33 lines in, none out)

On both tiers, for each step the row reads with a man's cards on their way down, two reads more:
- on the tick he lays the fan down: his fan is down, 0 ticks since he laid it, and every card is within
  0.01 mm of its place in his hand of that tick;
- on the 12th tick after it (FAN_WAY_TICKS): his fan is down, 12 ticks since, and every card is within
  0.01 mm of its place in his row.
The count of moves so read must be the count of way-down steps the row reads, and that over 0. No other
line is changed and nothing is loosened.

## The reads (each from a clean commit, 0 changes, tsc 0; the forecast was in the commit before the runs)

- (b) The file alone on 2a58bbd1, twice. Forecast: 2 of 2 pass both times. MEASURED: 2 of 2 pass both times.
  Each run, each tier: Vince 1 move of the way down read at its two ticks, Donnie 6.
- (c) The file over the old way down: commit f2d6ef892d44c563042466ac474ca5a211eb84b1 (94f55891 with this one
  file, byte for byte; branch agent/blender-table-trial-fanwords-old2), once. Forecast: 2 of 2 red on the way
  down, the first red the standing line at Vince fold.1@16, 20.3 mm. MEASURED: 2 of 2 red, "rough Vince
  fold.1@16: card.0 is 0.667 of its way from row to hand, mm: expected 20.312593360648588 to be less than
  0.01", the same on film.
  A probe beside it (it closes no bar): the same file on f2d6ef89 with that standing line set aside reads red
  2 of 2 at the added read, "rough Vince fold.1@16, the laying tick: card.0 is at its place in his hand, mm:
  expected 19.64974507959213 to be less than 0.01" (a twelfth of that tick's 235.8 mm). So the added read
  catches the old way down on its own.
- (d) The table's whole group in one run on 2a58bbd1. Forecast: 88 files, 1,055 rows, 1,054 pass, 0 red,
  1 expected fail. MEASURED: 88 files pass, 1,055 rows, 1,054 pass, 0 red, 1 expected fail; 1:26:19 AM to
  1:37:55 AM MT, nothing beside it but one heartbeat's push.

## By the lead's B6097 (3)

(b) passes 2 of 2 both times, (c) reads red on the way down, and (d) holds no red. So, in the ruling's words:
bar 5 is MET on scratch by the reworded row: on scratch, not named, not offered, not placed.

## NOT READ

Browser files; the headset; the nine nights on the joiner's tip (owed before any naming, B6057 (5)).

The logs and the probe: branch stills/table_builder_twenty, folder stills/table_builder_twenty/b6080/.
