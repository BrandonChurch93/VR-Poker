# Way A asked once: what a take would cost, and what it would cure (B6209 (5)). A paper; no build.

Dec 11, 2026, table_builder_twenty. Scratch only: way A (d1710d18) rests on scratch by name, named, offered
and placed to no one. Headset: UNKNOWN against every ms below; the ms are Node's on this machine, nothing
beside. No bar is set on the cost.

## What way A does now (by file, d1710d18, src/scenes/table/keysend.ts, `stepKeysTaken`)

On every tick the dealer does "take the keys" with a place kept, until the way begins (the tick two before
his grab mark), the search of keys_lost is asked again and THE ANSWER NEARER HIS POINT IS KEPT. So the place
the way goes to is the nearest answer of all the ticks asked, not the answer of the last tick. Asks in a real
take: 28 (a take 72 ticks long) or 10 (a take 28 long), MEASURED on six lost nights.

## The cost by sum, from the kept prints (kit/notes/table-keysa-read.b6108.md)

One ask, as the build's sum less the base's over the asks of one take:

| seed | asks | build less base | one ask |
|---|---|---|---|
| 3 | 28 | 22.341 ms | 0.798 ms |
| 7 | 28 | 18.371 ms | 0.656 ms |
| 12 | 28 | 18.097 ms | 0.646 ms |
| 13 | 28 | 20.249 ms | 0.723 ms |
| 11 | 10 | 5.170 ms | 0.517 ms |
| 14 | 10 | 5.122 ms | 0.512 ms |

A second road: the median of one tick of `stepKeysTaken` on the build was 0.501 to 0.763 ms, the largest
single tick 1.318 ms.

So asked once, a take costs one ask: about 0.5 to 0.8 ms, 1.3 ms at the most seen, against 18.1 to 22.3 ms
and 5.1 to 5.2 ms now. That is about a twenty-eighth and a tenth.

What does not fall: the worst single tick. The 1.583 ms (against 0.863 ms on the base) is one tick with one
ask in it, and a take asked once still has one such tick. Beside it from the same prints: the largest tick of
the table's step in the 60 ticks before the take, with no ask in it, was 1.332 to 2.166 ms on the six nights,
and the largest of the whole read 2.960 to 28.666 ms.

## Three places for the one ask

1. On the take's first tick. By file `stepKeysTaken` keeps no mark of the take's first tick: it would need a
   word written on the keys or a read of the man's own `actionSince`. What it cures hangs on the tick the
   made-up ask's place comes free (the read below).
2. Only when a thing stands within reach of the kept place. By file a one-place read exists (`freeBesideStanding`
   with `askedOnly`, letgo.ts; `freePlaceNear` takes a tally). It answers "is the kept place still free",
   which is the row that is UNKNOWN by name (a pile standing at the place). It does NOT cure the made-up ask:
   there the kept place is free and stands aside, 46.0 mm from his point, and the usual place, 8.0 mm from his
   point, is the one to ask for. And a card or the deck lies 8.4 mm from the keys' outline at the usual place
   on every night read, so a reach of 8.4 mm or more fires on every tick. The cost of the one-place read is
   in no kept print: NOT READ.
3. Mine, not the lead's: on the tick the way begins. The function knows that tick already (the line
   `tick < grab - LEAVES_AFTER_TICKS`), so the 8 lines of the ask would stand under that line and no word
   is added. It gives way A's place wherever the answer of the last tick is the nearest of the take. Where
   they differ, way A keeps an earlier, nearer place that the last tick's search no longer gives.

On the six lost nights all 132 asks gave the kept place (0 changed), so all three give way A's place there.

## The one read that is missing, and its forecast (written before the run)

Seed 14, as if keys_lost on tick 6,000: on which tick does an ask made afresh first answer the usual place
(-83.0, -459.5) and not (-119.9, -450.1)? The probe (tools/zz_once in stills) steps the night as
tests/table.keysask.test.ts does and asks afresh, on a new copy, on every world tick 6,000 to 6,060. No line
of src is changed; about 15 seconds; on this commit, clean.

The takes of the test: his action 2 ticks after and 72 long asks first on world tick 6,003 and its way
begins on 6,030; 42 after and 28 long asks first on 6,043 and its way begins on 6,052.

Forecast:
- world tick 6,000: (-119.9, -450.1), 46.0 mm from his point.
- the answer turns to (-83.0, -459.5), 8.0 mm from his point, on one tick T and stays so to 6,060.
  T lies between 6,001 and 6,030 (way A's two ways both moved, so both takes saw the usual place).
  My guess: T is after 6,003, so an ask on the first tick of the early take would NOT cure it, and an ask on
  the first tick of the late take (6,043) would.
- at 6,030 and at 6,052 the answer is the usual place, so place 3 gives way A's place on both ways.
- what stands in the usual place on tick 6,000 is a thing on a path (a card of a deal or money on its way).
- one ask 0.4 to 1.5 ms.

## The read (run on 006fe78f6c10b9f2c5578be6adfb6e6c85b57665, clean, 6:26:59 to 6:27:04 AM MT, nothing beside)

Misses first. Two points of the forecast MISSED:
- I forecast one turn of the answer. MEASURED: seven places on the eight ticks 6,000 to 6,007, then the
  usual place.
- I forecast one ask at 0.4 to 1.5 ms. MEASURED: 0.493 to 1.727 ms over 61 asks, median 0.577 ms (the
  largest on tick 6,007).

| world tick | the answer of an ask made afresh | from his point | nearest thing to the keys' outline at the usual place |
|---|---|---|---|
| 6,000 | (-119.9, -450.1) | 46.0 mm | card.10, 0.0 mm, on a path to the discards |
| 6,001 | (-122.5, -448.1) | 49.0 mm | card.10, 0.0 mm |
| 6,002 | (-124.9, -449.6) | 51.0 mm | card.10, 0.0 mm |
| 6,003 | (-127.4, -447.2) | 54.0 mm | card.10, 0.0 mm |
| 6,004 and 6,005 | (-129.5, -447.1) | 56.0 mm | card.10, 0.0 mm |
| 6,006 | (-124.9, -449.6) | 51.0 mm | card.19, 0.0 mm, on a path to the discards |
| 6,007 | (-108.5, -454.0) | 34.0 mm | card.19, 6.6 mm |
| 6,008 to 6,060 | (-83.0, -459.5) | 8.0 mm | card.0, 8.4 mm, in the deck |

Held: T is 6,008, between 6,001 and 6,030 and after 6,003; the usual place at 6,030, 6,043 and 6,052; the
thing in the way is on a path (two cards on their way to the discards, one after the other).

What follows, by sum from this read (nothing built):
- Place 1, the take's first tick. The early take asks on 6,003 and gets a place 54.0 mm from his point,
  farther than the kept 46.0 mm, so the kept place stays: 36.8 mm from money, NOT cured. The late take asks
  on 6,043 and gets the usual place: cured. One of the two made-up ways.
- Place 3, the tick the way begins (6,030 and 6,052): the usual place on both: both cured, the same place
  as way A's.
- Place 2: as written above, it does not ask for the usual place.

Not read: the money's distance at the six places of ticks 6,001 to 6,007; any night but seed 14; any of the
three places as a build. Log and probe: stills/table_builder_twenty/b6209/.
