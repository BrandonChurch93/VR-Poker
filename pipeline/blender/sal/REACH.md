# Sal's reach to the pile and to the player's money (the lead, B108)

Written by `reach_measure.py`; do not edit by hand. Nothing is built from it and no target is moved. MEASURED unless marked.

## (a) The three limits of his reach, and whose they are

None is a number of the kit or of the config (STATED: `config/showcase.json` and `kit/` were searched for a lean, a twist of
the trunk and a shoulder's reach; the only near key is `faces.live.shoulderMaxDegrees` 20, the turn of the shoulders to a look).

| Limit | Whose | Where | Why it is that number |
| --- | --- | --- | --- |
| Lean 22 degrees | this folder's own | the largest `lean` of a pose in `actions.json`; the rule under it is `rules.railHoldsBellyDeg` (spine_1 0, spine_2 4 degrees) | his belly is 0.009 m from the rail at no lean; the two lower joints of the spine turn no further and the chest takes the rest |
| Twist 12 degrees | this folder's own | the largest `twist` of a pose | no check limits it |
| Shoulder forward 32 degrees | this folder's own | the largest `fwd` of a pose | no check limits it |

## (b) Hips off the chair, lean 22, shoulders forward 32, both hands

The hips' move forward at which both wrists reach their place. The rise costs reach at a held lean (the shoulder goes up, the
place stays on the felt), so the least move is forward with no rise. UNKNOWN: how high the hips must go for the trunk to pass
over the rail; no check was run with the hips moved (the solver has no key for it; the place was moved toward him instead).

| Place | Short now, hips on the chair (m) | Hips forward, no rise (m) | With a rise of 0.05 | 0.10 | 0.15 | 0.20 |
| --- | --- | --- | --- | --- | --- | --- |
| the pile's far edge | 0.309 | 0.32 | 0.333 | 0.355 | 0.386 | 0.426 |
| the pile's middle, from above | 0.149 | 0.16 | 0.171 | 0.194 | 0.224 | 0.264 |
| the player's money | 0.546 | 0.69 | 0.713 | 0.763 | 0.856 | out of reach |

The columns with a rise are STATED: worked out from the line from shoulder to place that fits the MEASURED readings (worst miss of the fit 0.0005 m, 0.0005 m, 0.0006 m).

## (c) The lean alone, hips on the chair

No lean brings both hands to any of the three. The table gives the least distance short and the lean where it is least.

| Place | Rail holds his belly (the rule as built): least short (m) | at lean (degrees) | Rail rule off (what-if): least short (m) | at lean | deepest point of him in the table stand-in there (m) |
| --- | --- | --- | --- | --- | --- |
| the pile's far edge | 0.270 | 52 | 0.175 | 68 | 0.0418 |
| the pile's middle, from above | 0.108 | 52 | 0.016 | 68 | 0.0418 |
| the player's money | 0.511 | 52 | 0.425 | 66 | 0.0414 |

Past these leans the reading of `short` jumps to 0 between two leans 2 degrees apart (with the rule: at 80, 86, 78; rule off: at 74, 84, 68 degrees), with layer points through and the trunk in the table. It is not counted as a reach; its cause is UNKNOWN.

## (d) Five roads, each place with its own hands (the manager's call M43)

MEASURED Dec 2, 2026, 8:31 AM MT with `reach_roads.py` on this build: 3948 poses tried, 3948 read back.
The pile and the cover are two-hand acts and the number is the hand that is farther short. The money and the ashtray are one-hand acts (right hand, twist 12,
right shoulder forward 32 for the money and 28 for the ashtray, as the builds reach with one hand). A pose counts only if it passes the checks every performance
passes: points through 0, no layer gap under -0.001 m, nothing 0.002 m or deeper in the table stand-in, hand and lower sleeve under 0.002 m in the trunk,
no wrist moved off its place. `short` is how far the hand stops from the place, in metres; 0.000 is a reach.

| Place | As built | More lean | Half rise, chair in place | Half rise, chair pushed back | Kneels on his seat | Up on his seat |
| --- | --- | --- | --- | --- | --- | --- |
| the pile's far edge, both hands (the pot pulled in) | 0.309 | 0.297 | none passes | 0.225 | 0.139 | 0.000 |
| the pile's middle from above, both hands (E5.04, the cover) | 0.149 | 0.136 | none passes | 0.063 | 0.002 | 0.000 |
| the player's money, right hand (H2.02, H2.03) | 0.443 | 0.432 | none passes | 0.369 | 0.265 | 0.124 |
| the ashtray, right hand | 0.298 | 0.286 | none passes | 0.215 | 0.133 | 0.000 |

The pose behind each number (the hips' move is from where he sits: forward is toward the table, up is off the chair):

| Place | As built | More lean | Half rise, chair in place | Half rise, chair pushed back | Kneels on his seat | Up on his seat |
| --- | --- | --- | --- | --- | --- | --- |
| the pile's far edge, both hands (the pot pulled in) | lean 22 | lean 28 | no pose | lean 22, hips forward -0.15 m, up 0.058 m, pelvis tipped 30 | lean 22, hips forward +0.00 m, up 0.320 m, pelvis tipped 30 | lean 22, hips forward +0.06 m, up 0.460 m, pelvis tipped 50 |
| the pile's middle from above, both hands (E5.04, the cover) | lean 22 | lean 28 | no pose | lean 22, hips forward -0.15 m, up 0.058 m, pelvis tipped 30 | lean 22, hips forward +0.00 m, up 0.320 m, pelvis tipped 30 | lean 22, hips forward +0.00 m, up 0.380 m, pelvis tipped 40 |
| the player's money, right hand (H2.02, H2.03) | lean 22 | lean 28 | no pose | lean 22, hips forward -0.12 m, up 0.058 m, pelvis tipped 25 | lean 22, hips forward +0.00 m, up 0.320 m, pelvis tipped 30 | lean 22, hips forward +0.06 m, up 0.460 m, pelvis tipped 50 |
| the ashtray, right hand | lean 22 | lean 28 | no pose | lean 22, hips forward -0.15 m, up 0.058 m, pelvis tipped 30 | lean 22, hips forward +0.00 m, up 0.320 m, pelvis tipped 30 | lean 22, hips forward +0.06 m, up 0.460 m, pelvis tipped 50 |

Does his trunk clear the rail? MEASURED for the same poses: the number of trunk points (jacket, waistcoat, shirt, tie, trousers) that stand over the table,
the height of the lowest of them over the rail's top (0.752 m), and the deepest point of all of him in the table stand-in.

| Place | As built | More lean | Half rise, chair in place | Half rise, chair pushed back | Kneels on his seat | Up on his seat |
| --- | --- | --- | --- | --- | --- | --- |
| the pile's far edge, both hands (the pot pulled in) | none over the table, in the table 0.0000 m | 78 points, lowest 0.252 m over, in the table 0.0000 m | no pose | 1990 points, lowest 0.018 m over, in the table 0.0000 m | 5419 points, lowest 0.005 m over, in the table 0.0000 m | 7026 points, lowest 0.048 m over, in the table 0.0000 m |
| the pile's middle from above, both hands (E5.04, the cover) | none over the table, in the table 0.0000 m | 78 points, lowest 0.252 m over, in the table 0.0000 m | no pose | 1988 points, lowest 0.018 m over, in the table 0.0000 m | 5419 points, lowest 0.005 m over, in the table 0.0000 m | 5941 points, lowest 0.015 m over, in the table 0.0000 m |
| the player's money, right hand (H2.02, H2.03) | 4 points, lowest 0.216 m over, in the table 0.0000 m | 192 points, lowest 0.162 m over, in the table 0.0000 m | no pose | 1885 points, lowest 0.014 m over, in the table 0.0000 m | 5302 points, lowest 0.004 m over, in the table 0.0000 m | 7025 points, lowest 0.048 m over, in the table 0.0000 m |
| the ashtray, right hand | none over the table, in the table 0.0000 m | 173 points, lowest 0.162 m over, in the table 0.0000 m | no pose | 1930 points, lowest 0.000 m over, in the table 0.0010 m | 5302 points, lowest 0.004 m over, in the table 0.0000 m | 7025 points, lowest 0.048 m over, in the table 0.0000 m |

## (e) What the roads say

1. THE LEAN ROAD IS CLOSED for the two acts on the pile (MEASURED, table (c) above): with the rail holding his belly the far edge is least short 0.270 m at lean 52 and the middle 0.108 m at lean 52; with the rail rule off, 0.175 m at lean 68 and 0.016 m at lean 68, with 0.0418 m of him in the table. Within the checks (table (d)) the lean stops at 28 (from lean 30 a layer gap goes under -0.001 m, from 32 layer points come through) and leaves 0.297 m and 0.136 m. No still of more lean is made.
2. THE HALF RISE WITH BOTH FEET ON THE FLOOR. STATED from `body.json` and the config: standing, his hip joints are 0.56 m up, 0.192 m UNDER the rail's top; seated they are 0.473 m up, so with his soles on the floor his hips rise 0.087 m at most. The seat stand-in's front edge is 0.20 m in front of his seat's place and the table's edge 0.259 m: 0.059 m between them on the plan. MEASURED: with the chair where it is and his feet on the floor in front of it, 0 of 672 poses pass; the one least deep in the table has 0.068 m of him in it (hips forward +0.20 m, up 0.087 m, pelvis tipped -10, lean 0). With the chair pushed back (his legs stand where the seat stand-in is now; a chair's place is not this folder's) the nearest pose is 0.225 m short of the far edge and 0.063 m short of the middle: hips 0.15 m BACK and 0.058 m up, pelvis tipped 30 degrees; his trunk is over the table, the lowest point 0.018 m over the rail's top, 0.0000 m in the table. NO POSE WITH HIS FEET ON THE FLOOR REACHES either place. Stills 03 and 04 are that nearest pose.
3. OFF THE FLOOR. Kneeling on his seat (hips 0.32 m up, forward +0.00 m, pelvis tipped 30): 0.002 m short of the middle and 0.139 m short of the far edge; trunk over the table, lowest point 0.005 m over the rail's top. His knees are 0.111 m behind his seat's place and his shins lie back past the seat's back edge (0.24 m behind it): whether a chair's back leaves room is UNKNOWN (the seat is a box here). Stills 05 and 06. Up on his seat with both feet on its top, crouched: he REACHES the far edge (0.000 m short; hips up 0.46 m, forward +0.06 m, pelvis tipped 50) and the middle (0.000 m short; hips up 0.38 m, pelvis tipped 40); trunk over the table, lowest point 0.048 m and 0.015 m over the rail's top. That is a climb onto the chair, not a half rise. Stills 07 and 08.
4. THE PLAYER'S MONEY STAYS OUT OF REACH from his side of the table on every road (MEASURED, one hand): 0.443 m short as built, 0.432 m with the lean where it is least within the checks (lean 28; with the layer checks not applied the least is 0.409 m at lean 52, with 83 layer points through), 0.369 m in the half rise with the chair pushed back, 0.265 m kneeling, 0.124 m up on his seat. The least is 0.124 m. No still of a rise is made for it. (Table (b) above and the hand-over have 0.546 m as built: that is BOTH hands sent to the money, no twist, both shoulders forward 32, the hand that is farther short. 0.443 m here is the right hand alone, twist 12, right shoulder forward 32, as a one-hand act is made.)
5. THE ASHTRAY, one hand: 0.298 m short as built, 0.286 m with the lean (lean 28; with the layer checks not applied the least is 0.253 m at lean 58, with 103 layer points through), 0.215 m in the half rise with the chair pushed back, 0.133 m kneeling, 0.000 m up on his seat. (The hand-over's 0.348 m is the plan distance of the hold point in the pose `ash_reach` as idle 2 plays it; the number here is the check's `short` with the hand sent to the ashtray itself.)
6. ROUGH, not built, not measured on a body: could Vince or Donnie, seated, reach the player's money? Sal's right hand as built gets 0.79 m from his seat's place on the plan (1.229 m to the money less 0.443 m short). The money is 0.660 m from Vince's seat's place and 1.195 m from Donnie's (`src/scenes/table/layout.ts` SEATS and PLACES). With Sal's arm as the yardstick Vince reaches it with 0.13 m to spare and Donnie is 0.41 m short; with the arm made longer by each man's height over Sal's (1.20 and 1.14), Vince has 0.29 m to spare and Donnie is 0.30 m short. So, roughly: Vince yes, Donnie no. Their bodies are not built; this is a yardstick, not a measure.

## (f) The kit's two lines that bear on the choice, word for word

- `kit/02-SUBJECT.md`, line 25: "The men keep their seats: Sal opposite the player, Vince on the player's left, Donnie on the player's right."
- `kit/02-SUBJECT.md`, Sal's row: "He deals, takes and pays out the pot, sells from under the table"

Nothing here is joined to the game. Until Brandon's word the stand-ins play (B108): `pull-in-the-pot` with his hands at the pile's near edge; E5.04, H2.02 and H2.03 are named stand-ins.
`actions.py` stops the build if a performance holds a pose with a move of the hips.

## (g) The stills (copies in `pipeline/blender/sal/reach/`)

Each still: from the player's eye in the view room.v1 (config seat.eyeHeightM, formats.seatFovDegrees, the tilt of room.v1), film level, the same light,
1568 pixels wide. Plain preview colours, no look materials. On the table stand-in: the yellow disc is the pile's place (0.1675 m round the pot's middle), the two red
dots are where his hands would go on the pile's far edge, the grey disc is the ashtray's place, the blue disc is the player's money's place.
None of these poses is joined to the game. `reach-sides.jpg` is the same poses from his right side, for the legs and the chair.
In every pose here his head rides his chest and tips with his trunk: the body's file gives the neck and the head no key (the head's own moves are the head builder's). No pose with the head lifted toward the player was tried, so how much of his face a lifted head would show is UNKNOWN.

- reach-01: As built, the stand-in that plays today for the pot pulled in and for E5.04: both hands at the pile's NEAR edge. Short of the near edge 0.000 m; of the far edge and of the middle see the table. Hips on the chair, lean 22. Checks: points through 0, worst layer gap 0.0018 m, deepest in the table 0.0000 m, hand in trunk 0.0000 m, lower sleeve in trunk 0.0000 m, upper sleeve deeper than at rest 0.0000 m. No point of his trunk is over the table. SEEN of his face from the player's eye: all of it: both brows, both eyes, nose, mouth, cigar.
- reach-02: As built, farthest reach of the right hand toward the player's money (H2.02 has no performance in the file; nothing plays today). Short 0.443 m. Hips forward +0.000 m, up 0.000 m, pelvis tipped 0 degrees, lean 22. Checks: points through 0, worst layer gap 0.0018 m, deepest in the table 0.0000 m, hand in trunk 0.0000 m, lower sleeve in trunk 0.0000 m, upper sleeve deeper than at rest 0.0326 m. Trunk over the table: 4 points, the lowest 0.216 m over the rail's top. SEEN of his face from the player's eye: all of it: both brows, both eyes, nose, mouth, cigar.
- reach-03: Half rise, feet on the floor, toward the pile's far edge (the pot pulled in). His legs stand where the seat stand-in is: the pose holds only if his chair is pushed back. Short 0.225 m. Hips forward -0.150 m, up 0.058 m, pelvis tipped 30 degrees, lean 22. Checks: points through 0, worst layer gap 0.0018 m, deepest in the table 0.0000 m, hand in trunk 0.0000 m, lower sleeve in trunk 0.0000 m, upper sleeve deeper than at rest 0.0180 m. Trunk over the table: 1990 points, the lowest 0.018 m over the rail's top. SEEN of his face from the player's eye: the top of his head, both brows, the nose and the cigar; his eyes are dark slits under the brows (no white of an eye shows); of his mouth one line at a corner, the lips and chin not.
- reach-04: Half rise, feet on the floor, over the pile's middle (E5.04, the cover). His legs stand where the seat stand-in is: the pose holds only if his chair is pushed back. Short 0.063 m. Hips forward -0.150 m, up 0.058 m, pelvis tipped 30 degrees, lean 22. Checks: points through 0, worst layer gap 0.0018 m, deepest in the table 0.0000 m, hand in trunk 0.0000 m, lower sleeve in trunk 0.0000 m, upper sleeve deeper than at rest 0.0254 m. Trunk over the table: 1988 points, the lowest 0.018 m over the rail's top. SEEN of his face from the player's eye: the same as reach-03: the top of his head, both brows, the nose and the cigar; his eyes are dark slits under the brows; of his mouth one line at a corner.
- reach-05: He kneels on his seat, toward the pile's far edge (the pot pulled in). His shins lie back past the seat's back edge. Short 0.139 m. Hips forward +0.000 m, up 0.320 m, pelvis tipped 30 degrees, lean 22. Checks: points through 0, worst layer gap 0.0018 m, deepest in the table 0.0000 m, hand in trunk 0.0000 m, lower sleeve in trunk 0.0000 m, upper sleeve deeper than at rest 0.0083 m. Trunk over the table: 5419 points, the lowest 0.005 m over the rail's top. SEEN of his face from the player's eye: the top of his head (more of it than face), both brows, the nose and the cigar; his eyes are dark slits under the brows; of his mouth one line at a corner, the lips and chin not.
- reach-06: He kneels on his seat, over the pile's middle (E5.04, the cover). His shins lie back past the seat's back edge. Short 0.002 m. Hips forward +0.000 m, up 0.320 m, pelvis tipped 30 degrees, lean 22. Checks: points through 0, worst layer gap 0.0018 m, deepest in the table 0.0000 m, hand in trunk 0.0000 m, lower sleeve in trunk 0.0000 m, upper sleeve deeper than at rest 0.0082 m. Trunk over the table: 5419 points, the lowest 0.005 m over the rail's top. SEEN of his face from the player's eye: the same as reach-05: the top of his head, both brows, the nose and the cigar; his eyes are dark slits; of his mouth one line at a corner.
- reach-07: He is up on his seat, both feet on the seat's top, crouched, hands on the pile's far edge (the pot pulled in). Short 0.000 m. Hips forward +0.060 m, up 0.460 m, pelvis tipped 50 degrees, lean 22. Checks: points through 0, worst layer gap 0.0018 m, deepest in the table 0.0000 m, hand in trunk 0.0000 m, lower sleeve in trunk 0.0000 m, upper sleeve deeper than at rest 0.0124 m. Trunk over the table: 7026 points, the lowest 0.048 m over the rail's top. SEEN of his face from the player's eye: the top of his head, the line of his brows and the end of the cigar. No eye, no mouth, the nose only as a tip under the brows.
- reach-08: He is up on his seat, both feet on the seat's top, crouched, hands over the pile's middle (E5.04, the cover). Short 0.000 m. Hips forward +0.000 m, up 0.380 m, pelvis tipped 40 degrees, lean 22. Checks: points through 0, worst layer gap 0.0018 m, deepest in the table 0.0000 m, hand in trunk 0.0000 m, lower sleeve in trunk 0.0000 m, upper sleeve deeper than at rest 0.0000 m. Trunk over the table: 5941 points, the lowest 0.015 m over the rail's top. SEEN of his face from the player's eye: the top of his head, both brows, the nose and the cigar; his eyes are dark slits; of his mouth one line at a corner.
