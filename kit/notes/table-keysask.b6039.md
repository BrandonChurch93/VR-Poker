# The taken keys' place asked again (way A): the bars, as words, before any build

Dec 11, 2026, table_builder_twenty. Scratch only (branch agent/blender-table-trial-keysask, over 3df37f29),
named, offered and laid to no one. Opened by the lead's B6039 (5). Headset: UNKNOWN.

## The way, in words

In `stepKeysTaken` of src/scenes/table/keysend.ts, and nowhere else: on each tick of the dealer's "take the
keys" until the keys' way begins, the table's own search is asked once more for the free place nearest the
keys' point, the keys read as nobody's as on keys_lost, and the answer nearer the point is kept.

## What was read before any build (the probe on 3df37f29, MEASURED)

- Asked on every tick from keys_lost to the way's beginning on the six lost nights (seeds 3, 7, 11, 12, 13,
  14): 214 asks, 0 answers off the kept place. So A moves the kept place on seeds 3 and 7 by 0.0 mm, and on
  the other four by 0.0 mm.
- One ask: median 0.49 to 0.73 ms by night, the largest 1.618 ms. Headset: UNKNOWN.
- Between keys_lost and the way's beginning: 29 to 31 ticks on seeds 3, 7, 12, 13 (his action begins 1 to 3
  ticks after keys_lost, is 72 ticks long, its grab mark 29 ticks in); 52 and 53 ticks on seeds 14 and 11
  (his action begins 42 and 43 ticks after, is 28 ticks long, its grab mark 11 ticks in).

## The bars

1. The red row, written and run red before the build: the one ask of 281 that is NOT MET on 3df37f29. Seed
   14 of night.first, the world alone; on tick 6,000 a copy of the keys is laid as staked in a list of the
   table's things made for the row (the night itself is not touched) and the table's own `keysLost` is called
   on it; then on each tick the table's own `stepKeysTaken` is called with a dealer made up to do "take the
   keys" from 42 ticks after, 28 ticks long (that night's own numbers). The bar: on the tick the keys' way
   begins, the place they are sent to is 60 mm or more from all money that lies on the table.
   Forecast: red on 3df37f29 at 36.8 mm; green on the build.
2. The same on every ask of the eight nights (seeds 1987, 2, 3, 7, 11, 12, 13, 14: the tick keys_lost is
   shown and every 2,000th tick, 281 asks), each ask with both of the dealer's measured timings (2 ticks
   after and 72 long; 42 ticks after and 28 long): 0 asks under 60 mm from money.
   Forecast: 0 on the build; on 3df37f29 the one ask, by both timings.
   Printed beside it with no bar: on how many asks the place is moved and by how much, and the least
   distance to a card or the deck and to the felt's edge at the place sent to.
3. The asks' cost, read: one tick of `stepKeysTaken` in his "take the keys" on the six lost nights, median
   and largest. A read with a forecast, not a bar: median under 1 ms, largest under 2 ms on this machine.
4. tests/table.keysplace and tests/table.keysend whole, every row by name, no line of theirs changed.
   Forecast: as on 3df37f29.
5. The kept place on seeds 3 and 7: where the keys lie 400 ticks after their way began, the same as on
   3df37f29 to 0.1 mm. If it moves it is said first in the mail, and by how much (B6039 (6)).
6. The table's group before and after. Before, on 7ed25e2f (the same code as 3df37f29): 87 files, 1,052
   rows, 1,050 pass, 1 expected fail, 1 red. After: those and this row's file, no other red.
7. One file of src changed (keysend.ts); `new WeakMap` in src/scenes/table still 4; no import from src/shop;
   no standing row's line changed.

## Said beside it

That A does not cure a pile standing at the place when the way begins: UNKNOWN by name. No night read
has one.

Any bar NOT MET is mailed as numbers only, with no mend.
