# B7741 4: BY SUM, not typed: of the places free under the form, the one whose top would rest lowest (ties to the earliest place)

The sum: kit/notes/b7741/sum3.py.txt, its print sum3.out.txt. sum2's place, outline and eye, with one rule added ("lowest of the free"). Config seed 1987; ONE fill, the pieces landing in the order sent, not a night's order. The window (the piece's own place and the 96 after), the 3 mm from the two cards, one piece to a place and the fall-back are the form's. "Bound" is layout.ts l.54 potDiscRadius; a stack's middle may lie to the bound less 31.5 mm (money.ts l.111), so bound 125 is 93.5 mm for the middle.

| fill | bound | rule | levels | top over the felt | at level 1 | most at a level | felt hidden on x 0, to z | the deck's middle |
| 34 | 125 | today's | 11 | 66 mm | 1 | 7 | -0.330 | seen |
| 34 | 125 | the form | 22 | 132 mm | 1 | 2 | -0.395 | hidden |
| 34 | 125 | lowest of the free | 15 | 90 mm | 3 | 3 | -0.235 | seen |
| 34 | 145 | the form | 25 | 150 mm | 2 | 2 | -0.525 | hidden |
| 34 | 145 | lowest of the free | 11 | 66 mm | 4 | 4 | -0.315 | seen |
| 34 | 165 | the form | 33 | 198 mm | 2 | 2 | -0.855 | hidden |
| 34 | 165 | lowest of the free | 12 | 72 mm | 4 | 4 | -0.240 | seen |
| 37 | 125 | today's | 11 | 66 mm | 1 | 7 | -0.330 | seen |
| 37 | 125 | the form | 24 | 144 mm | 1 | 2 | -0.395 | hidden |
| 37 | 125 | lowest of the free | 16 | 96 mm | 3 | 3 | -0.350 | hidden |
| 37 | 145 | the form | 28 | 168 mm | 2 | 2 | -0.525 | hidden |
| 37 | 145 | lowest of the free | 12 | 72 mm | 4 | 4 | -0.315 | seen |
| 37 | 165 | the form | 36 | 216 mm | 2 | 2 | -0.855 | hidden |
| 37 | 165 | lowest of the free | 13 | 78 mm | 4 | 4 | -0.240 | seen |

- THE CHECK, by another road (the cut area of two outlines, not the axes test the rule itself uses): under "lowest of the free" and under the form, in all 12 rows: pairs crossing at one level or with the earlier one higher 0; landers above level 1 with no stack one level under holding their middle 0. Under today's rule the same check counts 32 to 37 crossing pairs.
- Today's rule at bounds 145 and 165 stays 11 levels, 66 mm (its places past the 27th move out; the print has the rows).
- So by this sum the rule stands 90 and 96 mm at today's bound (today 66), 66 and 72 at 145, 72 and 78 at 165; the deck's middle is seen in 5 of the 6, hidden for 37 at bound 125. It does not come down as the bound grows from 145 to 165 (72 over 66; 78 over 72).
- It reads far places: the highest place taken is the 124th (bound 125), 104th (145), 97th (165); the farthest middle lies at the bound less 31.5 mm in every row.

## THE LINES IT WOULD TAKE (read on bad9bef0, not typed)
- money.ts alone, in freePotPlace: l.255 to l.259 (the first place if free, then the loop that returns the first free place) give way to one loop over the same 97 places that keeps the free place of the lowest levelAt (l.228), the earliest on a tie, and returns it: by my count 8 lines in, 5 out. levelAt, free and held are the form's as typed. The fall-back l.260 to l.265 stays.
- A wider bound is one number, layout.ts l.54. Which rows of tests read that number or hold 125 of their own: NOT READ.
- Its cost by file: each piece sent reads all 97 places against the heap (today and the form stop at the first free).
- Forecast, not run: tests/table.potfree.test.ts l.91 stays RED under it (the row reckons the heap's order).

## THE SECOND TABLE'S BOUND (B7741 2), by number only
His "93.50" equals 125 less 31.5: the middle's bound at today's potDiscRadius (money.ts l.111) and the "farthest middle 93.5 mm" of my print at bound 125. That this is his meaning: UNKNOWN; it is asked of him. His 198 and 216 mm at that bound and my 132 and 144 mm at bound 125 differ; my 198 and 216 are at bound 165. His landings are two nights kept; mine one fill in the order sent. Neither is cast by the other.

Nothing named, offered or laid. No bar MET.
