# B7726 5: H read by file, and a sum of my own (paper only; no start; nothing typed)

Tree read: scratch 135994577fd929f61d2dcb374ff86ceed16774d0 (H) and 07307998. The sum: kit/notes/b7726/sum.py.txt, its print sum.out.txt.
THE SUM IS ONE FILL of the pot, 34 stacks, each taken to land in the order it is sent, the two cards lying at home, nothing else in the ring. It is not the night's order. It runs no line of the repo.

## (i) Why a lander under H rests with no stack 6 mm under holding its middle
- The height is set by ONE of H's lines: things.ts l.693 (pileUnderAt). For two of the pot's stacks it asks outlinesCross (l.395 to l.416) in place of footprintHolds: the lander's top is the top of the HIGHEST lying pot stack whose outline its own crosses or touches. l.628 (pileAhead) is the same question for the list kept while it moves. l.391 (FAR 0.15) only widens which are looked at. l.393 says which pairs.
- From which stacks: every lying stack of the pot (in no hand, not on a way) whose outline crosses the lander's at its place; at the laying (layAt l.1,216, y = NOT_THERE_YET l.457) all heights are read.
- So at the laying it ALWAYS stands on a stack one level under (the one whose outline it crosses), never on none. But that stack need only touch its outline; its middle may be past that stack's edge. Then it stands on a lower stack's EDGE.
- restOf (l.710) and the wake pass read the same l.693: when the stack under it leaves, it is laid again by the same rule.
- BY SUM, config seed 1987 (config/showcase.json l.7; money.ts l.110, l.112 read config.seed): 34 stacks, 21 levels, the top's middle 863.00 mm, top face 126 mm over the felt, most at one level 3, pairs crossing at one level 0. These three (21, 863.00, 3) are the second table's carried numbers for H: the same by another road.
- BY SUM, the count: of 33 above the first level, 21 have no stack one level under that holds their middle. Each of the 21 has its middle over some lower stack of the pot, two levels down or more (0 of 21 over bare felt). The share of the lander's face that lies over stacks one level under: least 0.8 %, median 12.4 %, most 75.0 %.
- Beside his 100 of 188: his 200 landings less 188 is 12 at the first level; in my sum each fill has one at the first level, so 12 fills (RECKONED). By the prefix line of sum.out.txt a fill of 15 has 7, of 16 has 8, of 17 has 8, of 34 has 21. Twelve fills of 16 and 17: 96. One of 34, ten of 15, one of 16: 99. His 100 lies beside these; the exact sum needs the 12 sizes: UNKNOWN to me without a start.
- With seed 2 in potPlace the sum gives 24 levels, 881 mm: not his numbers. So in his run the heap's places are config seed 1987's, not the night's seed 2: RECKONED.
- DIFFERENCE: on 07307998 he carries 12 levels, tallest 809.00; my sum gives 11 levels, 803.00 (and 27 pairs crossing at one level in one fill). One level apart; my sum's order is the order sent, the night's is not known to me.

## (ii) FORECAST for each file not run under H that lays a pot
RED FORECAST, one line:
- tests/table.twonights.test.ts l.181 ("stacks drawn standing in the air", asks [0, 0, 0]). The row reckons for itself (l.90 to l.110) the foot of a stack drawn "stands" over the top of the highest thing that HOLDS ITS MIDDLE (footprintHolds, l.102) and counts each stack-tick over 2 mm (l.31). The pot's stacks go to the winner with a move (index.ts l.171, potTo with byOf(seat, "pot")), and stand in the pot until the touch. Under H each that no stack one level under holds is 6 mm or more over what holds its middle: counted. The line HOLDS A RULE; it pins no found fault. Its red would be H's own fault (the second table's 100 of 188) read by a test of record.
NOT RED FORECAST, by the line that reads the pot:
- table.sim l.159, table.layout l.243: they ask the engine's own supportOf, which is H's rule too.
- table.rideover l.305, l.561, l.643, l.644: they ask places across the felt and a lowest underside of 6 mm; H moves no place (freePotPlace is not H's) and only raises.
- table.namedplace l.110, l.376; table.rankingput l.279, l.283; table.answertaken l.124, l.154; table.tier-and-engine l.639: places, counts and an event; no height of a pot stack.
- table.letgo l.522 (one hash read twice), l.766 to l.847 (PILE_TALLY.things, near against whole): H changes no count of things walked.
- table.physics, table.fansteps, table.turnshort: no line found by grep that asks a pot stack's height.
- tests/hands.betpile-men l.135: pairs of his stack with a stack not his; H acts only where both are the pot's.
UNKNOWN: the other hands' and men's files (159 by ls), not read line by line; my grep found no expect that names the pot's heights. A man's hand reaching a stack 126 mm up: the men's, UNKNOWN.
All of (ii) is a forecast by grep and file, not by a run.

## (iii) H's column by sum
- 21 levels: top face 126 mm over the felt (0.866 m); today by my sum 66 mm (his print: 12 levels, 72 mm).
- Against a man's hand: the table's own files give no height of a hand on its way to the pot: UNKNOWN (reach.ts is the men's, not opened). What the table gives: the man's hold point 200 mm over the felt (layout.ts l.399), 74 mm over H's top; a stack's way to the pot ends at the top of what lies at its place, read each tick (cards.ts l.202), with an arc of 0.12 m a metre and 20 mm (cards.ts l.89, l.156).
- Against the seat's line: the player's eye is 460 mm over the felt at z 0.898 (config/showcase.json l.624 to 626; layout.ts l.71, l.402). Over a top 126 mm up at the middle the line meets the felt at z -0.339 (339 mm of felt hidden behind it); at the farthest place (z -0.0935) at z -0.468. Today's 72 mm at the middle: z -0.167. The deck's place is (-0.027, -0.367) (layout.ts l.249). Sal sits at z -0.859. What of Sal's hands or cards is hidden: UNKNOWN, no file of mine says.

## (iv) The form H would need (H2; not typed; lines FORECAST)
- things.ts as on 07307998 (H's 28 lines out, 3 back). The rule goes where the PLACE is chosen: money.ts freePotPlace (l.193 to l.247). A place is free only if, at the level the lander would rest (one over the highest lying heap stack that holds its middle, else the felt), its outline crosses no heap stack at that level or higher; else the next place is read (l.239).
- Lines FORECAST: about 18 to 24 in money.ts alone: the lying heap stacks' outlines and tops (4), the level of a piece still on its way reckoned in the order sent (8), the test in free and for the n-th (4), the early return at l.225 widened (1), notes.
- BY SUM, one fill of 34, config seed 1987: 0 pairs crossing at one level; every lander on the felt or held at its middle; 22 levels, top 132 mm (H 126, today 66); most at one level 2; places read up to the 75th (today the 42nd); none of the 96 tries ran out. With seed 2: 25 levels, 150 mm.
- So with the heap's places as they are (within 93.5 mm of the middle, money.ts l.111) the form is TALLER than H, not lower: a level takes two stacks at most. A lower heap needs wider places or the turn; neither is reckoned here.
- FORECAST against tests/table.slideback: l.449 NOT RED and l.118 NOT RED, because the row lays its four by layAt (l.440), not by toPot: the form never acts there. The found fault the row pins (two at 12 mm in one another) stays as it is for whatever is laid by hand.
- FORECAST: twonights l.181 not red under H2. tests/table.potfree reads places (l.91, l.114, l.124, l.175, l.180): UNKNOWN until reckoned.

SLIP SAID: I read src/core/random.ts l.87 to l.98 (valueAt) for the sum; it was not in the reads I named at 45.189.
Nothing named, offered or laid. No bar MET.
