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
