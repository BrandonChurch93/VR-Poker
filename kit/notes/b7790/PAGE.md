# B7790 4 (i) to (v). By file on 8f1ae744; no start; no line typed under src; diffs made on copies under /dev/shm

Forecasts pushed first at 45.260 (974abc4b). Reads named at 45.260 and 45.261; letgo.ts l.1805 to l.2232 was read past what 45.260 named (slip, said at 45.261).

## (i) THE LID'S LINES AS A DIFF, NOT TYPED, NOT TYPE-CHECKED: kit/notes/b7790/lid.diff.txt
 COUNT: 28 lines in, 7 out, four files (24 in without the notes), and one line more not in the diff: letgo.ts l.49's import of alsoOf. My "about 14" FELL; the forecast of 45.260 "12 to 18 in, 2 to 4 out" FELL.
  kinds.ts    3 in, 1 out  l.29 (the field `also`), l.54 (the lid: 218 x 145.5 x 38.3 mm, its middle 97.75 mm up and 90.15 mm back)   [F] [H]
  things.ts  17 in, 0 out  l.159 alsoOf, 7 lines [F] [H]; l.1505 the fall on the lid's upper edge, 3 lines [F]; l.2410 pushApart, 7 lines
  landing.ts  4 in, 2 out  l.340, l.346 footprintOf: the outline 38.3 mm longer at the back, 3 in 1 out [H]; l.959 arcOver's top, 1 in 1 out
  letgo.ts    4 in, 4 out  l.177, l.178 standingOf, 2 in 2 out [H]; l.2216, l.2218 sendTo, 2 in 2 out
 MARKED [F] the fall, [H] the home way: the fall alone 13 in, 1 out (kinds 3, alsoOf 7, the fall 3); the home way alone 15 in, 4 out (kinds 3, alsoOf 7, footprintOf 3, standingOf 2); the two together 18 in, 4 out. The "about 10" of 9:46 AM FELL: 18.
 WHAT IT READS FALSELY, said: the lid as an upright slab 38.3 mm deep, not a leaning one; the box at yaw 0 or a half turn alone; standingOf's circle is the outline's reach, 154 mm about the box's middle, so the home way is lifted for the lid's height wherever it passes that circle, in front of the box too.
 FORECAST FOR THREE CASES, were it typed (by file, weak; nothing run):
  A. one of the five let go over the lid (letGo l.2137, goHomeUnlet l.2121, liftedWay l.1805): the box is in the standing list; where the way passes within 154 mm + the thing's reach + the clear of the box's middle it goes level over 195.5 mm + its half + the lift's clear. Let go LOWER than the lid's top inside the lid, it begins in the lid and goes up through it: NOT MENDED by these lines.
  B. a thing that falls over the 46 mm strip: the lid stands over 38.3 mm of it, so a thing coming down steep within its radius of the lid is stopped at 195.5 mm and put off the lid: forward, where it comes down in the open box (50 mm), or back, where 7.7 mm of top are left. A thing with a radius over 7.7 mm then has its middle past the side table's far edge and goes down to the floor. (45.260 said "over 4 mm": FELL, 7.7.) A thing that slides in under the lid's height is put out along z by pushApart's new lines.
  C. a thing sent home from the side table (stepLetGoRest l.2401; sendTo l.2185): lifted over 195.5 mm where its line passes the box's circle; elsewhere as today.

## (ii) WHICH THINGS CAN FALL THERE
 By file: a hand's let-go is queries.ts release (l.637); l.676 hands the five (roll, keys, house card, ranking card, the player's glass: letgo.ts l.146, l.148) to letGo, which lets none fall beyond the table (letgo.ts head l.13 to l.19); every other thing is dropped with the hand's speed. The throw: index.ts l.376 to l.378 (throwOf, capped at SIM.maxSpeed); the peanut bowl over its seat is put, not thrown (l.387, l.388).
 So: every kind a hand holds but the five. kinds.ts l.36 to l.76 has 27 kinds read (l.77 to l.100 hold more, NOT COUNTED): 22 that are not the five. WHICH of them a hand may take, and whether a man's hand lets go there: NOT READ (queries.ts's grab rule not read; the men's files not opened). The forecast "8 to 14 kinds": NOT SETTLED.

## (iii) THE THREE NOT CAST OF 8f1ae744
 1. A HOLDER THAT IS NO STACK OF THE POT. By sum16: NO CASE FOUND: in all rows FORM A lays 0 pieces by a fall-back, and free() bars every place within REST_CLEAR_M of a thing not of the heap past the line (l.223, l.264). By line there are two doors. (a) the last fall-back and `return first` (l.277 to l.283). (b) A CARD: l.204 passes over every card, so a place may lie over cards. A CASE BY ARITHMETIC, not by sum16: a pot stack lain on 11 cards (3.3 mm) is read by l.237 as round((3.3 + 3) / 6 + 0.5) = level 2 with no stack under it; a piece crossing it at level 1 is then not barred, though the two overlap in height by 2.7 mm. Whether 11 cards ever lie under a place of the pot: NOT CAST. The forecast "a case found, levels +1": stood by arithmetic alone.
 2. A STACK THAT STANDS YET. NO CASE FOUND. standsYet (things.ts l.169) is true on a way only with data.takeSince, which takeoff.ts gives to a bought thing; kinds.ts BOUGHT (l.119 to l.140) has no stack. The forecast "a case found": FELL.
 3. THE RANKING CARD'S LIFT. NO CASE FOUND. free() and the first fall-back keep every place REST_CLEAR_M off the two low cards (l.258, l.264, l.280); only `return first` (l.283) can lay a piece on one, and its lift is 0.8 or 1 mm, which moves no rounded level (l.237 turns at 3 mm). The forecast: stood.

## (iv) LOWEST AS A DIFF, NOT TYPED: kit/notes/b7790/lowest.on352.diff.txt (the same bytes as kit/notes/b7782/lowest.on352.diff.txt)
 16 in, 5 out, by line of the 352:
  in, before l.242: 3 (a note; `let lvRead = 0;`; `let topRead = 0;`)
  l.248 out, 2 in (the piece's level kept in lvRead); after l.249: 1 in (topRead, the top of all from the piece on)
  after l.252: 2 in (lvRead, topRead on the branch with no end)
  l.269 to l.272 out (4: the first place tried alone, then the walk that takes the first free), 7 in (a note; `low`; one walk from n to n + HEAP_TRIES that passes a held or barred place, takes at once a free place at level 1, else keeps the lowest by level, then top, then first); after l.273: 1 in (`if (low) return low.place;`)
  The two fall-backs (l.275 to l.283) unchanged.

## (v) WHERE THE ORDER OF SENDING IS SET
 money.ts l.156 (pushToPot): the man's loose stacks sorted the HIGHEST first, then by id as a string; l.157 sends the n-th 3 counts after the one before (toPot l.286 to l.294). The LIST's order is the order of making (bringStacks l.119 to l.126: made 0, 1, 2 ...; pileAt lays the later-made higher). So inside one man's push the order sent is NOT the list's order: nearer the list turned round, and by id as a string among equal heights ("stack.Sal.10" before "stack.Sal.9").
 WHAT RESTS ON IT: on bad9bef0 the form reads by the list (l.229), so my "as typed" column of 9:41 AM (7, 0, 20, 26 pairs) rested on a false assumption; the column "list turned" (7, 5, 20, 26 pairs) is the nearer, and neither is the true order. Both are NOT 0. On 8f1ae744 the list's order is read only as the tie-break inside one count (l.236), as the rule does (cards.ts l.355): one man's pieces end on different counts, so the sum rests on it only where two men's pieces end on one count. The true order by a sum: NOT CAST. The forecast of 45.260 "inside one man's push the two agree": FELL.
A read by file and a sum call no bar MET. Nothing named, offered or laid.
