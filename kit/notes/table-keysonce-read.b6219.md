# The one ask on the tick the way begins (B6219 (4)): the read

Dec 11, 2026, table_builder_twenty. Scratch only: named, offered and placed to no one. No bar is called MET
for the build's line by this read. Headset: UNKNOWN against every ms. That it does not answer a pile standing
at the place stays UNKNOWN by name.

Bars and forecast: ab4c36ade58eb9612e3b9a2f5bd83e666381c67d (pushed before the build).
Build: e6404835724c1bbcf7d33484a4afe7405f978216 (keysend.ts alone, 11 lines in and 11 out: way A's ask goes
from over the line `if (grab < 0 || tick < grab - LEAVES_AFTER_TICKS) return;` to under it).
Every read below is from that commit with 0 changes, one process at a time, nothing beside.

## Misses first

- My guess that the largest tick of the table's step in a take would not be lower than way A's missed on 4
  of 6 nights (seeds 3, 7, 12, 13: 1.350, 1.206, 0.973, 1.681 ms against way A's 2.387, 1.521, 1.529,
  2.221 ms read today on ab4c36ad). It held on seeds 11 and 14 (0.830 and 0.884 against 0.806 and 0.857).
- No other miss. No red that was not forecast.

## Bars

1. ONE ASK A TAKE. MEASURED: of the ticks with a place kept (28, 28, 10, 28, 28, 10 on seeds 3, 7, 11, 12,
   13, 14), `stepKeysTaken` took over 0.3 ms on exactly 1 on each night, and it is the last: ticks 101,191,
   72,543, 39,833, 64,915, 52,779, 29,481, each one tick before the way was seen begun. On way A's tree
   (ab4c36ad, same probe, today): 28, 28, 10, 28, 28, 10. Second road, by file: over the ask stands the
   grab line's return; once the way begins `takeX` is deleted and the function's first line returns.
2. THE SIX LOST NIGHTS. MEASURED: 400 ticks after the way began the keys lie at (-82.98, -459.51) mm on 6
   of 6, owner Sal, no path; the kept place changed on 0 ticks, 0.0 mm. Second road: tests/table.keysask
   A-2 on the same nights reads the place moved on 0 real ways.
3. SEED 14 AS IF FROM TICK 6,000. MEASURED, tests/table.keysask.test.ts with no line changed: 9 of 9 pass
   (120.6 s). A-1: the way begins on tick 6,052 to (-83.0, -459.5), 38.1 mm from the place kept on the asked
   tick; money 61.4 mm (roll.Sal.0). A-2: 281 asks (61, 35, 51, 37, 21, 33, 27, 16), 562 ways begun of 562,
   money under 60 mm on 0, the least 61.4 mm; the place moved after the asked tick on 2 ways (seed 14, both
   made-up takes, 38.1 mm) and by 0.0 mm on the other 560. The same numbers as way A's.
4. THE TAKE'S COST, nothing beside (forecast in brackets):

   | seed | sum of stepKeysTaken over the take, ms | way A today | the one ask's tick | largest table tick in the take | way A today |
   |---|---|---|---|---|---|
   | 3 | 1.658 (1.0 to 2.5) | 24.658 | 1.114 | 1.350 | 2.387 |
   | 7 | 1.129 (0.6 to 1.6) | 18.538 | 1.006 | 1.206 | 1.521 |
   | 11 | 0.729 (0.4 to 1.3) | 4.898 | 0.673 | 0.830 | 0.806 |
   | 12 | 0.895 (0.6 to 1.6) | 18.289 | 0.774 | 0.973 | 1.529 |
   | 13 | 1.003 (0.6 to 1.6) | 21.015 | 0.882 | 1.681 | 2.221 |
   | 14 | 0.727 (0.4 to 1.3) | 5.077 | 0.675 | 0.884 | 0.857 |

   The largest table tick of each take is the tick with the ask (forecast 0.7 to 2.2 ms: all six inside).
   The base without any ask read 0.094 to 0.550 ms a take and 0.235 to 0.863 ms largest (my earlier read, on
   way A's base). The largest table tick of the 60 ticks before each take: 2.299, 2.028, 1.442, 1.511, 1.651,
   1.521 ms; over the whole read: 13.821, 7.206, 9.676, 26.826, 4.748, 3.730 ms. The table's step summed
   over the take: 6.905, 5.111, 2.421, 5.022, 6.101, 2.258 ms (way A today 30.734, 23.195, 6.792, 23.235,
   28.565, 6.859).
5. MEASURED in the group: tests/table.keysplace 2 of 2 pass; tests/table.keysend 2 pass and 1 red, "WON,
   night.first, seed 5" K2, at rest on 53,613 against 53,609 (the lay's own, as forecast).
6. The table's group (`npx vitest run --project unit --project nights tests/table.`), MEASURED: 88 files,
   1,061 rows, 1 red (that K2), 1,059 pass, 1 expected fail, exit 1, 738.5 s (6:47:53 to 7:00:13 AM). As
   forecast, and the same counts as on way A's d1710d18.
7. By file, MEASURED: from d1710d18 to e6404835 under src and tests keysend.ts alone changes; `new WeakMap`
   in src/scenes/table counts 4; 0 import lines from src/shop in src/scenes/table; tsc exit 0.

## What stays said beside it

- A read on scratch calls no bar MET. Nothing is named, offered or placed.
- That one ask on the tick the way begins does not answer a pile standing at the place on that tick:
  UNKNOWN by name. Not read.
- Not read: this build with anything running beside; a headset; nights other than the eight of
  tests/table.keysask and the six lost nights; both ways on one tree.

Logs: branch stills/table_builder_twenty, folder stills/table_builder_twenty/b6219/ (cost.old.onab4c36ad.log,
cost.new.one6404835.log, ask.one6404835.log, group.e6404835.log, and the probe zz_keysb.test.ts with runb.sh).
