# The lit-carry row (the lead's B5962): what I expect, by row, written before any run (1:16 PM MT, Dec 10)

Scratch. Branch scratch/shop_wire_builder-litcarry, off 702f4966. The row is in `tests/shop.oneshadow.test.ts`
alone, in the commit after this one; no line of src. Nothing here is MEASURED; every line is a forecast, STATED,
made before the row has run once.

## The file

22 rows. Row B under the room's own lamp, carried 3 m, is no longer a row of its own (B5962, 2); the new row
"under the room's own lamp, a thing carried along +x from 0 to 3 m by 0.01 m: ..." stands in its place and holds
the old line of 3 m as a line of its unlit carries. Row B under the row's own lamp, rows A, the at-rest rows, the
0.25 m row, the reader's two rows and the old two rows are not touched.

## The red I expect, by row

| run | rows red | the new row |
| --- | --- | --- |
| the base (this branch's tip) | none: 0 failed, 22 passed | passes; (a) 0 lit carries with a triangle drawn fewer or more times; (b) 0 unlit carries with a triangle drawn more often; the 3 m line: not more often |
| the build (local merge of 7284e227's line with this tip, unpushed) | 2 failed, 20 passed: the old two rows ("a thing in a hand, awake, on a path or in the air casts by itself and is not in the shape"; "a thing that is somewhere else than at the last draw casts by itself for that draw, ...") | passes, as on the base |

## What I expect the new row to print (a forecast by arithmetic, not a bar)

The lighter's middle at rest (0.1850, 0.7747, 0.2150); the lamp at (0, 1.6100, 0), angle 38 deg; the box 72.2 deg.
Lit carries 0.00 to 0.43 m, 44 of 301; unlit 257. Unlit, the lighter's 140 triangles: 0.44 to 0.48 m drawn 140
times on that draw and 140 on the next; 0.49 to 3.00 m drawn 0 times on that draw (the lamp's box culls the
lighter's own shape from 0.485 m, section 30) and 140 on the next (in the joined shape). The last carry with the
middle inside the lamp's box: 424 mm; inside its cone: 431 mm. If so, between 425 and 431 mm the middle stands in
the cone and outside the box; the row reads what the pass draws, not what lands inside the lamp's picture, and at
those carries the pass still draws the lighter (to 0.484 m), so I expect (a) to pass there.

## Controls (throwaway edits of src/shop/draw3d.ts, taken back by git checkout, never committed)

| control | rows red | the new row |
| --- | --- | --- |
| base, the lighter's cast flag forced false | 7 failed, 15 passed: the old two rows, rows A under both lamps, row B under the row's lamp, the 0.25 m row, the new row | red at (a): every lit carry from 0.01 m on (43 by my forecast), that draw, 140 fewer times (140 not at all); (b) not red |
| base, the carried lighter drawn twice, the joined shape's count left as it is | 5 failed, 17 passed: rows A under both lamps, row B under the row's lamp, the 0.25 m row, the new row | red at (a): lit carries from 0.01 m on, that draw, 140 more times; red at (b): the unlit carries where the lamp's box still draws the lighter's own shape (0.44 to 0.48 m by my forecast), that draw; the 3 m line not red |
| build, the lighter not taken into the moving shape | 7 failed, 15 passed: the old two, rows A under both lamps, row B under the row's lamp, the 0.25 m row, the new row | red at (a): lit carries from 0.01 m on, that draw, not drawn; (b) not red |
| build, the lighter taken twice into the moving shape | 7 failed, 15 passed: the same seven | red at (a): lit carries from 0.01 m on, that draw, 140 more times; red at (b) at the unlit carries where the pass draws the moving shape: how many, and whether the 3 m line is among them, UNKNOWN before the run |

If (a) is red at any carry on the base or the build as they stand, it stays red by name; I mend nothing in the lamp.
