# The hold lets go of a thing the table has taken from the hand (the lead's B5573 (1)). WORDS ONLY, written 8:27 PM MT, Dec 9, before any row and before the line.

Scratch only. Nothing here is named to the join. Base: ad2d9f1ee (the carried base WITHOUT the wrap, which rests by
B5559 (4)).

## What stands today (MEASURED by reading src/hands/system.ts at the base, lines 417 to 421)

A hold ends in the hands' system in three cases only: the input says null or names another thing; a hand that names
nothing opens; or the table's port gives no shape for the held name. The real table's port gives a shape for every
thing whose where is not "away" and not "man". So a thing the table itself has taken out of the hand (its heldBy
null, its where "air" or "table") goes on being named by the hands' slice for as long as the source keeps naming it
or the hand stays shut. STATED by the first table (8:24 PM mail): at the pot's push his table ends the hold on one
tick (heldBy null, where "air") and the piece is on a way from the next tick.

## The one line (ruling B5573 (1), the third choice)

The hold lets go when the held thing's where is no longer "hand" after the hold was whole. "Whole" is read as the
hold's own blend having stood at 1 at the end of the tick before (world.hands[side].gripBlend, already in the slice:
no new state). One line at src/hands/system.ts 420, no other file of src.

## THE ONE CASE THIS TOUCHES FOR A MOUSE AND A CONTROLLER (B5378 (4), kept)

A mouse's, a controller's and a tracked hand's hold are not changed but in this one case: a hold that was whole,
whose thing the table has since taken from the hand (where no longer "hand") while the button stays down or the
hand stays shut. Before: the hands' slice went on naming the thing. After: it reads null on the next tick. A hold
whose thing is where "hand" on every tick after it was whole reads as before, to the last number. What a tracked
hand does stays UNKNOWN (B5363) and is said so: no row here is driven by tracked joints.

## The bars, as words, before any row

- (T1) A scripted hand that names its hold, the hold whole: on tick N the thing is moved from the hand as a table
  does it (heldBy null, where "air"). The script goes on naming it. On tick N + 1 world.hands.right.holds reads null.
- (T2) A mouse's hand with the button held down, the hold whole: the same move on tick N. On tick N + 1 the hold
  reads null.
- (T3) A hand that names nothing and stays shut (the fingers' own input, as a controller's reaches the system), the
  hold whole: the same move on tick N. On tick N + 1 the hold reads null.
- (T4) A hold that is NOT yet whole (blend under 1 at the end of the tick before): the same move does not end it by
  this line. The hold stands on tick N + 1, before the line and after it.
- (T1) to (T3) are seen RED first on the tree as it is, by name; (T4) reads green before and after.
- What the hand does on the ticks after N + 1 (a script that still names the thing, a button still down) is PRINTED
  by the rows and is no bar: STATED by the first table, a name given again on N + 2 would be a new take.
- (b) No other hold moves: the hands' whole group (unit and nights, tests/hands.*) reads the same counts before and
  after, the new rows aside, printed; the whole nights of the player's script (line_ticks, seeds 1987, 2, 5, 9) read
  the same by sha256 before and after.
- (c) On a scratch merge with the first table's pot's piece (agent/blender-table-trial-pothand at
  15e565a9140bccfab68502ddbda9cfa6609daf5b): his three rows of tests/table.pothand.test.ts read 3 of 3, and his five
  nights (night.first, seeds 1, 2, 3, 5, 1987, his tool) read the same sha256 on his tree alone and on the merge.
- (d) B5378 (4) as said above.
- No bar of any other row moves. No test's limit is lengthened. Nothing is named before (a) to (c) are printed.
