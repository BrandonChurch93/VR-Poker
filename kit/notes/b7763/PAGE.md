# B7763 3, on paper, pushed BEFORE a line is typed. Nothing named, offered or laid. No bar MET.
Reads (named on 45.224 first): src/scenes/table/cards.ts l.95 to l.170, l.250 to l.254; src/scenes/table/handsteps.ts l.341 to l.349 (unstampMove, a table file); src/scenes/table/things.ts l.1080 to l.1084 (wake); src/scenes/table/money.ts l.203 to l.225, l.273 to l.280; tests/table.potfree.test.ts l.1 to l.66, l.150 to l.185; vite.config.ts l.326 to l.328 (unit takes tests/**/*.test.ts; not edited); my sums.
SLIP SAID: I read tsconfig.json by a grep (target, strict, include) before naming it. What it says: target ES2022 (so the sort is stable by the language: the NOT READ of 45.217 (i) is read now); include holds tests, so tsc reads the new file too.

## (i) the fewest lines: freePotPlace knows the count the piece itself would end at each place it asks
BY FILE: startPath (cards.ts l.100) writes only into the thing it is given: t.data keys, t.heldBy, t.v, t.w, t.where; unstampMove (handsteps.ts l.341) and dropHomeWay (cards.ts l.250) delete keys of t.data; wake (things.ts l.1080) sets t.asleep and t.data.rest. Given a COPY of the piece with a copy of its data, it starts nothing on the table and its own reckoning (l.121 to l.137, the slide or the short flight, the delay) is used as it stands, not written a second time. pathEnd (l.171) of the copy is the count.
THE LINES: money.ts alone, on 944c0163: 21 in, 7 out (kit/notes/b7763/lines.diff.txt, the whole diff; made on a copy outside the tree). cards.ts is not touched.
  freePotPlace takes a fourth, optional `end?: (place) => number` (1 in, 1 out). With none (tests/table.potfree l.107 asks so) it reads as on 944c0163.
  `coming` keeps each stack with its end: pathEnd(g) + i * 1e-6, i its place in things.list, so two that end on one count go by the list without leaning on the sort (4 in, 4 out); `const lain = heap.length;` before the stacks on their way are pushed (1 in); their push (1 in, 1 out).
  crossesAtItsLevel, 9 in, when `end` is given: e = end(place) + the piece's own place in the list * 1e-6; the heap's stacks that lie or end before e keep their levels; the piece is levelled over them; each stack that ends after it is levelled again in its order; the place crosses if the piece, or a stack that ends after it, lies at one level with a stack before it and their outlines cross (gap 0 or under).
  toPot (5 in, 1 out): it gives freePotPlace the call: a copy of the piece, startPath on the copy to the place asked with toPot's own tick, clock and delay, pathEnd of the copy.
NOT IN THESE LINES: the pass of 7892833d; any change to the fall-back.
FORECAST FOR POTFREE, ROW BY ROW, on the sixteenth tree (944c0163 with these lines and the new file). By sum9 (kit/notes/b7763/sum9.py.txt, sum9.out.txt: as these lines read it, only the pairs of the piece and of the stacks ending after it are asked). WEAK: the sum assumes the 15 end in the order (the n-th of each man, then the list); the table reads the real counts.
  K1 row 1 l.91: RED, piece 3 (stack.Donnie.10), 0.05870226826344990 m.
  K2 row 2 (60 places asked, no `end` given): NOT RED, least 5.5 mm as on 944c0163.
  K3 row 3 (fifteen pushed): NOT RED.
  K4 row 4 (the keys, 45 stacks): NOT RED; the weakest, no sum of it.
  K5, K6 rows 5, 6 ((0, 0.09)): NOT RED; least 6.7 mm.
  K7 row 7 ((0.11, 0.045), his own): RED at l.180; least gap 0.0 mm (by sum stack.Sal.14; pieces 6 and 10 go by the fall-back).
  K8 row 8 ((0.11, 0.045), taken): NOT RED; 3.7 mm.
  K9 the file: 2 failed of 8, exit 1, under 10 s.
  K10 tsc: exit 0, under 10 s; WEAK (new lines and a new file, read by tsc for the first time).

## (ii) the new test file of no record: tests/table.potpairs.test.ts, 79 lines (kit/notes/b7763/potpairs.test.ts.txt, the whole file)
l.1 to l.6 what it is: scratch, of no record, not a bar; it counts and prints. l.7 to l.12 imports (those of potfree it needs). l.14 to l.37: clock, MEN, setUp, layHis: potfree's l.33 to l.47 and l.57 to l.65, word for word.
levelOf: round((p.y - half - the ground's y) / (2 * half)) + 1. crosses(a, b): one level and gapBetween(footprintOf(a), footprintOf(b)) <= 0. pairsOf(list): the pairs of a list that cross.
Five rows: nothing in the ring; his stack at (0, 0.09), his own, taken; at (0.11, 0.045), his own, taken. Each: setUp(7), step 5, his stack laid (and taken) and put in `lying`; the three men push five each on one tick (potfree's push); then tick by tick: each piece whose way has ended and is not yet in `lying` adds the count of lying stacks it crosses to `asTheyCome` and joins `lying`; after all lie, 30 ticks more; it prints asTheyCome, pairsOf(lying), the levels and mm. It expects only: 15 sent, none on its way after 600 ticks, his stack taken where asked.
FORECAST OF EACH COUNT (as they come / after all lie), by sum9, WEAK as above and by one thing more: my sum lays a lander one level over the highest lying stack whose footprint holds its middle, the table by pileUnder (things.ts l.628 on):
  P1 nothing in the ring: 0 / 0; 8 levels, 48 mm.
  P2 (0, 0.09), his own: 0 / 0; 11 levels, 66 mm.
  P3 (0, 0.09), taken: 0 / 0; 11 levels.
  P4 (0.11, 0.045), his own: 3 / 3; 9 levels, 54 mm. (My sum7 said 10: it asked every pair at each place, so after the first fall-back no place was free; these lines ask only the piece's pairs and those after it. SAID against B7763's "0, 0, 0, 0 and 10".)
  P5 (0.11, 0.045), taken: 0 / 0; 10 levels, 60 mm.
  P6 the file: 5 passed of 5, exit 0, under 10 s.

## (iii) the fourth row of l.180, by sum (sum8, sum9; kit/notes/b7763/)
WHY THE 97 RUN OUT: of the heap's places 0 to 96, 72 are 3 mm clear of the cards and 51 of those 3 mm clear of his stack at (0.11, 0.045); every middle lies within 93.5 mm of the pot's middle, however far the count goes (places 0 to 799 the same 93.5 mm). The 15 need places that cross nothing at their level among those 51.
WHAT MORE PLACES GIVE, by sum9 (the reading of (i)): to 200 on, piece 10 alone goes by the fall-back, least gap 3.7 mm, 1 pair; to 400 on, none by the fall-back, least gap 3.7 mm, 0 pairs, 11 levels, 66 mm, the highest place 277. (potfree l.181 reads a piece's place among potPlace(0) to potPlace(139): a place over 139 is RED there, a test of record.)
WHAT THE FALL-BACK WOULD NEED so that no stack is sent into another's outline or the keys': BY FILE the fall-back (money.ts l.260 to l.265 on bad9bef0) reads `held` and the cards alone, not notTheHeaps (his stack, the keys) and not the heap's stacks; I find that as the second table's builder does. It would need (1) to go on asking places by the full rule past 96 before it gives up (by sum to 277 in this row), and (2) where it still gives up, to keep the 3 mm from what lies in the ring. With the keys staked so that NO place of the heap is free of them (potfree row 4's own words) no place of potPlace's 93.5 mm can serve: the place would have to come from outside the heap's own places, or the piece be laid higher, and neither is freePotPlace's to give as it stands. NOT CAST: the keys' row (no sum of the keys' outline).
