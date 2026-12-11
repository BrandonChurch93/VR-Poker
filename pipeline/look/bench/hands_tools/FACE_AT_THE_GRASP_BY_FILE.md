# Which face of the right cloth is turned to glass.You at the place-1 grasp: by file, with a sum of my own

Dec 11, 3:52 PM MT, the hands' builder. Named as NEXT in my 3:43 and 3:49 PM mails. NOTHING RAN in the game: no
pose, no tick, no src line, no place moved, no number read again. BY FILE at ad2d9f1e (0 changed) and BY RECORD
from two prints of today; the arithmetic is mine (`sleeve_line/face_by_file.py`, print `sleeve_line/face_by_file.txt`).

## Misses first

1. THIS IS A SUM OF MINE, NOT A READ. I wrote three of the game's functions again in python from their lines
   (reachTurn, boneTurn, aimAlong). The game's own code was not run. Two checks against the record stand below;
   they are checks of the sum's geometry in plan, not of the cloth.
2. The sleeve is taken as ONE STIFF PIECE turned about the wrist's point by the shortest turn onto the elbow's
   line. The cuff's own bone (clay-pose.ts, `rig.cuff`) and the sleeve's easing over the ticks before
   (SLEEVE.easeTicks) are NOT in the sum: NOT READ.
3. The forearm's rise and heading are the record's at the LAST tick reckoned alone (the elbow sum's print);
   the hand's turn is graspPose's by file (on record the wrist is off it by 0.000 to 0.027 deg on the ticks
   reckoned).
4. That the model's own x, y, z are the hand's own is BY FILE (the model's root and mesh nodes carry no turn;
   poseClayHand sets the root to the wrist). That the rig's bind equals its rest is NOT checked.
5. NOTHING HERE IS A CAUSE. It says which guesses of BALLS_AND_CLOTH_BY_FILE.md can now be weighed and how
   the numbers lie side by side. A cause would need a cloth read with the body changed; none is open.
6. The rough tier's right hand at place 1 alone, the game as written. Any other place, the left hand, the film
   tier, a lifted or swung arm: NOT READ.

## What the files say (BY FILE)

- The five things' kinds (die, dart, quarters, bottle_rocket, flare) are none of the wrapped kinds
  (grips.ts 221: roll, glass, whiskey_glass, whiskey_bottle, beer_bottle), so their grip is the generic one,
  whose reach is "over" in every branch (grips.ts 465 to 564), and graspPose takes reachTurn (poses.ts 34, 67):
  palm down, fingers along the level line from the shoulder to the thing, tipped up by 0.15 rad.
- boneTurn (skeleton.ts 324): the hand's z looks back along the fingers, its x is the cross of upright and z,
  so the hand's x is LEVEL by construction; its y stands 8.59 deg from upright (the 0.15 rad).
- aimAlong (sleeve.ts 380): the sleeve is turned from the hand's z onto the elbow's line by the shortest turn,
  "so the sleeve does not twist about itself" (sleeve.ts 300).
- The cloth as built: wide along x (half width 43.70 to 60.84 mm), thin along y (half depth 30.08 to 42.91 mm),
  long along z (BALLS_AND_CLOTH_BY_FILE.md).

## The sum, 41 starts (BY SUM, mine)

| thing | starts | the bend, hand's line to elbow's line, deg | wide axis from level, deg | deep axis from upright, deg | glass.You's middle from the sleeve's line in plan, mm (his right positive) | along the line from the wrist, mm |
|---|---|---|---|---|---|---|
| bottle_rocket | 9 | 12.90 | 0.27 | 3.08 | +14.9 | 91.3 |
| dice | 10 | 13.20 | 0.23 | 3.55 | +5.7 | 139.5 |
| darts | 9 | 13.61 | 0.24 | 3.80 | -0.3 | 88.3 |
| quarters | 6 | 13.43 | 0.25 | 3.59 | -39.9 | 114.9 |
| flare | 7 | 13.27 | 0.28 | 3.24 | -38.4 | 74.7 |

(Each thing's starts agree to the decimals shown: the place is one and the wrist plays by under 2 mm.)

- THE ANSWER, BY SUM: at the grasp the cloth's WIDE axis lies level to 0.23 to 0.28 deg and its DEEP axis
  stands 3.08 to 3.80 deg from upright. So the cloth's half WIDTH is what faces a thing beside the sleeve's
  line, and its half DEPTH is what faces a thing's top from above.
- The glass's middle lies within its own radius (39.0 mm, on record) of the sleeve's line in plan in 35 of
  41 starts, so the line runs through the glass's outline there (within 15 mm of its middle in 28); in the 6
  quarters' starts it lies 39.89 mm off, the line passing 0.89 mm outside the outline.

### Two checks against the record (no number read again)

- Where the cloth read of 3:27 PM has its deepest point along the sleeve, less the glass's middle along the
  line by this sum: within -1.3 to +2.2 mm in 41 of 41 (the cloth's rings stand 16.3 mm apart there).
- The side of the line the glass's middle lies on by this sum, against the side the least step of the across
  sum goes to (away from the glass): agree in 40 of 41. The one: darts, seed 3, where the middle lies 0.31 mm
  from the line and the record's two sides are 101 and 101 mm.

## The cloth's reach from the sleeve's line beside the balls' round body (BY FILE and BY SUM, mm)

Rings 4 to 19 (26.5 to 252.4 mm along), where the balls make a body; the full table of 22 rings is in the print.

| the way | the cloth's reach | the body less the cloth | on record beside it (BY RECORD) |
|---|---|---|---|
| level, toward his right | 44.86 to 53.43 | -3.19 to +5.30 | across the line the balls stood for the cloth to -1 to 3 mm (3:13 PM) |
| level, toward the table's middle | 44.49 to 56.69 | -4.81 to +4.81 | the same |
| upward | 27.87 to 43.45 | +9.22 to +20.75 (the body FATTER) | the over point's height: the sum asks 11 to 33 mm more than the cloth |
| downward | 32.25 to 47.04 | +3.53 to +16.17 (the body FATTER) | lifted, the cloth stands 9.55 to 20.69 mm farther out than the sum says; NOT WEIGHED: a lifted arm turns its faces |

Outside those rings, level: ring 1 the body 15.94 to 18.64 mm UNDER the cloth, ring 2 6.48 to 7.82 under,
ring 20 11.81 to 13.98 under, ring 21 27.93 to 33.75 under; ring 22 (520 mm) has no ball.

## Which guesses can now be weighed

- D2 (the body is round, the cloth an oval): WEIGHABLE at the grasp. The two rows where the sum and the cloth
  were read on the same question fall on the same side as the file's numbers: level, the body and the cloth
  within 5.30 mm and the record within 3 mm; upward, the body 9.22 to 20.75 mm fatter and the sum asking 11
  to 33 mm more. The size of the second is covered in part alone; the rest NOT READ.
- D3 (the body thinner than the cloth at the wrist) and D4 (past 252 mm): NOT WEIGHED here. They bear on a
  swung arm and on a place along the line, where the faces and the rings at the glass are others.
- D5 (the ticks) and D6 (the grid): untouched by this paper.
- The lift: NOT WEIGHED (the table's last row).
