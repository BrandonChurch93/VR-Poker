# What in the table's files lets a hand's pass tip a glass (B6209 (6)): one read by file, no run, nothing mended

Dec 11, 2026, table_builder_twenty. Headset: UNKNOWN. The shop's trial and its base 1c6baf8b are NOT READ:
this says what the table's lines allow, not which of them his four starts took.

## Where a thing that tips is put on its side

`tipOver` is called from three lines and no other (MEASURED by search, src/scenes/table):

1. queries.ts line 866, in `pushWith`: the flat of an empty hand.
2. things.ts lines 2439 and 2440, in `pushApart`: a knock from another free thing that is not flat.

A thing in a hand reads no other thing (`carry`, queries.ts lines 267 to 330): a held thing goes through the
glass and tips nothing. `pushWith` is not called while the hand holds, nor on the tick after it held
(index.ts lines 395, 396 and 402).

## Way 1: the empty hand's own push (queries.ts lines 829 to 870)

The glass is pushed when the hand is within 84 mm of its middle seen from above (HAND_FLAT.radiusM 45 mm,
things.ts line 1990, and the glass's 39 mm, kinds.ts line 44), moves toward it, and its palm's band of
25 mm up and down meets the glass's height. It tips when the push is faster than HAND.tipPushSpeed, 1.2 m/s
(line 33): 20.0 mm a tick at 60 ticks a second.

- A hand that was not at the glass a tick ago eases it: at most HAND.easeMostSpeed, 1 m/s (line 46). That
  tick never tips it.
- A hand that was at it a tick ago pushes at its own speed, up to 3 m/s (line 39, line 855). So a hand that
  is within reach on two ticks running and goes more than 20.0 mm a tick, level, on the second tips it.
  The ease guards the first tick only.

## Way 2: the hand pushes another thing into the glass (things.ts lines 2402 to 2445)

An empty hand on its way to a thing pushes that thing as above (eased to 1 m/s at the most on the first
tick, the hand's own speed after). Two free things that overlap and close on each other part with
1.3 x the closing speed, shared by weight; the glass tips when its share is over SIM.tipSpeed, 0.45 m/s
(things.ts line 41). By sum, for a thing of 0.3 kg (hairspray, tonic; kinds.ts lines 82 and 95) against
the glass's 0.25 kg: the glass takes 1.3 x 0.3 / 0.55 = 0.71 of the closing speed, so a closing speed over
0.63 m/s tips it. An eased push of 1 m/s is enough. The same holds for a thing let go that is still moving
when it meets the glass.

## How to tell the two apart in a run (by file)

`tipOver` says "tipped" with the glass's id and speed. Way 2 is in `pushApart`, which says "hit" with the
other thing's id on the same tick when the closing speed is over 0.35 m/s (SIM.bounceMin, line 35); way 1
writes `data.pushed`, `data.byX` and `data.byZ` on the glass (queries.ts lines 861 to 865).

## Whether the same lines stand on 0743e0b4

Yes (MEASURED): `pushWith` is the same 42 lines at the same place (line 829, the tip on line 866), HAND's
numbers the same (lines 24 to 47), `pushApart` the same 46 lines (line 2402, the tips on lines 2439 and
2440), SIM.tipSpeed 0.45, the glass's line and HAND_FLAT the same, and the call the same (index.ts line 402).
`pushWith`, `pushApart`, the four numbers of HAND and SIM.tipSpeed are the same too on 3370f4c6, on d1710d18
(the call on line 415 there) and on 9b6eac12 (lines 787, 824, 2366, 2403 and 2404).

NOT READ: where the player's glass and the bought thing stand, the scripted hand's path and speed, and
which way his four starts took.
