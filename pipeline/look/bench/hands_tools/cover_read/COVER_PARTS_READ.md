# The cover's row (0.167 and 0.166 against 0.104) by the parts of the hand: a read, written 20:53 MT, Dec 10

No build, no browser, no picture, no test run or touched. The tree stands at ad2d9f1e, unchanged.

## How it is read

- By file: `tests/hands.fan-cover.test.ts` is not in this tree; commit ea8af68e holds it (read through git, the tree
  not switched). Its measure: the game's own step takes five cards with the left hand and holds them up to look
  (seed 2, the wide fan's step 0.33); the five cards and every triangle of the hand's mesh are drawn from the seat's
  eyes into 480 x 480 points, the nearer winning; THE OUTLINE is the convex hull of the cards' points that show;
  THE COVER is the share of that outline's points where the hand is nearest. The bar 0.104 is H5's copy by the same
  measure on the picture (STATED from the test's own words; H3's copy 0.079).
- Everything the test loads is in the standing tree (hold_fit.ts, the fan's hold, the step, the two tiers' files).
- `cover_parts.ts` is the test's code copied word for word but for the imports' paths and three marked places: each
  triangle is drawn under the name of its part (the bone its first corner hangs on most, as hold_fit.ts groups them;
  a corner that is not clay would be named by the file's _part), and the cover's points are counted by that name.
  Run from /tmp with the tree untouched. Print: `t_cover_parts.txt`.

## Controls (MEASURED)

- The whole cover comes back as recorded: rough 0.167, film 0.166 (1,938 and 1,928 of 11,584 points). So the row is
  MEASURED on ad2d9f1e by the test's own measure, where my rows page held it as UNKNOWN on this tree.
- The parts sum to the whole on both tiers (1,938 of 1,938; 1,928 of 1,928).
- Tree after the run: 0 changed.

## What it reads (MEASURED)

| the part | rough: points, share of the outline | film: points, share of the outline |
|---|---|---|
| the thumb's root (its first two bones) | 976, 0.0843 | 1,007, 0.0869 |
| the thumb's pad (its last bone and tip) | 511, 0.0441 | 515, 0.0445 |
| the palm | 432, 0.0373 | 380, 0.0328 |
| the index finger | 19, 0.0016 | 26, 0.0022 |
| the middle, ring and little fingers | 0 | 0 |
| what is not clay (cuff, sleeve, nails on rough's one mesh) | 0 | not drawn by the test |
| the whole | 1,938, 0.167 | 1,928, 0.166 |

- The bar's 0.104 is 1,204 points of this outline; the cover is over by 733 (rough) and 723 (film).
- The thumb alone (root and pad) fills 0.128 (rough) and 0.131 (film) of the outline: 0.77 and 0.79 of the cover,
  and by itself over the bar.
- The outline's box is 150 by 109 points; the hand's points in it lie about its lower left (x 222, y 268 in a box
  x 174 to 323, y 194 to 302).

## By sums (not measures: the outline itself would move a little if a part left it)

- With the palm and the index wholly out of the outline the cover would be 0.128 and 0.131: still over 0.104.
- With the thumb's pad out: 0.123 and 0.122. With the thumb's root out: 0.083 and 0.080.
- To stand at 0.104 with the palm as it is, the thumb would keep 0.51 (rough) and 0.52 (film) of the points it has.

## What it says

- The cover's excess is the thumb's, and most of all its root: the long of the thumb lies inside the cards' outline.
  This agrees with FAN_HAND_BARS.md (STATED): on ours the thumb comes onto the front card over its short lower end
  ((FH2) NOT MET), where H5's comes over the long side; and the palm is bare below the fan.
- So the cover is one cause with (FH1), (FH2) and (FH4): where the fan lies in the hand. A mend is a build of a
  hold; B5649 stops it and the thumb is closed (B5811). No form is offered. The row stays NOT MET by name.

## UNKNOWN

- Which parts fill H5's 0.104 (the picture's skin is not split by part).
- A tracked hand. Any seed but 2, any count but five cards, the right hand.

## Tried and NOT given: where H5's skin lies in the outline, added 20:58 MT (cover_h5.py; a /tmp copy, never pushed)

The control did not come back, so no where-read is given from it.

- The control named beforehand: the whole of H5 by the test's words (the cards' pixels of the fan, their convex
  hull, the skin inside it) comes back at the recorded 0.104.
- MEASURED with my tool's limits as first set: 0.125 (16,723 of 134,295 px). With each limit moved one step either
  way, one at a time, the whole reads 0.083 to 0.145, and at two settings the cards' piece is not found at all.
  Print: `t_cover_h5.txt`.
- Why it is loose, by looking at the tool's own mask in /tmp: the thumb's shadow falls on the cards under it, so
  the shaded card is not pale and its edge against the skin is not steady; and the shaded skin between the thumb
  and the finger below is too dark for the skin's limits. Both lie inside the outline.
- The tool by which the recorded 0.104 and 0.079 were read on the pictures is found in no file of the tree, of this
  scratch or of /tmp (looked for by name and by the word hull): its limits are UNKNOWN to me now. The bar stands as
  it is written; I move nothing and ask for nothing by this.

UNKNOWN stays: which parts fill H5's 0.104 and where in the outline they lie.
