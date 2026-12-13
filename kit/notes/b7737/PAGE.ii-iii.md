# B7737 3 (ii) and (iii): the form forecast by line, and by sum with the bound grown (paper only; no run of the repo)

The form: kit/notes/b7726/PAGE.h.md part (iv): things.ts as on 07307998; in money.ts freePotPlace a place is free only if the piece's outline there crosses no heap stack at its resting level or higher. The sum: kit/notes/b7737/sum2.py.txt, its print sum2.out.txt (one fill, pieces landing in the order sent; config seed as said).

## (ii) FORECAST under the form, by line
RED FORECAST, one line:
- tests/table.potfree.test.ts l.91. The row reckons the heap's order for itself (l.84 to l.90: potPlace(at0), at0 the first from max(next, n0 + k) on that is 3 mm clear of the two cards) and asks each of 15 pieces within 1e-9 m of it. BY SUM under the form 13 of 15 go to another place with seed 7 (the first is piece 2; places 0, 1, 3, 5, 8, 10, 13, 16, 17, 25, 33, 44, 15, 18, 20 in place of 0 to 10, 12, 13, 15, 16), 12 of 15 with seed 1987. The line HOLDS A RULE (the lead's B1829 (1), the heap's order of places); it pins no found fault. The form is a change of that rule.
NOT RED FORECAST:
- potfree l.54, l.81, l.94 (pieces 0 and 1 keep their own place), l.113, l.114, l.124, l.125, l.159, l.160, l.169 to l.185: the form keeps the 3 mm from the cards, the 3 mm from what lies in the ring, one piece to a place, and only places of potPlace.
- table.cards l.386 to l.391 and table.dynamics l.525: a pot stack's middle within the pot's disc: every place of potPlace is (money.ts l.111).
- table.slideback l.449, l.118: the row lays by layAt (l.442), not toPot. The fault it pins stays.
- table.twonights l.181: by sum every lander is held at its middle or lies on the felt. WEAK: my sum lands in the order sent; a piece that lands before the one it was reckoned to lie on would stand lower, not in the air.
- table.rideover l.305, l.561, l.643, l.644: the 3 mm from the cards is kept.
- table.namedplace l.110; l.376 WEAK: by sum the ante's four go to places 0, 1, 3, 5 or 0, 1, 2, 4 in place of 0, 1, 2, 3, and the row asks that no named card rests on the pot's money.
- table.answertaken l.124, l.154 WEAK: 9 pot pieces lie elsewhere; the row asks that the let-go takes what the call answers.
- table.layout l.243, table.sim l.159 (the engine's own supportOf); table.tier-and-engine l.543, l.639 (worth, an event).
- table.letgo, rankingput, physics, fansteps, turnshort: no line found that asks a pot stack's place or height.
SLIP SAID: an earlier grep of mine for potOf also counted spotOf; the lines above were read one by one.

## (iii) BY SUM, config seed 1987, one fill of 34: the form with the pot's bound grown
| | levels | top over the felt | most at a level | places read to | felt hidden on the line x 0, to z | the deck's middle hidden |
| today's rule, bound 125 mm | 11 | 66 mm | 7 | 42nd | -0.330 | no |
| H, bound 125 mm | 21 | 126 mm | 3 | 42nd | -0.525 | yes |
| the form, bound 125 mm | 22 | 132 mm | 2 | 75th | -0.395 | yes |
| the form, bound 145 mm | 25 | 150 mm | 2 | 68th | -0.525 | yes |
| the form, bound 165 mm | 33 | 198 mm | 2 | 96th | -0.855 | yes |
- The eye: 460 mm over the felt at z 0.898 (config/showcase.json l.624 to 626; layout.ts l.71). "Hidden": the line from the eye to the point on the felt passes through a stack. The deck's middle: (-0.027, -0.367) on the felt (layout.ts l.249). Sal's seat is at z -0.859.
- A wider bound does NOT lower the form's heap by this sum: it makes it taller. The bound only moves the places past the 27th (money.ts l.111: the radius is the lesser of bound less 31.5 mm and 18 mm times the root of n); a place farther out still crosses the long side of a stack below it (134 mm), so it is not free on the felt, and the search goes on to a place on top.
- So the form as worded gives no pair in one another and no lander on an edge, at the cost of a column 132 mm and more that hides the deck's middle from the seat. A lower heap needs the places themselves changed (the turn, or places laid side by side); not reckoned here.
Nothing named, offered or laid. No bar MET.
