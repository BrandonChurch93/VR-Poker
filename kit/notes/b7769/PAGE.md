# B7769 3: FORM B CAST, by file and by sum. No start; no line typed; no eighteenth tree

Reads made, reading only (named at 45.239): src/scenes/table/things.ts l.628 to l.700, l.1155 to l.1195; cards.ts l.100 to l.140, l.158, l.166, l.171, l.350 to l.368; money.ts on 8f1ae744 l.147 to l.159, and the same file as it stands on 07307998 (the joined top, held here; no fetch) l.11 to l.15, l.149 to l.158, l.252 to l.259; a grep of "delayTicks", "pathEnd", "waitsWith" over src/scenes/table/*.ts (it printed lines of bought.ts, cards.ts, money.ts, onmove.ts, queries.ts, warm.ts). No file of the men's, the hands', the shop's or the heads' was opened.

ON THE LEAD'S READ (B7769 2): right, with two marks. FORM A's 0 pairs is MEASURED for the counting file's five rows of fifteen alone; past them it is a sum. FORM B's "11 levels for the fifteen" is a sum over orders the table does not make today (2 of 200,000 drawn).
SLIP SAID, a word of mine: my mail of 12:06:03 PM gives for the keys' row "today, 31 by the fall-back, 23 pairs, 12 levels". That row is the reading of 1cf87805 at 96 places with today's fall-back, not the joined top's rule. Today's rule by sum is below: 30 by the fall-back, 29 pairs, 13 levels.

## (i) BY FILE
WHAT SETS THE LEVEL: a stack is laid when its way is done: cards.ts stepPaths l.354, l.364, l.365 (layAt). things.ts layAt l.1163 sets its height at l.1191: the ground's height + pileUnder + half its own. pileUnderAt (l.628) reads every flat thing that LIES (l.652: not held, not on a way unless it stands yet, on the table or floor): the highest whose footprint holds the point (x, z), the stack's MIDDLE (l.668). So: one level over the highest lain flat thing that holds its middle. A stack on its way holds up nothing (l.652). The outline is not read: a stack whose outline crosses a lain one that does not hold its middle comes to lie at that one's level.
CAN THE ORDER BE SET WITHOUT MOVING WHERE A PIECE IS SENT: yes, by file. The end of a way is pathEnd (cards.ts l.171) = pathT0 + pathFly + pathSlide; pathT0 = the count + delayTicks (l.135); the place (toX, toZ) is set apart from it (l.119). toPot hands delayTicks on (money.ts l.252, l.258 on 07307998); pushToPot gives the n-th stack of a push n * 3 (l.155). Inside one count stepPaths walks things.list in order (l.355).
DO THE WAYS ALLOW IT, by file:
 a. A piece can be put LATER at will (any finite delay, l.118). It cannot end sooner than its own way takes: pathFly at least 0.22 s (13 counts) and pathSlide 0.28 s (17 counts) from a pile, l.136, l.137.
 b. Only what is on its way can change order. A send that finds the earlier ones lain lands on them as they lie.
 c. A stack sent with delay 0 is set to "air" at once (l.166); one that waits keeps its "where". A second startPath on the same count must put that back.
 d. The way carries whose hand moves it (stampMove, l.111; nth, of). What the men's hands read of nth and of the count a stack leaves on: NOT OPENED, UNKNOWN to me.
 e. Other readers of pathEnd in the table's files: warm.ts l.71, cards.ts l.467, onmove.ts l.31, queries.ts l.926. NOT CAST.

## (ii) BY SUM (kit/notes/b7769/sum14.py.txt, sum14.out.txt)
"B batch" is the lines of (iii): places today's; each man's push orders its own stacks, the best of all orders. "B best found" is any order inside a count (for a send of four the same as B batch; for fifteen 60 drawn orders each bettered by swaps), which no line here reaches for fifteen. The 34 goes send by send, each send's best in turn (not a search over all sends at once).
  pairs at one level, levels, mm          | today's rule | FORM A at 400 | FORM B batch | FORM B best found
  the test's fifteen, one count           | 13, 6, 36    | 0, 8, 48      | 4, 9, 54     | 0, 11, 66
  the pot of 34, fours, ends as sent      | 32, 11, 66   | 0, 20, 120    | 25, 13, 78   | 25, 13, 78
  the pot of 34, fours, ends turned round | 28, 12, 72   | 0, 18, 108    | 25, 12, 72   | 25, 12, 72
  the keys' row, 45 in three fifteens     | 29, 13, 78   | 0, 35, 210    | 16, 17, 102  | 7, 19, 114
The keys' row: today's rule and both FORM B columns send 30 of 45 by the fall-back, least gap to the keys 0.0 mm, highest place 133; FORM A 0 by the fall-back, 3.1 mm, highest place 318.
WHICH NUMBERS LEAN ON ASSUMED ENDS: every "today's rule" and "FORM A" number (the fifteen: the n-th of each man, then the list; the 34: as sent or turned round). For FORM A's fifteen the engine's print agrees (0 pairs, 8 levels, MEASURED on 8f1ae744). "B batch" leans on them for the fifteen and the keys' row (how three men's stacks fall between each other) and not for the 34 (one push a send: the order is the rule's own; the two rows differ only in which of equal orders is taken). "B best found" does not lean on them. ALL rows assume each send finds the earlier ones lain, and the sum's level rule (stacks alone; the keys hold up nothing in it).
ANOTHER ROAD: today's fifteen 13 pairs, 6 levels is sum13's; today's 34, 32 pairs, 11 levels is sum3's; FORM A's keys' row is sum11's (0, 35, place 318).

## (iii) THE FEWEST LINES FOR FORM B, A DIFF ON PAPER, NOT TYPED, NOT TYPE-CHECKED (kit/notes/b7769/formB.diff.txt, against money.ts as on 07307998)
src/scenes/table/money.ts alone, 40 in, 2 out: two imports (footprintHolds, pathEnd); in pushToPot one line before the sends (the stacks' "where") and two after (a push of 2 to 5 stacks calls orderPush); a new orderPush of 35 lines: the pot's lain stacks with their levels, the stacks on their way with their ends, this push's stacks; every order of the push (at most 120) laid by the rule of (i); the order with the fewest pairs at one level; each stack whose turn changed is started again to the SAME place with its new count (0, 3, 6 ...). freePotPlace, toPot, cards.ts, things.ts: not touched. A push of 6 or more stays as today.
THE FORECAST, were it typed (no start is granted; by sum and by file, weak):
 potfree's eight: each NOT RED, row 1 too: l.91, l.184 read where a piece was sent and no place moves. This rests on potfree being 8 of 8 on 07307998: STATED (of record), not run by me under this ruling. Weakest: point c above (a stack started twice on one count).
 the counting file's five, pairs as they come = after all lie; levels: nothing in the ring 4; 9. (0, 0.09), his own 5; 9. (0, 0.09), taken 5; 9. (0.11, 0.045), his own 4; 10. (0.11, 0.045), taken 3; 9. 5 passed of 5 (the file has no bar on the counts). Today's rule by sum: 13; 6. 11; 7. 11; 7. 9; 7. 10; 6.

## (iv) WHAT FORM B CANNOT DO, by name
 1. It cannot bring the pairs to 0 by its lines: 4 for the fifteen, 25 for the 34, 16 for the keys' row. The 0 for the fifteen needs an order across the three men's pushes.
 2. It cannot part stacks that come on different counts: a later send lands on what lies (the 34: 25 pairs where today 32 or 28).
 3. It cannot keep a stack out of the keys' outline or his stack's: no place moves; with the keys staked 30 of 45 still go by the fall-back, 0.0 mm.
 4. It cannot put a piece sooner than its own way; it only changes turns inside one push.
 5. It does not change what l.91, l.180 or l.184 read; no test of record reads its pairs.
 6. Pushes of 6 or more stacks: not ordered (720 orders and more).
A sum calls no bar MET. Nothing named, offered or laid.
