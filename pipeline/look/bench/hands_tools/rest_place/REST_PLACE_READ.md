# Which hand lies in the roll and the glass: a read on ad2d9f1e (10:47 MT, Dec 10)

By hands_unit_twentyfive. Tree ad2d9f1ee8b7127a2991735405909344eecc3fc0, 0 files changed. Sums alone; nothing drawn,
nothing built, nothing moved. Why: a mail of the first table's builder (10:30, STATED by him) gives the player's
"two hands at rest" with wrists at (-180, 775.8, 420) and (180, 775.8, 420) mm, no turn, and counts their corners
inside the player's roll and glass. Those are not the wrists of the hands' rest.

MEASURED by me (where.mts, gap.mts beside this page):

- night.first, seed 2, run by src/capture/worldtake startNight with no hand source: both wrists stand at
  (+-180.0, 775.8, 420.0) mm, turn none, curl 0, 0, 0, 0, 0, holds null on 4,597 of 4,597 ticks. That is the hand
  the world starts with (src/core/world.ts, stillHand: +-0.18, table + 0.03, 0.42), which no hands' file sets and
  no source has moved. The preset's own line says autoplay false.
- hand.whole, seed 2 (the scripted hands): the wrists stand at the hands' rest, (-140.0, 825.0, 520.0) mm on 3,912
  of 4,597 ticks (left) and (140.0, 825.0, 520.0) on 3,102 (right), turned (q 0.0499, -+0.0443, +-0.0022, 0.9978).
  At tick 4597 itself the left holds card.11 and the right holds fan.You.
- By sum on ten points of each hand (wrist, four knuckles, five finger ends; 11.5 mm taken as a point's radius),
  against the roll as a box and the glass as a cylinder at the places he gives (STATED by him: roll.You.0 at
  (-172, 292) mm, 66 by 54 by 54, top 794; glass.You at (238, 328) mm, 78 across, top 825):

| hand | lowest point, mm | nearest point to the roll, mm | to the glass, mm | points inside |
|---|---|---|---|---|
| the hands' rest, left | 795.1 | 73.4 (61.9 less the radius) | 297.1 | 0 |
| the hands' rest, right | 795.1 | 247.6 | 71.1 (59.6 less the radius) | 0 |
| the hand no source moved, left | 749.5 | -10.0 (inside) | 305.7 | 3 in the roll |
| the hand no source moved, right | 749.5 | 246.6 | -11.1 (inside) | 2 in the glass |

What it says: the hand in the roll and the glass is the world's starting hand, seen where nothing moves the hands;
the hands' rest clears both by about 60 mm on these ten points.

Not the same read as his: his sum is the mesh's corners (30,414 and 28,932), mine ten points; his lowest corner
is 764.08 mm where my lowest point of that hand is 749.5 (the thumb's end as handPoints gives it at curl 0). I
have not run his tool or drawn his stills.

STATED, not run: the mouse's hands start at restPose (src/hands/sources/mouse.ts, line 262).
UNKNOWN: which pages a player can open where no source moves the hands; a tracked hand; a headset; the mesh's
corners at the hands' rest against the two things; other ticks, seeds and seats.
The rest is not moved (B3142 (5), B5865). src/core is read only (B794): I change nothing there and ask nothing.
