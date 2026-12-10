# Where the standing occlusion pictures are dark, by the hand's own bones (for (NE3))

hands_unit_twentyfive, 04:06 MT. A read by the standing files alone (the four glbs of what stands at ad2d9f1e), no
draw, no build, no picture made. The tool is `shade_where_read.py` beside this page: each point of the clay reads the
occlusion picture at its own UV; a point is named by the bone that holds it most, palm side or back by its normal
(the palm faces -y in the wrist's frame), and the wrist's bone, which holds the palm, the back and the arm's stub, is
cut in bands along the fingers' line (z, minus toward the fingers; 0 is the wrist's joint). "Dark" is a reading under
230 of 255. Every number is MEASURED by that tool.

## Film (`clay_shade`, 1024 by 1024, 255 on 0.687 and 0.707 of its texels)

Left hand, 70,694 points, 25,132 dark; right hand, 70,858 points, 26,190 dark. The share of the points that are dark,
left; right:

| place | palm side | back | the sides |
| --- | --- | --- | --- |
| the arm's stub, z over 30 mm | 0.993; 0.995 | 0.993; 0.997 | 0.831; 0.868 |
| the arm's side of the wrist's joint, z 30 to 0 mm | 1.000; 1.000 | 1.000; 1.000 | 1.000; 1.000 |
| the heel next to the cuff, z 0 to -25 mm | 0.432; 0.403 | 0.218; 0.372 | 0.229; 0.245 |
| z -25 to -50 mm | 0.128; 0.116 | 0.108; 0.170 | 0.000; 0.010 |
| z -50 to -75 mm | 0.173; 0.206 | 0.113; 0.130 | 0.164; 0.162 |
| the knuckles' row and the webs, z under -75 mm | 0.359; 0.352 | 0.398; 0.406 | 0.522; 0.533 |

- On the arm's side of the wrist's joint (z over 0) lie 13,777 of the left hand's 25,132 dark points (0.55) and
  13,802 of the right's 26,190 (0.53): the middle reading there is 72 to 129. How much of that the cuff covers on the
  page is not read here (the cuff's edge is not in this tool).
- Between -25 and -75 mm, the middle of the palm and of the back, the middle reading of all points is 255 and under
  0.05 of them read under 180: the picture is blank there but for a faint fall (their middle 202 to 217).
- The fingers, left hand: the middle and ring fingers' first two bones 0.29 to 0.37 dark, half of it on the sides
  (between the fingers; middle finger's first bone 614 dark: 149 palm side, 161 back, 304 the sides); the index's and
  little finger's first two bones 0.12 to 0.15; the end bones 0.12 to 0.17, on the back (the index's 204 of 427, the
  middle's 215 of 423, the ring's 146 of 359, the little's 87 of 194: the nails' seats, the least reading 39 to 42).
  The right hand reads alike (0.15 to 0.19 on the end bones, the least 37 to 41; 0.30 to 0.39 on the middle's and
  ring's first two).
- The thumb, left hand: the end bone 181 dark of 3,666 (0.049), all on the back (the nail's seat, the least 39), none
  on the palm side; the middle bone 0.141 (the least 52); the root 0.109, 294 of 337 on the palm side (the web).
  The right: the end bone 151 of 3,723 (0.041), 148 on the back and 3 on the palm side; the middle bone 0.146; the
  root 0.121, all 370 on the palm side.

## Rough (`<side>_skin_shade`, 320 by 192, 255 on 0.848 and 0.842 of its texels)

Left hand 6,716 points, 1,432 dark; right 6,505 points, 1,487 dark. The same places, coarser (left; right): the
arm's side of the wrist's joint 0.24 to 0.44; 0.14 to 0.65 dark (the rough's arm runs to z 520 mm and is blank over
most of it: the middle of all its points is 255 on the left); the knuckles' row 0.47 and 0.47; 0.49 and 0.42 on
palm side and back, 0.74; 0.75 on the sides; the middle's and ring's first two bones 0.21 to 0.29; 0.26 to 0.32; the
end bones 0.04 to 0.05; 0.04 to 0.07 with a least of 175 to 191; 168 to 207 (the nails' seats are not held: a texel
is 0.911 mm); the thumb's end bone 2 points of 411; 9 of 383. The same picture is also read by a second mesh of the
rough file (`<side>_hand_shadow_mesh`); it is not the clay and is left out of these numbers.

## What this does to (NE3) and to the page of the grain that is not even

1. The standing pictures hold a dark in five places and nowhere else: under and next to the cuff, the knuckles' row
   with the webs, between the fingers, the web at the thumb's root, and (film alone) the nails' seats. They hold
   nothing at any joint's crease, nothing on the palm's lines, nothing on the middle of the back or of the palm.
2. Those five places are, on the page, also the dim places and the places by an edge of the skin. So on the standing
   files (NE3) (a tile near a drawn line reads 1.15 to 1.45 of a tile farther off) cannot be told from (NE2) (a
   dimmer tile reads 1.2 to 2.2 of a bright one): a tile near a standing line is a dim tile. In the copies the two
   are apart, because their lines (the joints' creases, the palm's lines) cross bright skin. STATED, mine: (NE3) is
   not a bar the standing files can be read on; it waits on the rows of the joints' and the palm's lines, as the page
   said, and I now say it for the webs and the nails' seats as well. My line in (NE3), "today the nails' seats and
   the webs", was too wide and is narrowed here.
3. A depth of grain "carried by what the hand already holds", if drawn from the standing occlusion picture's own dark
   places, would put the larger grain at the cuff, the webs and between the fingers: places that are dim already,
   which is where the copies' grain is larger too (-0.65 to -0.91 against the light). It would put none of it on the
   bright middle of the back, where the copies still hold 0.012 to 0.014 and what stands holds 0.0000 by the same tiles (a
   CORRECTION: this line first read "ours 0.0070"; 0.0070 was the probe's at depth 0.20, not what stands; see
   COPIES_GRAIN_WHOSE_READ.md). So the map alone does not
   answer the brightest tiles; the floor does, and whether a floor is "even" in the kit's sense is the lead's to say.

## Standing

No build, no draw, no picture, no test run; the tree clean before and after. No recorded number was measured again.
