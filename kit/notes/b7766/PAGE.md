# B7766 3 (i), (ii), (iii): ON PAPER BEFORE A LINE IS TYPED

Reads made, reading only, on 1cf87805 (all named at 45.230 and 45.231): src/scenes/table/money.ts; kinds.ts l.51; landing.ts l.75, l.162 to l.164, l.318; layout.ts l.54, l.188; tests/table.potfree.test.ts; tests/table.potpairs.test.ts; my sums.
SLIP SAID: 45.231 and my mails name potfree "l.181" and "l.183"; the file holds the 140 places at l.182 and the bar "was sent to a place of the heap" at l.184.

## (i) THE LINES, src/scenes/table/money.ts alone, 4 in, 3 out (lines.diff.txt)
1. l.163 `const HEAP_TRIES = 96;` becomes `const HEAP_TRIES = 400;`. One number serves three reads: the list of the heap's places (l.200), the place-seeking by the full rule (l.270) and the fall-back (l.275). The full rule (`free`: the level reading of 3 (i) of B7763, 3 mm from what lies in the ring, 3 mm from the two cards) is so asked for places n to n + 400 before it gives up.
2. l.275 `for (let k = n; k <= n + HEAP_TRIES; k++) {` becomes `for (const ring of [true, false]) for (let k = n; k <= n + HEAP_TRIES; k++) {`: the fall-back is walked twice.
3. l.277 `if (!held(place) && offTheCards(outlineAt(place))) return place;` becomes two lines: `const outline = outlineAt(place);` and `if (!held(place) && offTheCards(outline) && !(ring && notTheHeaps.some((other) => gapBetween(outline, other) < REST_CLEAR_M))) return place;`. The first walk takes the first place not held, 3 mm off the cards AND 3 mm off what lies in the ring; only where there is none the second walk is today's (not held, off the cards); then `first`, as today.
No other file. cards.ts, things.ts, the tests: not touched. No pass, no change to the levels.

THE LIMIT I WOULD SET: 400 places past the n-th. REASON, by sum (sum12): from the 27th place on every place lies 93.5 mm from the pot's middle (0.018 * sqrt(n) reaches the bound less half a stack's width at n = 27), so asking on adds no mm, only another angle and turn on the one circle. The row at (0.11, 0.045), his own, needs 267 past the n-th (the highest place 277); the keys' row needs 274 (the highest place 318); under those one piece goes by the fall-back (1 pair, 2 pairs). 400 leaves 126 over the greater need. ASKS A PIECE: at most 401 by the full rule, then at most 401 and 401 in the fall-back's two walks. At 300 and at 600 the sum's rows are the same as at 400.
WHAT IT COSTS, by file: tests/table.potfree.test.ts l.182 reads the heap's places 0 to 139 alone, so a piece sent past place 139 is RED at l.184 in l.180's rows.

## (iii) THE KEYS' ROW BY SUM (sum11, sum12), weak
The keys: kinds.ts l.51, a disc 0.09 across; its outline 16 sides drawn round the circle (landing.ts l.75, l.164), at the pot's middle; they are no money (potOf does not count them; they are what lies in the ring, 3 mm).
PLACES FREE with the keys staked (3 mm off the cards and 3 mm off the keys): 10 of places 0 to 96 (72 are off the cards); 15 of 0 to 139; 66 of 0 to 400; 73 of 0 to 444.
45 stacks in three pushes of 15, each after the last lies, ends assumed (the n-th of each man, then the list):
  today's 96, today's fall-back: 31 of 45 by the fall-back, least gap to the keys 0.0 mm, 23 pairs, 12 levels, highest place 133.
  96 with the fall-back of (i): 3 by its first walk, 30 by today's; 27 pairs; 0.0 mm.
  400 with (i): 0 by the fall-back; the highest place 318; 35 places past 96, 30 past 139; 0 pairs; least gap to the keys 3.1 mm; 35 levels, 210 mm.
FOUND BY SUM: with the keys staked 66 places must take 45 stacks with no two crossing at one level, and the heap stands 35 levels, 210 mm.

## (ii) THE FORECAST for the seventeenth tree (not to be re-worded)
potfree (tests/table.potfree.test.ts), 8 rows:
 J1 row 1: RED at l.91, piece 3 (stack.Donnie.10), 0.0587022682634499 (as on 1cf87805).
 J2 row 2 (60 places asked): NOT RED; least gap 5.5 mm.
 J3 row 3: NOT RED.
 J4 row 4 (the keys, 45 stacks): NOT RED (it reads the cards' 3 mm alone). The weakest: the sum's ends are assumed and the keys' own settling is not in it. Its printed least gap: NOT FORECAST.
 J5, J6 rows at (0, 0.09): NOT RED; least gap 6.7 mm.
 J7 row at (0.11, 0.045), his own: NOT RED at l.180 (least gap 3.7 mm); RED at l.184: "stack.Sal.14 was sent to a place of the heap" (by sum place 277, piece 10).
 J8 row at (0.11, 0.045), taken: NOT RED; least gap 3.7 mm.
 J9 2 failed of 8, exit 1, under 10 s.
 J10 tsc exit 0, under 10 s.
the new file (tests/table.potpairs.test.ts), as the fifteen come to lie / after all lie; levels:
 Q1 nothing in the ring 0 / 0; 8 levels, 48 mm.
 Q2 (0, 0.09), his own 0 / 0; 11.
 Q3 (0, 0.09), taken 0 / 0; 11.
 Q4 (0.11, 0.045), his own 0 / 0; 11 levels, 66 mm.
 Q5 (0.11, 0.045), taken 0 / 0; 10.
 Q6 5 passed of 5, exit 0, under 10 s.
NOT READ BY THESE STARTS, said before: by sum no row of the two files reaches the fall-back at 400, so its new line is typed and type-checked, not run. The new file has no row with the keys.
ANOTHER ROAD: sum11 at 96 with today's fall-back gives for the row (0.11, 0.045), his own: 2 by the fall-back, 3 pairs, 9 levels, 0.0 mm; the print of 1cf87805 reads 3 / 3, 9 levels, 0.0 mm.
A sum calls no bar MET. Nothing named, offered or laid.
