# Where the dealer's drawn hand is while the keys go: the read, and the forecast of the read after it (B6332 (3))

Read-only on scratch e6404835, rough. No src line and no test line changed; nothing mended. Headset: UNKNOWN.
Words and forecast of the first read: f90c0768, kit/notes/table-keyshand-words.b6332.md.

## Read 1, MEASURED, 10:57:18 to 10:57:54 AM MT, 36 s (forecast 1 min 30 s: miss)

Probe zz_keyshand: lines 1 to 258 of tests/scene.sal.keys-part.test.ts as they stand on e6404835, nights 14 then 3.

| | seed 14 (second form) | forecast | seed 3 (first form) | forecast |
|---|---|---|---|---|
| "take the keys" | 29,472 to 29,500 | so | 101,164 to 101,236 | not written |
| grab, release mark | 29,483, 29,494 | so | 101,193, 101,222 | not written |
| the move's first tick | 29,481 | so | 101,191 | not written |
| touch, let go | 29,501, 29,530 | so | 101,193, 101,222 | not written |
| ticks the drawn keys moved | 16 | 16 | 29 | not written |
| riding | 0 of 30 | 0 of 30 | 30 of 30 | 30 of 30 |
| moved with his hold over 30 mm from them | 16 | 10 to 16 | 11 | 0: MISS |
| the furthest | 263.3 mm, tick 29,510 | 100 to 350 | 41.8 mm, tick 101,194 | not written |
| at the touch, hold from where they lie | 48.0 mm | not written | 42.7 mm (37.2 over, 19.6 from above) | not written |
| his hold's largest step | 385.1 mm, tick 29,472 | not forecast | 31.2 mm, tick 101,172 | not written |
| the probe's row | red at (a), 18 against 4 | so | red at (c) | green: MISS |

The red on seed 3 was not forecast and was mailed to the lead at 10:58:28 AM. Its cause: UNKNOWN. His file's head
says 28.4 mm at the touch on seed 3 on his 6d94b5d7 (STATED). No bar of his is called MET or NOT MET off the probe.

## Read 2, FORECAST, written before it

What: his row itself as it stands on e6404835, no file laid, one test by name:
`npx vitest run --project unit --project nights tests/scene.sal.keys-part.test.ts -t "rough: night.first, seed 3: no tick shows the keys moving with no hand at them"`.
It tells the probe's order (seed 14 first in the file) from the tree.

1. The one test runs and is red at (c), the same as the probe: 11 ticks over 30 mm, the furthest 41.8 mm on tick
   101,194, 42.7 mm at the touch. Why I say so: by the build's rule a drawing is a sum of the world and the tick
   alone, so the night before it in the file should change nothing.
2. If it is green instead, the cause is the order in my probe and the red is the probe's own.
3. About 35 s.

## Read 2, MEASURED, 10:59:41 to 11:00:08 AM MT, 27 s (forecast about 35 s)

His row itself on e6404835, the one test by name, no file laid: 1 failed, 15 skipped by the name. Red at (c), as
forecast in line 1: ticks the drawn keys moved 29, with his hold over 30 mm from them 11, the furthest 41.8 mm on
tick 101,194; at the touch 42.7 mm from where they lie (37.2 mm over them, 19.6 mm from above); riding 30 of 30;
touch 101,193, let go 101,222. So the red is the tree's, not the probe's order.
By file, STATED: src/scenes/sal/built/keys.ts line 24, KEYS_HOLD_OVER_M = 0.008, the hold asked 8 mm over the keys;
the read has it 37.2 mm over them at the touch. Which line lifts it: UNKNOWN.

## Read 3, FORECAST, written before it

What: the same one test by name on the lay 65ae1d7d9 (Sal's builder's eight files laid onto the joined tip
0743e0b4, before any of my three builds of the keys' place: 7ed25e2f, d1710d18, e6404835). It tells whether the
red came with the lay or with a build of mine.

1. Red at (c) on the lay too; at the touch 42.7 mm from where they lie, as on e6404835. Why: my three builds move
   where the keys end, not where they lie staked, and the touch is at where they lie.
2. Ticks with his hold over 30 mm from the moving keys: 9 to 13.
3. If it is green on the lay, the red came with a build of mine, and I read the three one by one.
4. About 30 s.

## Read 3, MEASURED, 11:01:00 to 11:01:27 AM MT, 27 s (forecast about 30 s)

The same one test by name on the lay 65ae1d7d97f42647d200b986abe008945fcfcf78: 1 failed, 15 skipped by the name.
Red at (c), as forecast: ticks the drawn keys moved 29, with his hold over 30 mm from them 10 (forecast 9 to 13),
the furthest 41.8 mm on tick 101,194; at the touch 42.7 mm from where they lie (forecast 42.7), 37.2 mm over them;
riding 30 of 30; the keys' end there (-153.6, -363.0).

So the red came with the lay, before any build of mine: Sal's builder's eight files on the joined tip 0743e0b4.
My three builds change the count by one tick (10 to 11) and no other number of the row read here.
Whose: the row and the part are Sal's builder's. Whether his row is green on his own tree: NOT READ, not chased.
Which line has the hold 37.2 mm over the keys where keys.ts asks 8 mm: UNKNOWN, not chased.
No bar of his is called MET or NOT MET by me; the numbers go to the lead.

Not read: seed 7; film; the other rows of his file; his own tree.

## Read 4, FORECAST, written before it (B6353 (2): read-only, forecast first, on my own scratch, under five minutes)

What: the probe of read 1 (zz_keyshand: lines 1 to 258 of Sal's builder's file as they stand, his sums unchanged,
rough alone) on the other six nights of the second form: seeds 11, 16, 27, 36, 82, 96. On e6404835. One run.
Why: the lead's B6353 (3) has the keys going "with no hand at them" on the nights of the second form; I measured
that on seed 14 alone.

1. On 6 of 6: the drawn keys moved on 16 ticks; riding 0 of 30.
2. On 6 of 6: his hold over 30 mm from the moving keys on 16 of 16 ticks; the furthest 200 to 330 mm
   (seed 14: 263.3 mm).
3. On 6 of 6: the probe's row red first at "(a) the touch within 4 ticks of the grab mark", 18 against 4.
4. On 6 of 6: his hold's largest step 300 to 450 mm, on the tick "take the keys" begins (seed 14: 385.1 mm).
5. About 1 min 15 s.
No bar of his is called MET or NOT MET by me off the probe.
