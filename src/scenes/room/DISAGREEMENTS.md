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
| The shelf of six bottles | READ ROUGHLY: 40 to 51 degrees left, 15 degrees up, the six bottles inside the picture between 0.01 and 0.115 of the width (0.5 m of wall), the board cut by the left edge; on the left wall z -1.5 to -0.7, 1.7 m up. Six bottles left to right: tall clear glass with rooster label, tall clear glass with crown/crest label, emerald-green glass with anchor label, amber-brown glass with shield/crest label, golden-amber glass with 5-point star label, cobalt-blue glass with cowboy-boot label. | MEASURED, V3: the board from 0.30 to 0.62 of V3's width at 0.205 to 0.23 of its height, the six bottles across 0.30 to 0.60; on the left wall that is 1.9 m of board from z -1.0 to z +0.9, beside and behind the player's left shoulder, 1.7 m up. V3's six bottles differ in both order and labels (left to right: tall clear/anchor, amber/boot, square green/star, round cobalt-blue/rooster, tall clear/crest, short clear/emblem). | V1's place, a 0.9 m board, and V1's six-bottle order and labels (B25; M163 Point 7). Logged for Review stop 1: V1 and V3 disagree on shelf width, wall position, bottle order, and bottle labels; V1 is followed until Review stop 1 rules otherwise. |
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
- The crates behind the kegs (the top one's upper edge is at 0.22 of the height in V1 and
  at about 0.265 in the look); the calendar; the plaster patches of the back and right walls against V1's patches.
- M163 point 7 (for when the lightmap bake next opens): the old soft baked shadow of the former fan rod/cup in the back-left corner (`[-0.8, 2.1, -1.45]`) remains in `public/models/room/room.film.light.png` because M167 moved the fan to C2 `[-0.797, 1.916, -0.9]` and took rod+cup out of `LIGHT_MAPPED` without rebuilding the baked GLB or light picture.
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

## The three views fitted to the pictures (second owner, Dec 2, 2026, 3:10 to 3:20 AM MT)

Asked by the lead after decision B29 (70 is the UPRIGHT angle; reading A above is the one that stands) and the
settled point S1 (T wins for where things are). The fit lives in `fit.ts`; `views` in layout.ts takes its yaw and
pitch from `FITTED` there; `tests/room.views.test.ts` runs the fit again and holds every landmark to its number.

The rule (STATED): the eye stays at the contract's [0, 1.2, 0.9] and the angle at 70 upright (`eyesFovDegrees`), since
neither is the room's to change. Only where the camera looks is fitted: yaw and pitch, no roll, V1's yaw held at 0.
Each landmark is a thing whose place T gives (the table's layout on main, the men's eyes at seat height over their
seats), and its pixel was MEASURED on a copy of the picture (2720 by 1530, a 100 px grid drawn over the copy, read to
about 15 px). The cost is a soft sum of absolute pixel errors (scale 60 px), so that the few marks the picture draws
from another place cannot drag the view; the minimum was found on a 0.05 degree grid.

MEASURED, the fitted directions: V1 yaw 0, pitch -10.1 (was -5.5); V2 yaw 60.0, pitch -19.5 (was 63, -12); V3 yaw
-68.9, pitch -27.6 (was -63, -12).

### V1: yaw 0, pitch -10.1

| Landmark | Place by T (m) | Measured on the copy (px) | Lands at (px) | Off (px) | The test's bound (px) |
| --- | --- | --- | --- | --- | --- |
| cards.You middle | 0.00, 0.74, 0.42 | 1362, 1444 | 1360, 1490 | 46 | 60 |
| cards.You leftmost | -0.15, 0.74, 0.42 | 970, 1454 | 1069, 1490 | 105 | 120 |
| cards.You rightmost | 0.15, 0.74, 0.42 | 1754, 1456 | 1651, 1490 | 108 | 120 |
| glass.You | 0.24, 0.74, 0.33 | 1970, 1476 | 1764, 1363 | 235 | 240 |
| whiskey_bottle | 0.33, 0.74, 0.20 | 1756, 1080 | 1825, 1233 | 167 | 180 |
| ashtray | -0.15, 0.74, 0.19 | 590, 1264 | 1150, 1223 | 562 | 570 |
| keys | -0.39, 0.74, 0.20 | 700, 1344 | 807, 1234 | 153 | 160 |
| lighter | 0.43, 0.74, 0.28 | 2186, 1250 | 2034, 1306 | 162 | 170 |
| pot | 0.00, 0.74, 0.00 | 1380, 1196 | 1360, 1098 | 100 | 110 |
| far rail | 0.00, 0.75, -0.60 | 1380, 1000 | 1360, 890 | 112 | 120 |
| Sal's eyes | 0.00, 1.12, -0.86 | 1360, 524 | 1360, 620 | 96 | 110 |
| Vince's eyes | -0.86, 1.20, 0.00 | 490, 540 | 301, 570 | 192 | 200 |
| Donnie's eyes | 0.86, 1.18, 0.00 | 2320, 584 | 2412, 599 | 93 | 100 |

### V2: yaw 60, pitch -19.5

| Landmark | Place by T (m) | Measured on the copy (px) | Lands at (px) | Off (px) | The test's bound (px) |
| --- | --- | --- | --- | --- | --- |
| Donnie's eyes | 0.86, 1.18, 0.00 | 910, 224 | 1021, 402 | 210 | 220 |
| glass.Donnie | 0.40, 0.74, -0.14 | 480, 770 | 567, 928 | 180 | 190 |
| money.Donnie | 0.38, 0.74, 0.02 | 670, 840 | 645, 987 | 149 | 160 |
| lighter | 0.43, 0.74, 0.28 | 616, 1200 | 914, 1047 | 334 | 340 |
| whiskey_bottle | 0.33, 0.74, 0.20 | 190, 1120 | 716, 1087 | 527 | 540 |
| glass.You | 0.24, 0.74, 0.33 | 160, 1400 | 694, 1242 | 557 | 570 |
| side table, the corner toward the table | 0.47, 0.74, 0.58 | 1436, 950 | 1292, 1154 | 249 | 260 |
| cigar_box | 0.72, 0.74, 0.70 | 2240, 940 | 1599, 1017 | 645 | 660 |
| cigar_cutter | 0.56, 0.74, 0.87 | 2050, 1224 | 1796, 1232 | 254 | 260 |
| matchbook | 0.67, 0.74, 0.94 | 2326, 1200 | 1961, 1166 | 366 | 380 |
| peanut_bowl | 0.82, 0.76, 0.90 | 2580, 1120 | 1902, 1004 | 688 | 700 |

### V3: yaw -68.9, pitch -27.6

| Landmark | Place by T (m) | Measured on the copy (px) | Lands at (px) | Off (px) | The test's bound (px) |
| --- | --- | --- | --- | --- | --- |
| Vince's eyes | -0.86, 1.20, 0.00 | 2130, 236 | 1941, 194 | 194 | 200 |
| glass.Vince | -0.39, 0.74, -0.11 | 2180, 840 | 2383, 854 | 203 | 210 |
| money.Vince | -0.36, 0.74, 0.04 | 1980, 1030 | 2292, 918 | 331 | 340 |
| keys | -0.39, 0.74, 0.20 | 2140, 1270 | 2098, 941 | 332 | 340 |
| ashtray | -0.15, 0.74, 0.19 | 2600, 1320 | 2542, 1199 | 135 | 140 |
| beer_case | -0.79, 0.55, 0.79 | 480, 510 | 1164, 1003 | 843 | 850 |
| bottle_opener | -0.56, 0.45, 0.92 | 850, 620 | 1066, 1343 | 755 | 760 |
| caps | -0.55, 0.45, 0.73 | 630, 686 | 1312, 1275 | 901 | 910 |

### What is left over, and the other readings (MEASURED unless marked)

- No one direction holds a picture. With T's places, the contract's eye and 70 upright, the marks of each picture ask
  for different pitches: in V1 Sal's eyes alone ask for -15.0 (then the player's cards land 82 px off and the table's
  far rail 205 px off), a plain least squares over all marks gives -9.6 (rms 205 px), the soft fit -10.1. The lead read
  V1 as about 17 degrees down (Sal's eyes a third of the way from the top, the five cards at the bottom edge): under
  -17 Sal's eyes land 41 px above where the picture has them, the player's cards 130 px above, the pot 238 px and the
  far rail 243 px above. UNKNOWN which reading
  the lead wants; -10.1 is in the file because of the room evidence in the next point. One number in `fit.ts` changes
  it.
- The room itself asks for about -10 in V1: back-projected under pitch -10.1 with the back wall 2.9 m ahead, V1's door
  opening comes out 0.90 m wide and 2.04 m high, the dartboard's middle 1.75 m up and the left wall's floor line 0.035 m
  from the floor, real sizes all at once. Under -15 the same door is 1.74 m high at the distance where it is 0.9 m wide.
- V2 with Donnie's eyes alone: yaw 63.9, pitch -27.5 (his glass then 33 px off, his money 108 px, the side table's
  things 200 to 800 px off). V3 with Vince's eyes alone: yaw -76.1, pitch -25.8.
- In V2 the side table's things (cigar box 645 px, bowl 688 px) and the near table marks (bottle 527 px, the player's
  glass 557 px) do not land: the picture draws them from an eye further back and higher than the contract's. In V3 the
  beer case, the opener and the caps are 755 to 901 px off for the same reason. The table's and the things' owners
  should know; the room moved nothing of theirs.
- V1's ashtray is 562 px from where T puts it: T and V1 disagree on the ashtray itself (S1 says T wins on where).

### The room under the fitted V1 (decision B25: V1 is master of where a thing stands)

Every place below was MEASURED by sending the picture's pixel back through the fitted V1 onto the wall or floor it
stands on. The old places of the first owner were read under pitch -5.5 and are superseded; the tables above this
section are kept as the record of that reading.

| The thing | MEASURED under the fitted V1 | What cannot all be true | What the room does |
| --- | --- | --- | --- |
| The back wall | The door is 0.90 m wide and 2.04 m high when the wall is 2.9 m from the eye | none found | zBack -2.0 (was -1.8) |
| The left wall | The left and back walls meet at pixel 875 of 2720 (0.322 of the width), which is x -1.26 on the back wall | The first owner's shell had it at x -2.0, where V1's corner would be at 0.20 of the width | xLeft -1.3 (was -2.0). The table's stand-in `ROOM` in src/scenes/table/layout.ts still says x0 -2: the table's owner should take the room's shell |
| The right wall | V1 shows no right corner: the back wall runs to the picture's right edge, which is x 3.6 on that wall | V2 shows a right wall near the table, with kegs and crates against it and a corner | xRight 2.0 kept (V2 places what V1 does not show); in a look of V1 the right corner shows at about 0.80 of the width where the picture has plain wall |
| The fan | The hub is 23.8 degrees left and 18.8 up; the blades span 570 px | A 1.2 m fan with its hub there cuts into both walls of the corner | Hub at [-0.8, 2.1, -1.45], 1.0 m across |
| The keg stacks | The radio's stack top at 0.86 m, the tall stack's top at 1.35 m with 0.45 m kegs | The kegs are real sizes only if they stand at the back wall; drawn in front of the crates they come out 0.36 m across | 0.36 across, 0.45 high, in front of the crates; moved 4 to 6 cm from the measured place so that kegs and crates do not cut into each other |
| The shelf | Its board runs along the left wall 1.47 m up | The board is not level in the picture under any place of the wall | Level, 0.7 m long, at z -0.43; it stands 0.26 m (seen from above) from Vince's seat, 1.47 m up, above his head |
| The lamp | The rim 1.53 m up, the shade 0.42 across; the pull's handle 1.236 m up at x -0.148 | none found | rimY 1.53; the pull agrees with T within 2 cm |
| V3's crates and shelf | The crate marks of V3 land 750 to 900 px from where V1's places put them | V3 draws the corner from another eye than V1 does | V1's places (B25); the shelf's board is just above the top edge of the fitted V3 |

Not read again under the fitted view (UNKNOWN): the plaster marks of `wallRelief.marks`, the right-wall kegs and
crates (V2's, kept where the first owner put them), the calendar's exact size.

### Settled by the lead, Dec 2, 2026, 3:29 AM MT (STATED)

- V1 stays at the fitted pitch, -10.1. The lead's -17 is withdrawn. The engine's owner, from its own numbers, would
  aim `room.v1` from (0, 1.2, 0.9) at (0, 1.016, -0.083), which is 10.6 degrees down: the two agree to half a degree,
  and where they differ the room's fit rules.
- The men's stand-ins standing larger and higher than the picture's men is the known disagreement between T and V1
  (S1; B25 stands until Brandon answers). No seat and no table is moved. What the stand-ins cover in a look of V1,
  seen on the pass-1 sheet: the shelf and its bottles, the calendar (Vince's head and shoulder); the dartboard's lower
  half and the low crate beside Sal (Vince's hand and Sal); the phone's cord and the right wall's keg (Donnie).

### V2's corner, keg and crates; V3's wall (second owner, 3:30 to 3:40 AM MT)

| The thing | MEASURED under the fitted view | What cannot all be true | What the room does |
| --- | --- | --- | --- |
| V2's corner | The corner's foot is at pixel (1500, 920) of V2, which under the fitted V2 is the floor point x 2.15, z 0.04; the wall's foot right of it runs through x 2.32, z 0.12 and x 2.61, z 0.39 | A wall through z 0.04 would cross the table; V1 shows no right corner at all (its back wall runs to x 3.6 at the picture's right edge); V2 shows no door, where the fitted V2 looks at the door's right half | The right wall at x 2.5 (was 2.0), the back wall where V1 has it. In a look of V1 the right corner stands at 0.85 of the width (the picture: none); in a look of V2 at 0.36 (the picture: 0.55), and the doorway shows at V2's left edge (the picture: none) |
| The keg behind Donnie | V1: a sliver from 0.97 of the width, 0.64 to 0.86 of the height: on the line x 2.0 a keg 0.59 m high at z -0.6. V2: one keg, pixels 1280 to 1510 by 570 to 920: near x 2.0, z -0.2, 0.77 m high | The two pictures put it 0.4 m apart and 0.18 m apart in height | V1's: one keg 0.4 across, 0.6 high at x 1.82, z -0.6 (was two kegs of the left stacks' size) |
| The crates behind that keg | V2: pixels 1205 to 1500 across, tops at pixels 355 and 105: on the line x 2.3, z -0.85 to -0.32, tops 1.25 and 1.75 m | V1 shows no crate at its right edge | Three crates 0.42 across and 0.58 high at x 2.26, z -0.45, against the right wall and outside V1's frame |
| V3's wall | The shelf's board is at 0.27 of V3's height, which on the left wall under the fitted V3 is about 0.96 m up; V1 has it 1.47 m up | The same shelf at two heights | V1's (B25): the board is above the top edge of a look of V3, its brackets and the calendar inside |

Found on the way (MEASURED by the room's own test): with the left wall moved, the floor, the ceiling and the outside
wall were still centred on x 0 in layout.ts, so the solids' floor ended 0.35 m short of the right wall in the commit
of 3:26 AM MT (the built shapes were right: the script reads the shell). They are centred on the shell's middle now.

## Every thing the three pictures show (second owner, 3:20 AM MT)

"modelled" means a shape built by `build_room.py` from a measured place; "stand-in" means a plain shape at a rough
place or size; "not yet" means nothing. No thing has its final material (decision B21: none before the Look lock).

| The thing | Seen in | State |
| --- | --- | --- |
| Floor (worn boards) | V1, V2, V3, T | modelled (boards as shapes, no material) |
| Walls, two-tone plaster with peeled patches | V1, V2, V3 | modelled (the dado line and the patches as relief; patches not re-read under the fitted views) |
| Ceiling | V1 (top edge) | modelled (a plane with the walls' belly; no beam or stain) |
| Doorway, frame and head | V1, V2 | modelled |
| Alcove behind the door | V1 | stand-in (a box; what is behind the beads is not in any picture) |
| Bead curtain | V1, V2 | modelled (strands) |
| Pink neon sign | V1 | modelled (a tube bent to a rounded box, on stand-offs; V1 shows the same closed loop with rounded ends and no letters, looked at 4:12 AM MT; V2 shows no sign, only pink light on the wall) |
| Green lamp, shade, bulb, chain and pull | V1, T | modelled |
| Ceiling fan | V1 | modelled (hub and blades; smaller than the picture's, see above) |
| Shelf and brackets | V1, V3 | modelled |
| Six bottles on the shelf | V1, V3 | modelled (six different turned shapes read from V3 by the first owner, `BOTTLES` in `build_room.py`; the layout stands them 0.24 m high times each shape's share, 0.075 m across, z -0.68 to -0.18. READ ROUGHLY by the second owner on V1, on the plane x -1.2: 0.205 to 0.24 m high, 0.05 to 0.09 m across, z -0.50 to -0.15; not changed) |
| Calendar | V1, V3 | modelled (a card above, the month's sheets curling below it; nothing printed) |
| Dartboard | V1 | modelled (the picture shows no dart in it, looked at 3:50 AM MT) |
| Wall phone and cord | V1, V2 | modelled |
| Crates (corner column, back stacks, right wall) | V1, V2, V3 | modelled (slats as shapes) |
| Kegs (two stacks left, one right) | V1, V2, V3 | modelled |
| Radio and aerial | V1, V2 (behind Donnie's shoulder) | modelled (the first owner's `build_radio`, turned toward the table; not compared piece by piece with V1 by the second owner) |
| Windows | none | none to model: kit/02 says no window shows the outside, and no picture shows one |
| Smoke in the lamp's light | V1 | not yet (not a shape; the light's and the quality owner's) |
| Stains and cracks of the plaster, posters or papers on the wall | V1, V2, V3 | not yet |
| Skirting board at the foot of the walls | V1 (lower left), V3 | modelled (`wallRelief.baseboardHigh`, 0.11 m; READ ROUGHLY, not measured on V3) |
| Pink cast of the neon high on the walls | V2 (the corner), V1 (the door frame) | in the light map's neon group, not a shape |
| Table, chairs, side table, seat-height crate, cards, chips, glasses, bottles on the table, the men | all | not the room's; room is left for them (tested: clear of the table by 0.3 m and of each seat by 0.4 m) |

## The light map and pass 3 (second owner, 4:06 AM MT)

Reached: the three groups of `look.lightGroups` (lamp, neon, fill) in one picture a set, not the fallback. How it is
made, what it costs in bytes and seconds: `pipeline/blender/room/README.md`, The light map. MEASURED: rough set
2,056,626 bytes of picture and 7 min 40 s; film set 2,117,567 bytes and 8 min 16 s (4 cores, no graphics card).

MEASURED, lamp-off: a chain pull given through the page's `hands` rows brings `world.room.lamp` to on false, level 0
after 240 ticks, and the still of V1 then shows the walls lit by the neon group and the fill alone (looked at: the
walls near black, the door frame and the beads pink). The men, the table and what lies on it do not darken: they are
other owners' and take no light from the room's map.

MEASURED on the pass-3 stills (film set, film tier, preview size) against copies of the pictures, mean colour of six
patches of my own choosing (not the fixed patches of `quality.measures.patchesPerView`, which are the quality
team's), as red, green, blue of 255; the patch is given as shares of the width and height:

| View | Patch | From, to | The picture | The look |
| --- | --- | --- | --- | --- |
| V1 | back wall above the phone | 0.80, 0.10 to 0.90, 0.20 | 130, 99, 76 | 128, 105, 86 |
| V1 | back wall left of the lamp | 0.33, 0.06 to 0.40, 0.14 | 104, 69, 55 | 109, 99, 85 |
| V2 | right wall, upper | 0.62, 0.10 to 0.80, 0.30 | 186, 138, 107 | 105, 77, 44 |
| V2 | floor by the corner | 0.47, 0.62 to 0.52, 0.72 | 96, 59, 48 | 147, 116, 74 |
| V3 | wall under the shelf | 0.36, 0.30 to 0.52, 0.48 | 113, 80, 59 | 195, 164, 113 |
| V3 | floor | 0.36, 0.62 to 0.50, 0.75 | 105, 68, 48 | 178, 147, 102 |

The three largest differences seen on each pass-3 sheet (the look has no material, by decision B21):

- V1: (1) the walls are one pale ochre from floor to ceiling; the picture's have a pale upper part, a grey-green
  lower part, peeled patches and stains, and are redder (table above). (2) The kegs and crates at the left are pale,
  near-white blocks, the picture's are dark wood and grey steel; the shelf, calendar and dartboard are behind the
  men's stand-ins. (3) The right corner stands at 0.85 of the width, where the picture has none.
- V2: (1) the doorway, beads and neon fill the left edge, where the picture has plain wall and crates. (2) The corner
  behind Donnie stands at 0.36 of the width against the picture's 0.55, and the crate stack reads to the right of
  Donnie's head, the picture's keg and crates left of the corner. (3) The right wall is darker and browner than the
  picture's, which is bright and pink from the neon (table above); the floor is paler than the picture's.
- V3: (1) the wall is bare: the picture has the shelf, six bottles and the calendar in the frame (V1 puts the shelf
  1.47 m up, above this frame; V3 reads 0.96 m). (2) The wall and floor are much paler than the picture's (table
  above): the lamp's group is too strong low on the left wall, or the picture's lamp throws less sideways. (3) The
  crate with the six-pack and the chair are other owners' stand-ins (plain blocks); the look's floor boards read
  as wide pale strips, the picture's as dark worn wood with gaps.

## The neon's reach and the lamp's numbers (second owner, 4:16 AM MT)

- The neon's pink on V2's right wall. MEASURED on stills of V2 (rough set, preview size), patch 0.62, 0.10 to 0.80,
  0.30: with the neon's gain at 3 the look's wall is 107, 77, 44; at 8 it is 114, 77, 46; the picture's is 186, 138,
  107. So the neon as V1 and `kit/02` place it (behind the beads, in the alcove of the doorway) puts about 1.4 of 255
  of red on that wall for each unit of gain, and at 8 the path tracer's grain in the neon's group shows as blotches
  on the wall (seen). With the lamp off the same patch is 38, 24, 13. V2's picture has its pink falling from high in
  the corner, where V1 shows no light: the two pictures disagree about where the pink comes from, and no gain
  closes it. Not done: a second pink light, which no picture shows. The gain went back to 1.5 after pass 4: with the
  lamp a cone the upper walls are darker and the neon group's blotches showed on them at 3 (seen on V2 and V3).
- The look's numbers. `kit/03` and `config/showcase.json` (`look.note`) say the strength of each group lives in
  `config/look.json` (lamp 9.0, neon 1.2, fill 0.5), which is the quality team's. `LIGHT_MAP` in `shapes.ts` holds
  the room owner's own gains (lamp 1.0, neon 1.5, fill 0.6) because the bake's units are Blender's: STATED, from the
  two programs' rules for a plain surface, a gain of 1 on a 100 W bake of grey 0.5 is a three.js lamp of
  100 / (4 pi) x 0.5 = 3.98 candela, so the look's 9.0 would be a gain of 2.26. UNKNOWN whether 9.0 was meant for
  this room's distances; the gains go to `config/look.json` when the quality team takes the light over.

## Pass 4: the lamp as the look's cone (second owner, 4:36 AM MT)

The first bake lit the room with a bare point light where the bulb hangs. `config/look.json` describes the lamp as a
cone (`lightGroups.lamp.angleDegrees` 72, `softness` 0.55); the bake now reads those two and aims the cone straight
down. Both sets were baked again; the shapes files did not change (sha256 equal).

MEASURED, the same six patches, red, green, blue of 255 (film set, film tier, preview size):

| View | Patch | The picture | Pass 3 (point light) | Pass 4 (cone) |
| --- | --- | --- | --- | --- |
| V1 | back wall above the phone | 130, 99, 76 | 128, 105, 86 | 119, 98, 82 |
| V1 | back wall left of the lamp | 104, 69, 55 | 109, 99, 85 | 104, 95, 82 |
| V2 | right wall, upper | 186, 138, 107 | 105, 77, 44 | 69, 47, 26 |
| V2 | floor by the corner | 96, 59, 48 | 147, 116, 74 | 125, 96, 60 |
| V3 | wall under the shelf | 113, 80, 59 | 195, 164, 113 | 121, 88, 51 |
| V3 | floor | 105, 68, 48 | 178, 147, 102 | 175, 144, 100 |

Nearer the picture: V3's wall, V1's two wall patches in red, V2's floor. Further from it: V2's upper right wall,
which the picture shows bright and pink (see The neon's reach). Unchanged: V3's floor, pale where the picture's is
dark wood (no material).

The three largest differences seen on each pass-4 sheet:

- V1: (1) kegs and crates at the left are pale blocks, the picture's dark wood and grey steel; (2) the walls have
  no grey-green lower part, patches or stains, and the upper back wall is greyer than the picture's ochre (table);
  (3) the right corner at 0.85 of the width where the picture has none; shelf, calendar and dartboard behind the
  men's stand-ins.
- V2: (1) the right wall is dark brown, the picture's bright and pink; (2) doorway, beads and neon at the left edge
  where the picture has wall and crates; (3) the corner at 0.36 of the width against 0.55.
- V3: (1) the wall is bare: the picture's shelf, bottles and calendar are in its frame (1.47 m by V1, 0.96 m read
  from V3; V1 followed by B25 and by the lead's word of 4:11 AM MT; for Review stop 1); (2) the floor is pale wide
  strips, the picture's dark worn boards; (3) the lit lower wall ends in a soft arc where the lamp's cone ends, the
  picture's wall is evenly lit under the shelf.

MEASURED, lamp-off again on pass 4: lamp on false, level 0 after a chain pull; the walls near black, pink at the door.

## M167 / M171 / M179 / M183 (Calls 257, 264, 272 & 276): Ceiling fan at C2, form pass, smooth film blur, and neon suppression (`room-005`)

- **Place & clearances (`layout.ts`, `room.ts`)**: `fan.hub` at C2 `[-0.797, 1.916, -0.9]` (not moved or tilted), `fan.across` `0.90 m`; `FAN_RENDER_SHIFT` and `FAN_ROTOR_SCALE` removed. `swing` and `swingZ` are held together to `hypot(swing, swingZ) <= timing.lamp.maxSwing` (0.6 rad). Measured min shade-to-blade-sweep gap across all 2D swings <= 0.6 rad (wobbling blade counted): `0.0617 m` (`>= 0.05 m` gate, at swing `(-0.369, -0.473)` rad). Lowest blade sweep `y = 1.8841 m` clears `seat.vinceStandingM` (`1.80 m`) by `+0.0841 m`; pull chain and tassel hang lower by design (`tasselBottomY = 1.7245 m`). `fan.tick` and `bed.fan_motor` play from `fanAt` (= `fan.hub`).
- **M179 / M183 final form pass (`fan.ts`, `shapes.ts`)**: Measured on clean-commit `074e4b89` V1 sharp still (`?fanAngle=70`, 2720x1530, lit walls): flat rose-bronze drum side rows 30..59 (box `(805,36)-(865,56)` median `[205,166,152]`, Y `176.1` vs V1 `(810,52)-(875,78)` `[186,144,124]`, Y `154.3`); recessed dark vented louver band wall rows 62..80 (box `(800,66)-(850,76)` median `[99,66,55]`, Y `74.6` vs V1 `(810,88)-(875,114)` `[74,50,45]`, Y `56.6`; ring underside rows 83..95 `(805,83)-(865,94)` `[63,41,34]`, Y `46.8`); downward-narrowing rounded-under switch housing rows 95..140 (box `(816,100)-(852,134)` median `[111,78,65]`, Y `86.4` vs V1 `(828,124)-(860,148)` `[128,89,77]`, Y `99.1`); narrow shallow-bowed metal blade irons leaving under the vented band and rising into the blade root (M179 LR arm itself: `42` lit px > 110 at x `865..880`, med `[177,126,99]` — box `(855,118)-(906,148)` had `83` px > 110 total including `41` on the LR blade's lit edge at x `894..906`, rows `124..127` — vs V1 LR arm `(874,124)-(934,136)` `195` lit px > 110, med `[195,126,98]`; LL arm dark in `hubShadow`; M183 pt 2 shallowed the iron bow to `y = -0.0285 m` so it reads as V1's near-level line into the blade's edge while staying distinct in open air; the five iron shader/material changes in `fan.ts` are logged with reasons in `kit/FAULTS.md` `room-005`); gently tapered round-tip satin red-brown wood blades (UR underside `(955,52)-(1015,64)` `[97,63,53]` vs V1 `[95,60,53]`; LR underside+edge `(945,162)-(995,178)` `[96,63,52]`, p95 `[203,146,122]` vs V1 `[91,57,50]`; LL blade face `(650,116)-(730,132)` `[85,54,47]` vs V1 `[77,49,40]`, lit by light with no painted outline); stationary pull-chain stud on the switch housing's left flank (`y = -0.052 m`, strictly below the irons' lowest sweep across a full 360-deg turn, M183 pt 1) + dark oxblood-red tassel kept at `(792,195)-(804,219)` (`13x25` px, centre `27.5` px left of rod matching V1 `27.5` px; median `[110,59,47]` vs V1 `[121,61,52]`). Smooth angular edge feathering (`uFanBlurArc`) removes stepped ghost edges on spinning `film` stills at 45 turns/min (16 spp).
- **Rod, cup, and neon (`fan.ts`, `shapes.ts`)**: `room.fan` (ceiling cup over the hub, rod, and collar) is out of `LIGHT_MAPPED`, built procedurally in code, lit live, and dark at `?lamp=0` (0 pink neon pixels on fan, median `[1,0,0]`). All fan materials drop `world.light.neon` (`THREE.PointLight` in `src/world/lights.ts`) while keeping it on for beads and men.
- **Deferred**: old soft baked shadow of the former corner rod/cup remains in `public/models/room/room.film.light.png` until the next bake (M163 pt 7); fan's own typed light in `fan.ts` and `?lamp=0` cut-out vs dim wall are deferred to the light pass (Call 261).
