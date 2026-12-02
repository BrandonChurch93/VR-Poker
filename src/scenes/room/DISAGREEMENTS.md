# Where the approved pictures disagree, and what the room does

Decision B25 of the lead (Dec 2, 2026, 2:02 AM MT): V1 is the master of where a thing stands; nothing V1 shows is
moved to serve V2 or V3; what V1 does not show is placed by V2 and V3. kit/06-ASSETS.md, Settled differences: until
an answer comes the build stays closest to the approved image.

How the numbers were taken. Copies of the pictures under out/work/room-refs/ (never the files under
references/approved/). A place in V1 is a fraction of the picture's width and height read off a grid drawn every
0.02 over the copy, so each reading is good to about 0.01 (0.6 degrees sideways, 0.8 degrees up). Degrees come from
the camera of `views.V1` in layout.ts: the eye at [0, 1.2, 0.9], 70 degrees high (config.formats.seatFovDegrees),
16:9, pitched 5.5 degrees down. "Left" and "right" are from straight ahead; "up" is above eye level. MEASURED means
read that way on Dec 2, 2026, between 2:00 and 2:12 AM MT; READ ROUGHLY means read by eye off the small copy earlier
that night; UNKNOWN means not read yet. Nothing here says a thing looks right: a fresh reviewer judges the pairs.

## Between V1 and V2 or V3

How V2 and V3 were read (2:16 AM MT): a 0.02 grid over the copies of V2 and V3 (the pictures only), and, for the
room, where the layout's places fall in `views.V2` and `views.V3` worked out by `seenIn` (numbers, no drawing). The
men's heads are the stand-ins' of origin/main. Both pictures have their man higher in the frame than the room's views
do (Donnie's head at 0.335 of the width and 0.14 of the height in V2 against 0.353 and 0.29; Vince's at 0.787 and
0.13 in V3 against 0.649 and 0.25), so the pictures look further down than `views.V2` and `views.V3`, and V3 is
turned less far left; the views have not been changed (see Not yet settled).

| The thing | Where V1 has it | Where V2 or V3 has it | What the room does |
| --- | --- | --- | --- |
| The keg stack by the right wall | MEASURED: a sliver from 0.97 of the width to the right edge (49.5 degrees right and beyond), its top at 0.64 of the height (16.6 degrees below eye level; about 0.8 m up, neither one keg nor two) | MEASURED, V2: two kegs, one on the other, from 0.465 to 0.56 of V2's width, top at 0.37 of its height; on the right wall that is z -0.05, 62 degrees right of the seat's straight ahead, which is wholly outside V1 | Two kegs (V2's count) at x 1.79, z -0.34, where V1's sliver has them (55.3 degrees right; left edge at 0.96 to 0.975 of V1's width, worked out). In V2 they fall at 0.45 of the width, 0.06 left of where V2 draws them. |
| The crates by the right wall | MEASURED: bare wall right of Donnie's head (0.93 to 1.0 of the width) and between the phone and his head, from the top down to 0.47 of the height (3 degrees below eye level) | MEASURED, V2: crates behind and above the kegs, 0.44 to 0.56 of V2's width, the top one's upper edge at 0.07 of the height (four crates high or more) | Two crates (1.12 m), not more, so that none stands where V1 has bare wall; they fall at 0.34 of V2's width with their top at 0.37 of its height. V2's upper crates are left out. |
| The door's pink light and the back right corner | MEASURED: the door 6.7 to 24.1 degrees right; the back wall runs on to the picture's right edge | MEASURED, V2: pink light at the top edge from 0.50 to 0.60 of V2's width, right of Donnie's head and over the crates; a wall's corner near 0.57 to 0.60 | V1's door. In `views.V2` the door's right jamb falls at 0.15 to 0.18 of the width and the back right corner at 0.30. V2's corner would need the back wall in front of Sal's seat; it cannot be built with V1. |
| The shelf of six bottles | READ ROUGHLY: 40 to 51 degrees left, 15 degrees up, the six bottles inside the picture between 0.01 and 0.115 of the width (0.5 m of wall), the board cut by the left edge; on the left wall z -1.5 to -0.7, 1.7 m up | MEASURED, V3: the board from 0.30 to 0.62 of V3's width at 0.205 to 0.23 of its height, the six bottles across 0.30 to 0.60; on the left wall that is 1.9 m of board from z -1.0 to z +0.9, beside and behind the player's left shoulder, 1.7 m up | V1's place and a 0.9 m board (in `views.V3` 0.61 to 0.70 of the width at 0.20 of the height: the height agrees, the length and the place along the wall do not). |
| The calendar | READ ROUGHLY: under the shelf, 45 to 50 degrees left, at eye level | MEASURED, V3: right of the shelf and above it, 0.65 to 0.73 of the width, 0.02 to 0.14 of the height | V1's place, under the shelf. |
| The kegs, crates and radio behind Vince | MEASURED (below): 20 to 35 degrees left | MEASURED, V3: none; bare wall and the calendar between the shelf and Vince | V1's. In `views.V3` the radio falls at 0.77 of the width and the tall keg stack's top at 0.89, where V3 has Vince and the lamp. |
| The side table and the seat-height crate | not in V1 | picture T, V2 and V3 draw them | Not the room's: they are the table's rows `table.side-table` and `table.side-crate` (the lead, 2:02 AM MT). |

## Inside V1 itself (the picture is not one true perspective)

| The thing | What V1 shows | Why it cannot all be true at once | What the room does |
| --- | --- | --- | --- |
| The lamp's rim | READ ROUGHLY: the rim is drawn as an ellipse about 0.16 as high as it is wide, which is a ring seen from 9 degrees below; the shade stands at the picture's top edge, 24 degrees or more above eye level | A ring 24 degrees above the eye is seen from 24 degrees below, not 9 | Hangs the lamp where the picture places it (pivot at the ceiling over the table's middle, rim 1.6 m up). In the look the rim is a wider ring than in the picture. |
| The two keg stacks | MEASURED: the tall stack's middle at 0.349 of the width (20.6 degrees left), 0.058 of the width across, its top at 0.315 of the height (9.0 degrees up); the radio's keg at 0.297 (26.8 degrees left), 0.065 across, its top 5.5 degrees below eye level; the kegs stand in front of the crates and are drawn about as high as wide | 0.058 of the width is a keg 0.39 m across only if it stands at the back wall, 2.7 m from the eye, where the crates are; in front of the crates (1.9 m away) a 0.4 m keg is 0.09 of the width, and two of them cannot stand 0.05 of the width apart | Keeps a real keg's 0.4 m across and the stacks in front of the crates; puts the tall stack's middle and top where V1 has them (x -0.71, three kegs of 0.5 m, 1.5 m); stands the radio's stack against its left side (x -1.12), which is 0.03 of the width further left than drawn. The kegs are wider in the look than in the picture (0.09 against 0.058 of the width). |
| The dartboard | MEASURED: middle at 0.432 of the width (9.6 degrees left) and 0.227 of the height (15.4 degrees up), 0.073 of the width across | On the back wall that is 1.94 m up, where a real board hangs at 1.73 m | The picture's 1.94 m; a real board's 0.45 m across (0.068 of the width in the look). |
| The wall phone | MEASURED: 0.716 to 0.762 of the width (middle 30.8 degrees right), 0.235 to 0.335 of the height (middle 11.3 degrees up), its cord down to 0.455 | On the back wall that is 0.31 m wide and 0.37 m high, far larger than a real wall phone | The picture's size and place (0.27 by 0.36 m at x 1.59, 1.73 m up). |
| The door and the neon | MEASURED: the opening from 0.547 to 0.680 of the width (6.7 to 24.1 degrees right), its top at 0.147 of the height (20.8 degrees up, 2.2 m); the frame's top edge at 0.10; the neon from 0.61 to behind the right of the frame at 0.68, between 0.218 and 0.268 of the height (14.3 degrees up) | A real door is 2.05 m; and the neon runs on behind the frame, so what is behind the beads is wider than the door | A door 2.2 m high at x 0.75; the alcove 0.45 m wider than the door to the right and 2.35 m high, the neon on its back at 2.1 m, 0.62 m long (how far it runs behind the frame is not seen; the length is the room builder's). |
| The men | MEASURED: Sal's head is 0.075 of the width across, its middle at 0.34 of the height | The men's stand-ins on main (seat places from picture T, head sizes from picture L) draw Sal's head 0.065 of the width across with its middle at 0.40 of the height, and Vince's and Donnie's heads nearer the picture's edges than V1 has them | Nothing: the men are not the room's. Said here because the room's pairs are read against them. |

## Not yet settled (UNKNOWN)

- `views.V2` and `views.V3` (layout.ts) against the pictures' own framing: the pictures look further down and V3 less
  far left than the views do (numbers above). Not changed: the engine's `room.v2` and `room.v3` are the engine
  owner's, and no look was left in the round to check a change.
- The fan's blades against V1; the crates behind the kegs (the top one's upper edge is at 0.22 of the height in V1 and
  at about 0.265 in the look); the calendar; the plaster patches of the back and right walls against V1's patches.
- The phone was not measured again after it was given the picture's size.

## The field of view the pictures are set against (UNKNOWN which is meant)

Asked by the lead, Dec 2, 2026, 2:27 AM MT; worked out by arithmetic at 2:28 to 2:31 AM MT, with no look. Two readings
of `formats.seatFovDegrees` (70):

- A, what the code does (`views` in layout.ts, src/capture/api.ts): 70 degrees is three.js's upright angle, which at
  16:9 is 102.4 degrees wide. Every number above was taken under A.
- B, what kit/04-LOOK.md, section 4, says ("the view is `formats.seatFovDegrees` wide"): 70 degrees wide, 43.0 high.

Neither the kit nor the config gives the room's box or the size of the door, kegs, dartboard, neon or phone
(MEASURED by search at 2:30 AM MT): they are the room's own numbers in layout.ts. The back wall's distance (2.7 m from
the eye) was itself worked out from the door's share of V1 under A, so the back-wall rows below lean on A; the table
(config) and Sal's head (the stand-in of main) do not.

| The thing, at its place before the moves of 2:13 AM MT | V1 (READ ROUGHLY off the 0.02 grid) | Under A, pitch -5.5 | Under B, pitch -5.5 / pitch -10.5 (the table's far edge kept at 0.645 of the height) |
| --- | --- | --- | --- |
| The table, 1.2 m, its widest line, of the width | 0.85 to 0.87 | 0.513 (0.66 at the frame's bottom edge, MEASURED in the look of 2:12) | 0.912 / 0.884 |
| Sal's head, 0.284 m across, of the width | 0.075 | 0.066 | 0.117 / 0.119 |
| Sal's head, its middle, of the height | 0.34 | 0.395 | 0.314 / 0.198 |
| The door's opening, 0.9 m at x 0.85, of the width | 0.547 to 0.680 | 0.560 to 0.694 | 0.606 to 0.845 / 0.608 to 0.850 |
| The door's top, 2.05 m, of the height | 0.147 | 0.197 | -0.038 / -0.175 (above the frame) |
| The dartboard, 0.45 m, of the width | 0.073 | 0.069 | 0.123 / 0.127 |
| The dartboard's middle, 1.75 m up, of the height | 0.227 | 0.281 | 0.110 / -0.016 |
| The tall keg stack's middle, x -0.82, of the width | 0.349 | 0.322 | 0.183 / 0.172 |
| The phone's middle, x 1.58, of the width | 0.739 | 0.741 | 0.929 / 0.939 |
| The room's back corners, of the width | the left corner about 0.32 (READ ROUGHLY at 1:00 AM MT as 24 degrees left under A); no right corner, the back wall runs to the right edge | 0.201 and 0.799 | -0.031 and 1.031 / -0.038 and 1.038 |

The width of view each thing alone asks for, at these sizes and distances: the table 72 to 73 degrees, Sal's head 94,
the dartboard 98, the door 103. Under B the same sizes fit V1 only with the door 4.83 m from the eye, the dartboard
4.40 m and Sal's head 2.70 m (they are 2.7, 2.685 and 1.755 m). What V1 asks for under B with the back wall left
2.7 m away (pitch -5.5 / -10.5): a door 0.51 m wide at x 0.43 with its head 1.68 / 1.44 m up; a dartboard 0.27 m
across, 1.51 / 1.28 m up; the neon's middle 1.56 / 1.26 m up; a phone 0.18 by 0.21 m; a tall keg stack 0.15 m across at
x -0.40; the shelf's right end on the back wall at x -1.24. No conclusion is drawn here. Whichever reading is chosen,
the places are numbers in layout.ts and nowhere else: the Blender script reads them from room.layout.json, which is
written from layout.ts. MEASURED Dec 2, 2026, 2:31 AM MT, on copies under out/work/: with the door's x, the neon,
the keg stacks, the radio, the dartboard, the phone, the calendar, the shelf, the right-wall kegs and crates, the back
crates and the fan each moved 0.2 m in the JSON, the built file had each of them moved by the same 0.2 m, within 2 mm (the doorway's gap in the back wall from x 0.30
to 1.20 became 0.50 to 1.40), and the floor, the lamp and the outer walls stayed. A moved thing's dents move a little
with it (that 2 mm), since the hand-made unevenness is a noise of the place. Moving a number means writing
room.layout.json again and running the script again (the rough set took 1.3 s): the two files are built again by the
script, nothing is shaped again by hand.
