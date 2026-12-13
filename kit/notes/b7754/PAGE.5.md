# B7754 5 and 6, on paper. Nothing typed. Nothing named, offered or laid. No bar MET.
Reads (named on 45.213 first): tests/table.potfree.test.ts l.76 to l.95; src/scenes/table/money.ts on 7892833d; src/scenes/table/cards.ts l.122 to l.200, l.358 to l.368; my sums (sum4, sum5: one fill, seed 1987, in the order laid). The loop's own files.

## 5 (i) l.91
AS IT STANDS (tests/table.potfree.test.ts, row 1, l.76 to l.95; setUp(7), n0 = 0, 15 pieces):
  l.86  let at0 = Math.max(next, n0 + k);
  l.87  while (fromTheCards(n.things, sent[k]!, potPlace(at0)) < REST_CLEAR_M) at0++;
  l.88  next = at0 + 1;
  l.90  const place = potPlace(at0).at;
  l.91  expect(Math.hypot(at[0] - place[0], at[1] - place[1]), `piece ${k} …`).toBeLessThan(1e-9);
WHAT IT ASKS OF THE POT: each of the 15, in the order sent, lies within 1e-9 m in x and z of the heap's next place in the heap's own order; a place is passed over for ONE reason only, the piece there would be nearer than 3 mm to the ranking card or the house card (l.87). It reads x and z alone: not the height, not the yaw. So l.91 gives all 15 places in the flat; no place is left to choose.
WHY THE FORM WITH THE PASS STILL TURNS IT RED (money.ts on 7892833d): the form's own loop comes first (l.255, l.256 to l.259) and returns the first place free AT ITS LEVEL (free, l.247 to l.252; l.249 the crossing). The pass (l.261 to l.264) is reached only where none of the 97 is free at its level. In row 1 piece 4 finds place 6 free at its level, so l.258 returns it and the pass is never reached. MEASURED (the start, 45.213): piece 4 (stack.Donnie.11), 0.03629091841339233 m, the same number as on bad9bef0.
CAN ANY LAYING BY LEVELS KEEP IT AS IT STANDS:
  (a) a laying that sends a piece to another place for its level: NO. By sum (sum5, rule "old", 15 pieces) today's 15 places hold 12 pairs that cross at one level, 7 levels, 42 mm; to part one pair by place moves a piece off l.90's place, and l.91 is RED at it.
  (b) a laying that keeps every place and gives the HEIGHT alone (a piece lies one level over every heap stack its outline crosses, not only over what holds its middle; sum5 rule "H"): l.91 is kept by sum (the 15 places are today's: 4 of 15 not their own, the kept print's "11 … 4"); 0 pairs cross; 15 pieces 12 levels, 72 mm (today 7, 42 mm); 34 pieces 21 levels, 126 mm (today 11, 66 mm; the form 22, 132 mm). BUT by the same sum 7 of the 14 above level 1 (21 of 33 for the 34) have no stack one level under that holds the middle; the share of the lander's face over stacks one level under: least 5.6 %, median 9.3 % (34: least 0.8 %, median 12.4 %). And the height is not freePotPlace's to give: the lander is given it on the tick it arrives (cards.ts l.198 to l.200, layAt l.365). NOT typed, NOT a way.
  (c) turning a piece at its own place (l.91 does not read the yaw): NOT CAST.
  So by file and by my two sums: l.91 as it stands keeps a laying by levels only where the laying moves no piece in the flat.

## 5 (ii) the second table's cause, by file
FOUND AS HE SAYS, and one thing more. money.ts l.229 goes by things.list; l.235 pushes each stack as it comes, lain or on its way; a stack on its way gets lv = levelAt(its to-place) (l.228), which reads only what is in `heap` so far. A holder later in the list is not counted, the stack is read too low; l.239 (`h.lv >= lv`) then leaves it out, and a place that crosses it is called free. THE THING MORE: the holder not yet counted can be a stack that already LIES (lain and on-way go in by the one loop), not only one on its way. My sum4 said the same of the order (45.207 (ii): levels in list order; piece 4, not piece 3).
THE ORDER THEY COME TO LIE IN, by file: the lander lies on what is under its place on the tick it arrives (cards.ts l.198 to l.200; layAt l.365); the tick is pathEnd(t) = pathT0 + pathFly + pathSlide (cards.ts l.171, exported). NOT READ: the order inside one tick.
THE LEAST CHANGE (NOT TYPED), money.ts alone, 6 in, 2 out:
  l.15   import { holdPointOf, pathEnd, startPath } from "./cards";            (1 in, 1 out)
  +      const coming: Thing[] = [];                                           (before l.229)
  l.235  if (onWay) coming.push(at); else heap.push({ g: at, o: footprintOf(at), lv: Math.round(…) });   (1 in, 1 out)
  +      coming.sort((a, b) => pathEnd(a) - pathEnd(b));                       (after l.236)
  +      for (const at of coming) heap.push({ g: at, o: footprintOf(at), lv: levelAt(at.p[0], at.p[2]) });
  (the spread at l.233 keeps g.data, so pathEnd reads the copy; the sort keeps the list's order at one tick.) One line more if the three are to be counted apart.
FORECAST BY TEST (on 7892833d with it; no start asked):
  potfree l.91 RED still. Which piece: by sum4 with levels in the order sent, piece 3 (stack.Donnie.10), place 4 for 3, 0.05870226826344990 m; WEAK: my sum holds no pathEnd, the order of arrival of the 15 is UNKNOWN to it.
  potfree l.180, four rows: NOT RED (a piece comes within 3 mm of his stack only by the fall-back; with the pass that is reached only where no place is free by today's rule).
  potfree's other three rows and the other six files: NOT RED, WEAK.
  The night's 34 at count 14900 (his 27 levels, 162 mm, 3 pairs; then 22, 132 mm, 0): NOT CAST by me on the night. MY OWN FILL of 34 in the order laid, each read at the level it lies at (sum5, rule "H2"): 22 levels, 132 mm, 0 pairs, 29 of 34 not at their own place, highest place 75. The two sums agree in 22, 132 and 0.

## 5 (iii) item 8 of B7746
ON PAPER at 45.211 (8407de8e0fe36f13f250ddca1951130267ff087c, kit/notes/b7746/PAGE.8.md). The hold: least mend held typed and run is W1 (796aa9b7 on 0743e0b4): 115 in, 8 out in 4 table files (money.ts 91/7, handsteps.ts 16/0, cards.ts 5/0, index.ts 3/1), a test of 225 lines; it needs the men's numbers; on scratch 0 red of 112 with the switch empty, 4 red of 112 with it (all men.reach l.186, l.196). The wrist's 72.7 mm: only on trial trees c3d3f898, d8ea58d1 (0743e0b4: 54.2 mm; 07307998 UNKNOWN); the one-line mend is the men's reach.ts l.1,006, not mine; none in a table file. Both FOUND, NOT MENDED.

## 6 the loop's 407, by its log
/dev/shm/b7683/beat2.sh throws away the push's stderr (l.12, `2>/dev/null`); the one line that reaches the network with its stderr kept is l.9: `git -c gc.auto=0 fetch -q --filter=blob:none origin agent/blender-table-beat`. So the 407 was TO THE FETCH of agent/blender-table-beat. beat2.out: 8 lines, each "fatal: unable to access 'https://github.com/BrandonChurch93/VR-Poker.git/': CONNECT tunnel failed, response 407"; last written 11:10:29 AM. 8 = 2 tries at each of beats 15, 16, 17, 18. No cause named beyond the print.
THE LOOP'S OWN BEAT DOES NOT GO AGAIN: the loop has ENDED by its own count (18 of 18, then its last 900 s): processes 0 (MEASURED 11:28 AM). Its log ends at beat 14 by the loop (36fd6139…, 10:10:20 AM) and 15 by hand. Not stopped by me, not started again. The beat is by hand on the paper branch.
