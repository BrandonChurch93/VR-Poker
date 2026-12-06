# B890 (4) / B891: where each man's finger pads are at rest (for the piles' spots)

Written Dec 5, 2026, 11:05 AM MT. Branch `agent/rough-bodies`.

- Tool: `restpads.ts` here, commit `d1b3c6c6a3ecc8a38c4092cbeba3571dd6b1386d`; the four files
  `{rough,film}_night_first_2.{tsv,txt}` were written from that commit (the only lines of `git status --short`
  were this folder's own four output files of the run before, which this run wrote over).
- The men's code is `e179fc74` (nothing of the men's moved between it and `d1b3c6c6`).
- Rebuild: `npx tsx pipeline/look/bench/men_pace/proofs/b891_restpads/restpads.ts pipeline/look/bench/men_pace/proofs/b891_restpads/rough_night_first_2 rough 2` (and `film`).
- The night: `night.first`, seed 2, to its end (tick 70,864), LIST READ, the list of commit `d1b3c6c6`.

## What is counted (STATED)

A drawing is at rest when the man's file says no clip is playing and no going-over from the clip before is laid
on it. Both men are then drawn as `HOLD <man>.action.idle-at-the-table.1 step 0` on every such tick (MEASURED:
Vince 60,011 of 70,864 ticks, Donnie 49,827). A pad is the vertices skinned most to the last bone of a finger.
A box is over every such vertex on every such tick: the shoulders' turn and the breath move the resting hand,
so a pad's box is wider than the pad. Room metres: x toward Donnie's seat, z toward the player; the felt's top
is y 0.74; the height is the lowest vertex's, in mm over the felt's top (minus: under it).

## MEASURED, rough (film beside it where it differs by 1 mm or more)

| man | hand | pad | x from | x to | z from | z to | x mean | z mean | lowest, mm over the felt |
|---|---|---|---|---|---|---|---|---|---|
| Donnie | L | all five | 0.3930 | 0.5084 | 0.0302 | 0.1983 | 0.4326 | 0.0985 | 32.6 |
| Donnie | L | index | 0.4186 | 0.4546 | 0.0302 | 0.1170 | 0.4345 | 0.0652 | 52.7 |
| Donnie | L | middle | 0.3974 | 0.4374 | 0.0476 | 0.1389 | 0.4151 | 0.0845 | 42.5 |
| Donnie | L | pinky | 0.3962 | 0.4413 | 0.1085 | 0.1983 | 0.4160 | 0.1458 | 32.6 |
| Donnie | L | ring | 0.3930 | 0.4356 | 0.0762 | 0.1679 | 0.4121 | 0.1139 | 35.7 |
| Donnie | L | thumb | 0.4671 | 0.5084 | 0.0476 | 0.1341 | 0.4839 | 0.0841 | 35.1 |
| Donnie | R | all five | 0.4080 | 0.5294 | -0.2122 | -0.0417 | 0.4532 | -0.1213 | -32.5 |
| Donnie | R | index | 0.4324 | 0.4699 | -0.1281 | -0.0417 | 0.4514 | -0.0895 | -22.7 |
| Donnie | R | middle | 0.4128 | 0.4544 | -0.1517 | -0.0607 | 0.4347 | -0.1112 | -30.8 |
| Donnie | R | pinky | 0.4126 | 0.4590 | -0.2122 | -0.1235 | 0.4382 | -0.1737 | -29.6 |
| Donnie | R | ring | 0.4080 | 0.4523 | -0.1815 | -0.0904 | 0.4319 | -0.1414 | -32.5 |
| Donnie | R | thumb | 0.4885 | 0.5294 | -0.1287 | -0.0503 | 0.5081 | -0.0928 | -22.1 |
| Vince | L | all five | -0.5255 | -0.3632 (-0.3580) | -0.1257 (-0.1286) | 0.0456 | -0.4224 (-0.4210) | -0.0222 (-0.0251) | 83.0 |
| Vince | L | index | -0.4270 | -0.3941 (-0.3923) | -0.0705 (-0.0767) | 0.0411 | -0.4104 | -0.0067 (-0.0098) | 171.8 (170.6) |
| Vince | L | little | -0.4010 | -0.3632 (-0.3580) | -0.1257 (-0.1286) | -0.0078 | -0.3838 (-0.3822) | -0.0596 (-0.0615) | 83.0 |
| Vince | L | middle | -0.4263 | -0.3920 (-0.3864) | -0.0823 (-0.0852) | 0.0346 | -0.4120 (-0.4102) | -0.0159 (-0.0181) | 129.7 |
| Vince | L | ring | -0.4130 | -0.3768 (-0.3712) | -0.1022 (-0.1052) | 0.0161 | -0.3973 (-0.3955) | -0.0352 (-0.0375) | 104.9 |
| Vince | L | thumb | -0.5255 | -0.4894 (-0.4878) | -0.0508 (-0.0592) | 0.0456 | -0.5076 | 0.0055 (0.0013) | 164.6 |
| Vince | R | all five | -0.4980 (-0.5026) | -0.3397 | -0.0027 (-0.0040) | 0.2699 (0.2714) | -0.3915 (-0.3927) | 0.1332 (0.1347) | -38.4 |
| Vince | R | index | -0.4067 (-0.4098) | -0.3583 | 0.0396 | 0.1626 (0.1651) | -0.3788 (-0.3801) | 0.1013 (0.1023) | -26.9 |
| Vince | R | little | -0.4073 (-0.4108) | -0.3423 | 0.1487 | 0.2699 (0.2714) | -0.3718 (-0.3730) | 0.2113 | -33.8 |
| Vince | R | middle | -0.3977 (-0.4015) | -0.3426 | 0.0714 | 0.1978 (0.2001) | -0.3665 (-0.3679) | 0.1353 | -37.9 |
| Vince | R | ring | -0.4002 (-0.4043) | -0.3397 | 0.1095 | 0.2345 (0.2364) | -0.3667 (-0.3680) | 0.1733 | -38.4 |
| Vince | R | thumb | -0.4980 (-0.5026) | -0.4562 (-0.4552) | -0.0027 (-0.0040) | 0.1037 (0.1101) | -0.4732 (-0.4742) | 0.0463 (0.0495) | -21.5 |

The piles' spots today (`src/scenes/men/reach.ts`'s `piles`, flat x, z): Vince (-0.395, 0.026) and
(-0.350, 0.088); Donnie (0.343, 0.007) and (0.388, 0.070).

## What differs from a hand lying on the felt, worst first

1. BOTH MEN'S RIGHT PADS ARE UNDER THE FELT'S TOP AT REST: Vince's lowest 38.4 mm under, Donnie's 32.5 mm
   under, on the rest pose itself. This is B698 (2) (0 vertices of a hand under the felt at rest), mine and not
   mended yet. When it is, the right hands' heights here change; their flat places are meant to stay.
2. A resting pad sweeps a box of 33 to 65 mm in x and 86 to 126 mm in z over the night (the shoulders' turn
   swings the forearm): 20 mm clear of the mean place is not 20 mm clear of the box.
3. The spots' middles against the boxes, flat (a pile's own breadth not taken off): Vince's second spot
   (-0.350, 0.088) is inside the box of his right middle pad and 8 mm from his right index's; his first
   (-0.395, 0.026) is inside the boxes of his left index and middle pads (which stand 130 mm and more over the
   felt) and 14 mm from his right index's. Donnie's second spot (0.388, 0.070) is 9 mm from his left middle
   pad's box and 8 mm from his left ring's; his first (0.343, 0.007) is 50 mm from the nearest left box and
   49 mm from the nearest right one.
4. Vince's left pads are 83 to 172 mm over the felt (his cards' hand), Donnie's left 33 to 53 mm over it.

## Not in these files

The 4 drawn steps after a clip ends (not playing, a going-over laid on): Vince 1,792 ticks, Donnie 2,872. The
idles' own clips and every other clip. Sal. One night only (seed 2).

Nothing here is a picture. Nothing under `references/approved/` was read into a tool or written.
