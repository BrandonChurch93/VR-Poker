# B7760 3, on paper, pushed BEFORE a line is typed. Nothing named, offered or laid. No bar MET.
Reads (named on 45.216 first): src/scenes/table/cards.ts l.83 to l.87, l.122 to l.200, l.336 to l.368; src/scenes/table/things.ts l.628 to l.662, l.1163 to l.1193; src/scenes/table/money.ts l.149 to l.158, l.193 to l.275 (on 7892833d; the same lines as bad9bef0 up to l.259); tests/table.potfree.test.ts l.44 to l.66; config/showcase.json l.640 (tickHz 60, by a grep); my own paper (a typecheck's seconds); package.json l.69.

## (i) the order inside one tick, by file
cards.ts l.353, l.354: stepPaths goes `for (const t of things.list)`. l.363 reads where t is at the tick; l.364, l.365: if its way is done, layAt lays it AT ONCE, inside the loop.
things.ts layAt l.1163: l.1184 `t.data.path = false`, l.1187 `t.where = … "table"`, l.1191 its height = the ground + pileUnder(things.list, t) + its half. pileUnderAt (l.628 on) leaves out a thing still on its way (l.652: `g.data?.path && !standsYet(g)`) and one not on the table or floor; it reads one that lies.
SO: of two stacks ending on one count over one place, the one EARLIER IN things.list is laid first and is read as lying when the later one is laid in the same tick. The file does say it (l.354 with l.365, l.1184, l.652).
DOES MY LEAST CHANGE REST ON IT: YES. Among equal pathEnd it must keep the list's order. `coming` is filled in the list's order and Array.prototype.sort is stable by the language (ES2019 on), so it does; it rests on that. NOT READ: the build's target.
A LIMIT FOUND BY FILE, said before the start: the piece being placed is not in the heap (l.230, `g === t`) and has no way yet (toPot l.270, l.271: the place first, then startPath), so its own pathEnd is not known to freePotPlace. A heap stack that ends AFTER the piece (sent before it with a longer delay: pushToPot l.155 gives the n-th of a man n * 3 ticks, and potfree's push, l.49 to l.52, sends three men on one tick) is read as if the piece were not under it. The change reads the heap's stacks true among themselves; it does not read them true against the piece being placed.

## (ii) the least change, line by line (money.ts alone, 6 in, 2 out; on bad9bef0)
l.15 OUT  import { holdPointOf, startPath } from "./cards";
l.15 IN   import { holdPointOf, pathEnd, startPath } from "./cards";
before l.229 IN   const coming: Thing[] = [];
l.235 OUT     heap.push({ g: at, o: footprintOf(at), lv: onWay ? levelAt(at.p[0], at.p[2]) : Math.round((g.p[1] - TABLE.feltY) / STACK.size[1] + 0.5) });
l.235 IN      if (onWay) coming.push(at);
      IN      else heap.push({ g: at, o: footprintOf(at), lv: Math.round((g.p[1] - TABLE.feltY) / STACK.size[1] + 0.5) });
after l.236 IN   coming.sort((a, b) => pathEnd(a) - pathEnd(b));
            IN   for (const at of coming) heap.push({ g: at, o: footprintOf(at), lv: levelAt(at.p[0], at.p[2]) });
Nothing else: no comment, no other file. (l.233's copy `{ ...g, … }` keeps g.data, so pathEnd reads pathT0, pathFly, pathSlide of the stack itself: cards.ts l.171.)

FORECAST FOR POTFREE, ROW BY ROW, on bad9bef0 with those lines (NO pass in it). By sum6 (kit/notes/b7760/sum6.py.txt, sum6.out.txt). ASSUMED in the sum, so each line is WEAK: every fly is the same count of ticks (cards.ts l.84: least 0.22 s = 13 ticks at 60; a way over 0.47 m is longer and can change the order), so the 15 end in the order (n-th of each man, then the list).
  H1 row 1 (l.76, l.91): RED. Piece 3 (stack.Donnie.10), from potPlace(3), 0.05870226826344990 m. (Places by sum: 0, 1, 2, 4, 6, 9, 12, 14, 17, 18, 13, 22, 30, 31, 39.)
  H2 row 2 (the heap's first 60 places asked for a stack): NOT RED.
  H3 row 3 (the fifteen pushed: none nearer than 3 mm to a card, no two to one place): NOT RED.
  H4 row 4 (the keys staked, 45 stacks): NOT RED; the WEAKEST, no sum of it.
  H5 row 5 (his stack at (0, 0.09), his own; l.180): NOT RED; least gap 6.7 mm, none by the fall-back.
  H6 row 6 ((0, 0.09), taken): NOT RED; 6.7 mm.
  H7 row 7 ((0.11, 0.045), his own): NOT RED; 3.7 mm, none by the fall-back. (On bad9bef0 this row was RED at 0.0 mm.)
  H8 row 8 ((0.11, 0.045), taken): NOT RED; 3.7 mm. (On bad9bef0 RED at 0.0 mm.)
  H9 the file: 1 failed of 8, exit 1; under 10 s; it loads.
  H10 the typecheck (npx tsc --noEmit): exit 0; under 10 s (MEASURED before: 5.64 s on fe5aba7b, 4.52 s on c3d3f898).
WHAT NO TEST OF POTFREE READS, by the same sum (WEAK, the same assumption; a lander one level over the highest lying stack whose footprint holds its middle): as the 15 of row 1 come to lie, pairs crossing at one level: today's rule 13 (6 levels); the form as typed 7 (7 levels); with the change 11 (5 levels). His stack at (0, 0.09): typed 4, with the change 7; at (0.11, 0.045): typed 14, with the change 13. So by my sum the change does NOT bring the pairs to 0 where three men send on one tick: the limit of (i).

## (iii) in words, not typed: what l.91 would have to read
For a laying that moves a piece for its level, l.91 cannot ask for one place; it would have to ask four things, each reckoned in the test without the table's call:
  1. WHERE: each piece lies within 1e-9 m of SOME place of the heap's own order, potPlace(j), with j no lower than its own count n0 + k; no two pieces at one j; each 3 mm clear of the two cards (as l.87 reads today).
  2. WHY IT PASSED: every place from its own up to the one it took has a reason the test can name: a piece sent before holds it, or a stack there is nearer than 3 mm to a card, or a stack there would cross a pot stack that comes to lie at its level or higher. A place passed with no such reason is RED. (This keeps the heap from wandering; l.94's count of pieces at their own place can stay.)
  3. THE CROSSING PAIR, read after every piece lies, from the things as they lie: of any two pot stacks whose heights differ by less than one stack's thickness, the outlines do not cross (gap over 0). One crossing pair is RED. This is the line that goes red where the laying fails, whatever the order of the list or of arrival.
  4. HELD FROM BELOW: each piece above the felt has under its middle a stack one level lower. (Without it the height-alone laying of 5 (i) (b) would pass 1 and 3.)
The reasons of 2 must be read at the levels the stacks COME TO LIE at, not as freePotPlace reads them, or the test repeats the table's own sum.
