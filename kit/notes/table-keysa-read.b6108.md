# Way A's trial: the read, bar by bar (the lead's B6108 (3) to (5))

Dec 11, 2026, table_builder_twenty. A scratch trial on agent/blender-table-trial-keysa: named, offered and
laid to no one. A read on scratch calls no bar of record MET. Headset: UNKNOWN against every time below.
One process at a time throughout.

Before: 43c4643c2f000fe4771dafc7e73fa1f6bd6ecbe4 (the forecast's commit; its src is that of the base 03769158
and of 7ed25e2f and 3df37f29, the same tree by hash). After: d1710d18158bce7959db8331a5cef1ad29f781a8 (the
build: 13 lines in `stepKeysTaken` of src/scenes/table/keysend.ts and nowhere else). The bars are
kit/notes/table-keysask.b6039.md (2c3c75cb); the forecast is kit/notes/table-keysa-forecast.b6108.md, pushed
at 43c4643c before any run. All below MEASURED unless marked.

In the lead's words (B6108 (4)): on the six lost nights 214 asks gave 0 answers off the kept place, so on
every night read A moves the kept place by 0.0 mm; it is built for the one made-up ask of 281 that reads
36.8 mm from money against 60.

That A does not cure a pile standing at the place when the way begins: UNKNOWN by name. No night read has one.

## Misses first

- No bar missed on a number.
- My forecast missed twice on the cost, both on seed 3, the first night of the probe's run: the sum of the
  asks over one take read 22.891 ms where I forecast 14 to 21 ms; the same sum on the base read 0.550 ms where
  I forecast under 0.5 ms.
- No red I did not forecast.

## The bars

| bar | before (43c4643c) | after (d1710d18) | forecast | read |
|---|---|---|---|---|
| 1. the red row A-1, seed 14, as if keys_lost on tick 6,000, his action 42 after and 28 long | red: the way begins on 6,052 to (-119.9, -450.1), money 36.8 mm (roll.Sal.0) | passes: the way begins on 6,052 to (-83.0, -459.5), 38.1 mm from the place kept on the asked tick, money 61.4 mm (roll.Sal.0) | red at 36.8 mm, then passes; the distances after not known | MET on scratch |
| 2. A-2, eight nights, 281 asks, 562 ways | 7 rows pass, seed 14 red: 2 ways under 60 mm (36.8 mm, tick 6,000, both timings) | 8 rows pass: 0 ways under 60 mm, the least 61.4 mm on every night; the place moved after the asked tick on 2 ways (seed 14's one ask, 38.1 mm), on the other 560 by 0.0 mm | as read | MET on scratch |
| 3. one tick of `stepKeysTaken` with a place kept, six lost nights (a read, not a bar) | median 0.004 to 0.011 ms, largest 0.043 to 0.113 ms | median 0.501 to 0.763 ms, largest 0.630 to 1.318 ms | median under 1 ms, largest under 2 ms | the forecast holds |
| 4. tests/table.keysplace and tests/table.keysend, each alone | not run again today; read earlier on 7ed25e2f: 2 of 2 pass; 2 pass and the same 1 red | keysplace 2 of 2 pass; keysend 2 pass and 1 red, "WON, night.first, seed 5" on K2 (at rest on 53,613 against 53,609) | the same | MET on scratch (the red is the lay's own, on my list) |
| 5. where the keys lie 400 ticks after their way began | (-82.98, -459.51) mm on seeds 3, 7, 11, 12, 13, 14; the kept place changed on 0 ticks | (-82.98, -459.51) mm on all six; the kept place changed on 0 ticks | the same to 0.1 mm; 0 ticks | MET on scratch |
| 6. the table's group in one run | on 7ed25e2f: 87 files, 1,052 rows, 1 red (keysend, WON seed 5, K2), 1,050 pass, 1 expected fail, 708.7 s | 88 files, 1,061 rows, the same 1 red, 1,059 pass, 1 expected fail, 743.7 s | 88, 1,061, 1, 1,059, 1 | MET on scratch |
| 7. one file of src | | `git diff` 03769158 to d1710d18: src/scenes/table/keysend.ts (13 lines in, 0 out) and the forecast's note; of src and tests one file; `new WeakMap` in src/scenes/table 4; no import from src/shop; no line of src/hands; no test line changed | one file of src | MET on scratch |

The group's before was not read on 03769158 itself: its src is 7ed25e2f's and it adds the one file of 9 rows,
of which 2 are red there (run 1).

## The cost, as B6108 (5) asks. Headset: UNKNOWN against every number here.

Read by a probe (zz_keysa.test.ts): the six lost nights, the world alone, the sound's list read; the table's
own step and the table's own `stepKeysTaken` timed each tick from outside; no line of src changed for it.
This machine, nothing beside the run.

Print one, the sum of the asks over one take of the keys (the sum of `stepKeysTaken` over the ticks it is
called with a place kept; the ask is in each such tick on the build and in none on the base):

| seed | ticks with the ask | sum on the build | sum on the base | forecast |
|---|---|---|---|---|
| 3 | 28 (101,164 to 101,191) | 22.891 ms | 0.550 ms | 14 to 21 ms; base under 0.5 ms: both MISSED |
| 7 | 28 (72,516 to 72,543) | 18.554 ms | 0.183 ms | holds |
| 12 | 28 (64,888 to 64,915) | 18.292 ms | 0.195 ms | holds |
| 13 | 28 (52,752 to 52,779) | 20.432 ms | 0.183 ms | holds |
| 11 | 10 (39,824 to 39,833) | 5.264 ms | 0.094 ms | 5 to 8 ms: holds |
| 14 | 10 (29,472 to 29,481) | 5.216 ms | 0.094 ms | holds |

A second road to the same sums: the table's whole step summed over the same ticks, build less base, reads
23.631, 19.047, 18.486, 20.778, 5.403 and 5.377 ms (seeds 3, 7, 12, 13, 11, 14), each within 1.3 ms of the
first road's build less base.

Print two, the largest single tick of the table's step with the ask in it:

| seed | largest on the build (tick) | largest on the base over the same ticks | median on the build | median on the base | largest of the 60 ticks before, build | largest of the whole read, build |
|---|---|---|---|---|---|---|
| 3 | 1.583 ms (101,189) | 0.524 ms | 1.022 ms | 0.202 ms | 2.166 ms | 16.934 ms |
| 7 | 1.512 ms (72,534) | 0.235 ms | 0.793 ms | 0.147 ms | 1.867 ms | 28.666 ms |
| 12 | 0.991 ms (64,888) | 0.356 ms | 0.823 ms | 0.160 ms | 2.062 ms | 5.323 ms |
| 13 | 1.556 ms (52,779) | 0.863 ms | 0.916 ms | 0.176 ms | 1.860 ms | 11.731 ms |
| 11 | 0.829 ms (39,824) | 0.238 ms | 0.737 ms | 0.178 ms | 1.332 ms | 4.229 ms |
| 14 | 0.871 ms (29,472) | 0.257 ms | 0.693 ms | 0.157 ms | 1.536 ms | 2.960 ms |

The largest of the six: 1.583 ms. My guess was under 3 ms.

## Prints with no bar

- The asks in a real take: 132 over the six lost nights on the build (28, 28, 10, 28, 28, 10), each a tick of
  his "take the keys" before the way begins; 0 changed the kept place. The 214 of B6108 (4) were read from
  outside on 7ed25e2f by the earlier probe; the 132 are the build's own asks.
- At the place the way goes to, bars 1 and 2, after: a card or the deck at the least 8.4 mm, the felt's edge
  4.8 mm; on seed 14's one ask before: 27.3 mm and 5.7 mm.
- The group's time, 743.7 s against 708.7 s, has the one file more in it; the two runs were hours apart.

## What is NOT claimed, and NOT READ

- That A turns a fault seen in a night: it moves no kept place on any night read.
- A pile standing at the place when the way begins: UNKNOWN by name.
- The cost on a headset; the cost with anything else running; seeds past the eight; browser files.
- Way A over the joined line 0743e0b4: src/scenes/table/keysend.ts is not in 0743e0b4, so A cannot stand there
  alone; it stands on the keys' build under it (10 files of src and tests between 0743e0b4 and 03769158).
- Ways B, C, D and E: not opened.

## Where the logs are

Branch stills/table_builder_twenty, stills/table_builder_twenty/b6108/: keysask.red.on43c4643c.log,
keysask.build.ond1710d18.log, keysplace.build.ond1710d18.log, keysend.build.ond1710d18.log,
cost.base.on43c4643c.log, cost.build.ond1710d18.log, group.d1710d18.log, and tools/ (zz_keysa.test.ts,
run.sh, probe2.sh).
