# Table to rest_eye_sheet_Q: the rest eye, round two, TRIALS only (all MEASURED on this machine, Dec 2, 2026, 7:58 to 8:27 PM MT)

By the sheet's letters; the key is a file apart (`rest_eye_sheet_Q.key.txt`). B is T1 with m3 as it stands; F is F of sheet O.
E = step (a), H = (a) and (b), A = (c), G = (d), D = (e), C = all five together. NOTHING here is in the repo's `sal.json`.
His left eye, file mm. Tools: `trials/rest_eye.py`, `trials/eye_rows.py`, `trials/undereye.py`, `trials/fold.py`,
`trials/eye_px.py` (new: pixels of the 860 px stills, 2.15 px a mm). Every still was made with `--lamp-in-eyes=0`.
Folds are edges over 40 / 60 / 90 degrees in the cheek's box. The gate (3 files, 14 tests) passed on every letter's head.
The blink is shut whole on every letter (gap 0.0, seen ball 0.0 mm2, both views).

## What got worse against B, first

| letter | what got worse | B | the letter |
|---|---|---|---|
| C | folds at rest | 243 / 77 / 22 | 340 / 134 / 46 |
| C | folds in the smile | 305 / 89 / 12 | 357 / 123 / 28 |
| C | folds in face C | 358 / 110 / 31 | 394 / 131 / 44 |
| C | stretch p99 of a shape alone: eyeLookUpLeft / eyeWideRight | 1.37 / 1.40 | 1.73 / 1.67 |
| C | points of the rough head | 7,902 | 7,903 |
| H | folds at rest | 243 / 77 / 22 | 316 / 129 / 50 |
| H | folds in the smile | 305 / 89 / 12 | 340 / 125 / 28 |
| H | folds in face C, over 60 / 90 | 110 / 31 | 137 / 42 |
| E | folds at rest | 243 / 77 / 22 | 275 / 87 / 28 |
| E, H | the lids' gap at rest / in the smile, player's eye | 10.9 / 6.2 | 10.8 / 6.1 |
| E, H | stretch p99 of a shape alone: eyeBlinkLeft / eyeLookDownLeft | 3.22 / 3.02 | 3.30 / 3.09 |
| E (found after the sheet was sent, 8:58 PM) | least squeeze of eyeLookDownLeft and Right alone | 0.090 | 0.013 |
| E (the same) | stretch p99 of mouthUpperUpRight / Left alone | 1.657 / 1.691 | 1.696 / 1.706 |
| G | folds at rest, over 40 / 60 | 243 / 77 | 264 / 78 |
| G | folds in the smile | 305 / 89 / 12 | 319 / 90 / 12 |
| G | folds in face C, over 40 / 60 | 358 / 110 | 391 / 116 |
| G | stretch p99 of a shape alone: eyeLookUpLeft / eyeWideRight / eyeBlinkLeft | 1.37 / 1.40 / 3.22 | 1.68 / 1.60 / 3.38 |
| A | eyeWide alone: its farthest move, mm; its least squeeze | 6.1; 0.459 | 4.9; 0.371 |
| A | least squeeze of browDown (left / right) and of browInnerUp alone | 0.324 / 0.344; 0.631 | 0.315 / 0.310; 0.533 |
| A | folds at rest, over 40 | 243 | 257 |
| A | folds in the smile / face C, over 40 | 305 / 358 | 318 / 369 |
| A | stretch p99 in the cheek's box, the smile / face C | 2.697 / 2.819 | 2.698 / 2.822 |
| D | the corner box of the still, darkest light / pixels under 90 (front): the lash line's inner end is drawn into the corner | 99 / 0 px | 57 / 25 px |
| F | as on sheet O: folds in the smile 346 / 115 / 15, in face C 383 / 147 / 33; stretch p99 3.609 / 3.685; gaps 10.6 / 5.7 / 7.5 / 6.6; pupil 0.89 / 0.71 / 0.82 | | |

## Every read, by letter

| read | B | F | E (a) | H (a+b) | A (c) | G (d) | D (e) | C (all) |
|---|---|---|---|---|---|---|---|---|
| lids' gap, player's eye: rest / smile / face C / scowl | 10.9 / 6.2 / 8.2 / 7.0 | 10.6 / 5.7 / 7.5 / 6.6 | 10.8 / 6.1 / 8.2 / 7.2 | as E | 11.2 / 6.2 / 8.8 / 7.3 | 10.9 / 6.2 / 8.2 / 7.1 | as B | 11.1 / 6.2 / 8.6 / 7.5 |
| the same, front | 11.3 / 6.2 / 8.8 / 7.4 | 11.1 / 6.2 / 8.2 / 7.2 | 11.3 / 6.2 / 8.8 / 7.6 | as E | 11.6 / 6.5 / 9.0 / 7.6 | 11.3 / 6.2 / 8.8 / 7.4 | as B | 11.5 / 6.5 / 9.0 / 7.7 |
| pupil seen, player's eye (hidden = 1 less this) | 0.92 / 0.73 / 1.00 / 0.85 | 0.89 / 0.71 / 0.99 / 0.82 | 0.92 / 0.74 / 1.00 / 0.85 | as E | 0.95 / 0.75 / 1.00 / 0.88 | as B | as B | 0.95 / 0.76 / 1.00 / 0.88 |
| pupil seen, front | 1.00 / 0.89 / 0.99 / 0.95 | 1.00 / 0.88 / 0.99 / 0.94 | as B | as B | 1.00 / 0.91 / 0.99 / 0.97 | as B | as B | 1.00 / 0.91 / 0.99 / 0.97 |
| the pupil's lower half seen, every row, both views | 1.00 (face C front 0.97) | the same | the same | the same | the same | the same | the same | the same |
| folds at rest | 243 / 77 / 22 | 257 / 83 / 30 | 275 / 87 / 28 | 316 / 129 / 50 | 257 / 77 / 22 | 264 / 78 / 20 | as B | 340 / 134 / 46 |
| folds in the smile | 305 / 89 / 12 | 346 / 115 / 15 | 293 / 86 / 12 | 340 / 125 / 28 | 318 / 85 / 12 | 319 / 90 / 12 | as B | 357 / 123 / 28 |
| folds in face C | 358 / 110 / 31 | 383 / 147 / 33 | 316 / 108 / 28 | 357 / 137 / 42 | 369 / 108 / 31 | 391 / 116 / 28 | as B | 394 / 131 / 44 |
| stretch p99 in the cheek's box, smile / face C | 2.697 / 2.819 | 3.609 / 3.685 | 2.268 / 2.691 | 2.174 / 2.642 | 2.698 / 2.822 | 2.697 / 2.820 | as B | 2.293 / 2.706 |
| the pouch in front of the lid's edge, mm (front) | 4.3 | 10.9 | 9.3 | 9.4 | 4.3 | 4.4 | 4.3 | 9.4 |
| the groove under the bag, its bend | 1.1 | 2.1 | 2.1 | 3.5 | 1.1 | 1.1 | 1.1 | 3.5 |
| the hood: the skin's front 6 mm over the lid's edge, mm (front) | +4.8 | +7.2 | +4.9 | +4.9 | +4.6 | +4.8 | +4.8 | +4.9 |
| the crease over the lid, mm (front / player's eye) | 0.0 / 0.2 | 0.0 / 0.0 | 0.0 / 0.2 | 0.0 / 0.2 | 2.2 / 1.8 | 0.0 / 0.2 | 0.0 / 0.2 | 2.2 / 1.6 |
| the opening's width, mm; the iris toward the nose from its middle, mm (front) | 33.0; +2.6 | 33.5; +2.6 | 33.8; +2.8 | 33.8; +2.8 | 33.2; +2.8 | 36.0; +1.1 | 33.0; +2.6 | 36.5; +1.4 |
| the iris in the still, px across; its share of the opening (front) | 38; 0.59 | 38; 0.60 | 38; 0.59 | 38; 0.59 | 38; 0.58 | 27; 0.39 | (44; 0.69: the line joins it) | 27; 0.38 |
| white under the iris in the pupil's column, px (front / player's eye) | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 4 / 6 | 0 / 0 | 4 / 5 |
| the upper lid's edge over the white: darkest light of 255; px under 90 (front) | 96; 0 | 96; 0 | 96; 0 | 96; 0 | 95; 0 | 100; 0 | 61; 3 | 59; 3 |
| the inner corner's box: darkest light; px under 90 (front / player's eye) | 99; 0 / 106; 0 | 109; 0 / 108; 0 | 108; 0 / 109; 0 | as E | 99; 0 / 105; 0 | 106; 0 / 105; 0 | 57; 25 / 60; 24 | 51; 37 / 55; 30 |
| the blink | shut | shut | shut | shut | shut | shut | shut | shut |
| points through (the build's table, all rows) | 784 | 784 | 784 | 784 | 784 | 784 | 784 | 784 |

## What each step found

- (a) WHY D's pouch cost the smile (MEASURED): a late push is part of space, so a shape that lifts the cheek carries points
  up D's steeper slope (2.47 mm a mm against B's 1.49). D added 5.79 mm to cheekSquint's built move (200 points), 4.83 mm to
  mouthSmile's, 6.05 mm to noseSneer's. The stretched triangles sat 18 to 26 mm under the eyes' line. E lets the pouch go
  with the skin (share 0.8), makes it deeper front to back, and pushes the two shapes 4 mm back there. The pouch stands
  9.3 mm in front (D's 9.3, B's 4.3); the smile's and face C's folds and stretch p99 are under B's. Steps on the way: ride 1.0
  alone 3.010 / 3.536 with folds 374 / 415; ride 0.5 alone 2.617 / 2.950.
- (b) H: the groove runs 59 mm from the inner corner round under the bag up toward the outer corner (its line spans
  43 mm across in the common frame; the opening is 33 mm wide on the built head). NOT MEASURED on the still: the bag's
  width over the opening's.
  The thin rim of the lower lid (r36's 4): not on this sheet. Built later as two trials (sheet S,
  `rest_eye_sheet_S.*`): a "crease" with a depth under 0 gives it.
- (c) A: a crease 2.2 mm deep between the lid and the brow, riding. The gap at rest grows 0.3 mm and the pupil seen grows.
  The brows' shapes alone (the build's table), B to A: browDown moves 16.3 to 17.5 mm at its farthest, stretch p99 1.709 to
  1.651, squeeze least 0.324 to 0.315 (right 0.344 to 0.310); browInnerUp p99 1.310 to 1.270, squeeze least 0.631 to 0.533;
  browOuterUp p99 1.585 to 1.370; eyeWide moves 6.1 to 4.9 mm at its farthest, squeeze least 0.459 to 0.371; the blink's
  p99 3.218 to 2.962.
- (d) E of sheet O's dark rim is a GAP: its corner stood 1.49 mm off the ball and 1.5 mm past the ball's side, with 2
  points within 1 mm of the ball (B 53). In the still: darkest 56, 20 px under 90 (front); 61, 18 px (player's eye).
  d1 (not on the sheet): 64, 10 px / 62, 8 px. d2: 76, 4 px / 83, 3 px (its rough head has 7,901 points). G: 106, 0 px /
  105, 0 px, 54 points within 1 mm, the nose-most point 0.53 mm off the ball: no dark rim by this measure.
  The iris: 25 degrees of a 22.0 mm ball is 18.6 mm across; 18 degrees is 13.6 mm. `config/look.json` holds its own
  `irisRadians 0.38` (not mine): UNKNOWN whether the game's look draws the head file's iris or its own.
  Each alone, as letters of their own (not on the sheet):

| read | B | s1: eyeScale 1.45 to 1.3 | s2: eyeSetBackM 0.004 to 0.002 |
|---|---|---|---|
| lids' gap, player's eye: rest / smile / face C / scowl | 10.9 / 6.2 / 8.2 / 7.0 | 9.5 / 5.2 / 7.0 / 5.9 | as B |
| pupil seen, player's eye: rest / smile / scowl | 0.92 / 0.73 / 0.85 | 0.88 / 0.67 / 0.80 | as B |
| folds at rest | 243 / 77 / 22 | 232 / 65 / 18 | 253 / 79 / 23 |
| stretch p99, smile / face C | 2.697 / 2.819 | 2.214 / 2.694 | 2.623 / 2.787 |
| the pouch in front, mm | 4.3 | 3.7 | 5.4 |
| the opening in the still, px wide x tall (front) | 64 x 32 | 58 x 29 | 64 x 32 |
| white under the iris, px | 0 | 0 | 0 |

- (e) D: the measure is `trials/eye_px.py`'s "edge": the darkest light in the 8 px over the white, 10 mm to the outer side
  of the pupil. B 96 of 255 with 0 px under 90; D 61 with 3 px (1.4 mm) under 90. It is a relief of the kind the
  "upper lip" tint already is (the head's own colours), so it asks nothing of `src/world/`. UNKNOWN: how the game's
  look draws a line 1.8 mm wide.

## The one letter the numbers put first: E

Every read of E is no worse than B's except: folds at rest (275 / 87 / 28 against 243 / 77 / 22: the pouch and its groove
are folds), the gap at rest and in the smile from the player's eye (0.1 mm less), and the blink's and eyeLookDown's stretch
p99 alone (3.30 / 3.09 against 3.22 / 3.02). It has the pouch (9.3 mm) and none of the hood. `four_faces_sheet_Q` shows E and B.
E moves the lid at rest: it is NOT committed.
