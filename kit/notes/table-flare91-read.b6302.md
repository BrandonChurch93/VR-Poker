# B6302 (5) (a), read: the maker run with the flare held 91 mm off the bottle

SCRATCH trial, not a mend: named, offered and placed to no one; no bar moved, reworded or called MET.
Trial 30f88308d6ec620951c1b4265496fe3120f8d5ed on agent/blender-table-trial-flare91, over the forecast
7541883a, base e6404835. src/scenes/table/serve-list.ts (22 lines in, 6 out) and serve-places.json remade
by it. All MEASURED, from the clean commit, one process at a time. Headset: UNKNOWN.

| what | forecast | measured |
|---|---|---|
| the flare's first place | (250, 150) or (240, 160), turn 90; (250, 150) if I must name one | (240, 160) turn 90, 96.3 mm from the bottle's middle; room on the bare felt 9.42 mm (was 9.5). My named one: MISS |
| the bottle rocket keeps a felt place after it | yes, not surely | yes by the maker's rule E (it takes a first place only if the search finds the rocket a felt place with the flare there). Where the rocket then lies: NOT READ |
| the flare's listed places under 91 mm | the one at 43.2 mm, a bare-table place, stays | the same: 1 of 11, 43.2 mm; the other ten 96.3 to 701.9 mm |
| the rocket's list | changes surely | 0 of its 8 places changed. MISS |
| other orders' lists changed | 2 to 6 of 17 | 9 of 17: whiskey_bottle, glass, beer, darts, ball, quarters, hairspray, clippers, tonic; each by one place, 10 mm over ((180, 100) to (170, 100); (190, 140) to (180, 140); (190, 150) to (180, 150)); no first place but the flare's changed. Lengths: whiskey_bottle 10 to 9, tonic 17 to 16, hairspray 18 to 19. MISS |
| the maker's --check | the same | the same, exit 0 |
| tsc; WeakMap; shop imports | 0; 4; 0 | 0; 4; 0 |
| my eight files (serve.places, serve.promises, serve.arcs, rideover, floor-places, bought.spread, bought, landing) | green; counts 56, 140, 4, 9, 24, 79, 27, 24 | 8 of 8 green, 363 of 363 rows, the same counts; 9:23:31 to 9:25:48 AM |
| time | maker 10 s; files 2.5 min | maker 8.7 s; --check and files 2 min 17 s |

## Which rows read otherwise (no row changed colour)

Of the 24 printed lines of those eight files, against e6404835's group log, 5 differ:
- tests/table.serve.arcs, 60 tables: 8,015 places weighed (was 8,020); 209 places that only a higher arc
  reaches (was 213); after 150 of them a later place is taken (was 154).
- tests/table.bought.spread, a played night's serves: the darts bought after the flare try 4 places (was 2),
  on the felt both times.
- tests/table.bought.spread, the most places a tick can look at: whiskey_bottle 9 (10), hairspray 19 (18),
  tonic 16 (17); the count allowed, 20, is not passed.
- the worst tick of a serve, ms: a timing line, 0.52 to 0.76 ms both runs; this run read beside my file work
  (a note written and pushed).

## Not in this read

The table's whole group on 30f88308 (running as this is written; its own note). The shop's rows that read
the list. `firstClear` at play is untouched: on a night where the first place is taken the flare goes down its
list as before, and its place at 43.2 mm is a bare-table one. Whether the hand's way in still moves the
bottle with the flare at 96.3 mm: the hands' and the shop's to measure, NOT READ by me.

## The table's whole group on 30f88308 (9:26:07 to 9:38:32 AM, one process)

| what | forecast | measured |
|---|---|---|
| files, rows | 88, 1,061 | 88, 1,061 |
| red | 1 by name: tests/table.keysend WON seed 5 K2 | 2: that one, and tests/table.hyp "no file of the table calls Math.hypot". A RED I DID NOT FORECAST |
| pass; expected fail | 1,059; 1 | 1,058; 1 |
| file lines against e6404835 | 0 differ | 1 differs: tests/table.hyp (3 tests, 1 failed) |

The cause, in words: the trial's one new ask in src/scenes/table/serve-list.ts (line 70) measures the flare's
middle to the bottle's with Math.hypot; the table's files use hyp2 (src/scenes/table/hyp.ts) and
tests/table.hyp holds them to it. It is the trial's own line and no row of the list: hyp2 gives Math.hypot's
number to the last bit (tests/table.hyp's own row, 3,088,723 numbers, 0 differ), so the list so made would be
the same. I did not run tests/table.hyp among my eight files; it is not a file that reads the list.
Not mended: the set-right is one word in that line and one import, and waits on the lead's word.

## The set-right (B6318 (2)), ab9cb03c0c20c3168b1ea6a71c05bee74d8299c0

hyp2 for Math.hypot in the flare's ask in serve-list.ts, and its one import (2 lines in, 1 out). MEASURED on that
commit, clean, one process at a time, 9:48:00 to 9:48:26 AM MT, each beside its forecast written in the commit's words:

- the list remade: 6,164 bytes, the same as 30f88308's list byte for byte (forecast: 0 bytes differ);
- tsc: 0 lines (forecast 0);
- tests/table.hyp: 3 of 3 green (forecast 3 of 3);
- the maker's --check: "the same", exit 0 (forecast the same).

Headset: UNKNOWN. Log: stills/table_builder_twenty/b6318/strip.facts/setright.onab9cb03c.log.txt.

## FORECAST for the table's whole group on this tip (B6318 (2)), written before the run

88 files, 1,061 rows: 1 red by name (tests/table.keysend, WON seed 5 K2, the lay's own), 1 expected fail, 1,059 pass.
The file lines against the group of e6404835: 0 of 88 differ in pass or fail. About 12 min 30 s. Headset: UNKNOWN.

## The group on this tip, MEASURED (B6318 (2)), 3ca00f05129ef3b5e565ac1a47aad04082d4a3e1

9:57:20 to 10:09:52 AM MT (12 min 32 s), clean, nothing beside: 88 files, 1,061 rows: 1 red by name
(tests/table.keysend, WON seed 5 K2), 1 expected fail, 1,059 pass. As forecast in every number. File lines against
the group of e6404835: 0 of 88 differ. tests/table.hyp green. Headset: UNKNOWN.
Log: stills/table_builder_twenty/b6318/group.3ca00f05.log.txt. The trial stays scratch, offered to no one.
