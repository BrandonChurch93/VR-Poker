# The one ask on the tick the way begins (B6219 (4)): bars and forecast, written and pushed before the build

Dec 11, 2026, table_builder_twenty. ONE scratch build, named and offered to no one. Headset: UNKNOWN against
every ms. That it does not answer a pile standing at the place stays UNKNOWN by name.

## What is built

In `stepKeysTaken` (src/scenes/table/keysend.ts, on d1710d18) the lines of way A's ask go from above the
line `if (grab < 0 || tick < grab - LEAVES_AFTER_TICKS) return;` to under it, and their comment is reworded.
Nothing else. The rule of the ask is as way A has it: the answer is kept if it is nearer his point than the
place kept. No file but keysend.ts changes; no test line changes.

## Bars (words first; none is moved to fit a mark)

1. ONE ASK A TAKE. On each of the six lost nights (seeds 3, 7, 11, 12, 13, 14), of the ticks on which
   `stepKeysTaken` is called with a place kept, it takes over 0.3 ms on exactly 1, and that tick is the last
   of them. (On the base the largest such tick was 0.043 to 0.113 ms; one ask was 0.49 ms or more.)
2. THE SIX LOST NIGHTS GET WAY A'S PLACE. 400 ticks after their way began the keys lie at
   (-82.98, -459.51) mm on all six, to 0.1 mm, and the kept place changed on 0 ticks.
3. SEED 14 AS IF FROM TICK 6,000, BOTH MADE-UP TAKES GET WAY A'S PLACE. tests/table.keysask.test.ts, no line
   changed: A-1 passes, the way to (-83.0, -459.5), money 61.4 mm; A-2 passes on all eight nights, 0 ways
   of 562 under 60 mm, the place moved after the asked tick on 2 ways (seed 14's one ask, 38.1 mm) and by
   0.0 mm on the other 560. 9 of 9 rows pass.
4. THE TAKE'S COST, read with nothing beside (no bar on the ms; the read is owed): the sum of
   `stepKeysTaken` over the ticks with a place kept, the largest tick of the table's step among them, and
   the same on the base, from the same probe.
5. tests/table.keysplace 2 of 2 pass; tests/table.keysend 2 pass and the same 1 red (WON seed 5 K2, at rest
   on 53,613 against 53,609: the lay's own).
6. The table's group: 88 files, 1,061 rows, 1 red (K2), 1,059 pass, 1 expected fail.
7. By file: the diff from d1710d18 names keysend.ts alone; `new WeakMap` in src/scenes/table counts 4;
   src/scenes/table opens no import from src/shop; tsc exit 0.

## Forecast

- Bar 1: 1 tick on each night, the last. Bar 2, 3, 5, 6, 7: as written, each holds.
- Bar 3 by reason: on 560 ways way A never moved the place, so no ask of the take was nearer, the last ask
  among them; on seed 14's two ways an ask made afresh answered the usual place on ticks 6,030 and 6,052
  (MEASURED today on a new copy; the take's own copy is forecast to read the same).
- Bar 4, the sum over a take: seed 3 between 1.0 and 2.5 ms (the probe's first night; 22.891 ms on way A);
  seeds 7, 12, 13 between 0.6 and 1.6 ms each (18.3 to 20.4 ms on way A); seeds 11 and 14 between 0.4 and
  1.3 ms each (5.2 to 5.3 ms on way A).
- Bar 4, the largest tick of the table's step with a place kept: 0.7 to 2.2 ms on each night (way A: 0.829
  to 1.583 ms; base 0.235 to 0.863 ms). My guess: the ask now falls on the tick the way begins, which
  already does more than the others, so the largest tick is not lower than way A's.
- Group: about 12 minutes; keysask about 2 minutes; the probe about 1.4 minutes.
- Any red not forecast is mailed first, with numbers and no mend.
