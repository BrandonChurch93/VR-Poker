# B5567 (2) and (3): the reads owed on the film trial VT96f, and the 4 darker px on the rough trial VT95r

Nothing here is carried, placed or named. No fit, no file changed, no mend. Made file VT96f: sha256 fa3640d35ffad6bad69c1ea1cb46a6c132ae84a49a195e52fffa5bc3693fc727
(scratch, /dev/shm). Its base: the carried film file 30fd4eeb. The placed film file: e46e8164. Root read 748 MB before every read (the stop is 350).

## (2) the four reads, each alone, in the order given

| read | MEASURED | file |
|---|---|---|
| tsc, VT96f in the film head's place (scratch clone d3a519d4) | `tsc --noEmit` exit 0, 4 s, 0 lines | tsc96.out |
| W1's six lines on film, at 70 degrees, against the placed file drawn fresh (2 draws, 76 s and 80 s; each px for px the same as its older still) | 6 of 6 MET on VT96f and on the base; VT96f's stills are the base's px for px. Laugh: under 35 0.3741 (placed 0.8182), under 70 0.6556 (0.8934), middle luma 50.5083 (24.1286). Widest speech: 0.4368 (0.6574), 0.7100 (0.7779), 38.5262 (28.6168) | w96.out |
| every other face that lays viseme_aa | Of Vince's 174 performance files 117 lay it (57 do not); viseme_aa at the widest frame 0.333 to 1.000, jawOpen there at most 0.106. By SUM for all 117 (control = count.py's 62 px and 7 px): px that can differ from the base: close 0 on 101 faces, at most 22 on the other 16; from the seat 0 on 102 faces, at most 3; outside the mouth's box 0 faces close, 0 from the seat. LIT, the face with the most px (D1.10 frame 25), 4 film draws: close 22 px differ (21 over 2 of 255), x 818..823, y 372..380, all inside the box, greatest 36 levels, VT96f darker on 8 px (at most 6.8 in luma), lighter on 13 (at most 35.6); from the seat 1 px (x 669, y 363, 4 levels), inside the box. The other 116 faces were not drawn lit: UNKNOWN lit, MEASURED by sum | faces_aa.out, faces_sum.out, stillf96.out |
| the fields under roomMade (roomworse.py as it stood, the base's fit report against VT96f's) | 27 faces; 0 fields worse; 0 fields differ | room96.out |

No row red, no px outside the box.

Beside the third read, a SUM with no bar (faces_through.py; its control gives bar4s.py's own 7 px, 1.69 px in area, 1 half or more, 2 px at the seat on the base
and 0 and 0 on VT96f at the widest speech): at the widest frames of those 117 faces the lining lies nearest BEFORE the cheek's showing skin, on row 24259's
triangles alone,
- on the base: close on 16 faces (at most 15 px, 3.06 px in area, 1.72 mm, a half px or more on 1 face); from the seat on 15 faces (at most 3 px, 0.09 px in area);
- on VT96f: close on 14 faces (at most 12 px, 1.12 px in area, 1.11 mm, a half px or more on 0 faces); from the seat on 6 faces (at most 2 px, 0.05 px in area).
VT96f has more px than the base on 0 faces close and on 1 face from the seat (D2.105 frame 50: 2 px against 1, 0.03 px in area both); more area on 0 faces.
Bar 4's line (B5522) names the widest speech and the laugh's peak; there VT96f reads 0. At these 14 faces the lining is not behind the skin on VT96f: that is
NOT 0, and it is written here as measured, not as a bar.

Seen on the lit close pair at D1.10 frame 25 (stills/mouth1/b5567_faces_d110.png): on the base a short dark slanting mark of about 5 px on the cheek beside
the mouth's corner (x 819..821, y 375..378); on VT96f that mark is not there and a fainter mark of about 3 px stands just above it (x 820, y 372..374, 4 to 6
levels darker than the base).

## (3) the 4 darker px below the lump on VT95r's close laugh still: ONE read by parts (parts95.py), no mend

The rough file has four meshes and three materials: head (1 primitive, clay_head: the skin and every part of the mouth), toothpick (clay_toothpick), two
eyeballs (clay_eye). At x 754, y 380..382 and x 753, y 384 all 64 cells of each px have the HEAD's draw nearest, part "skin that shows" (triangles 3331, 3544,
4079, 4088, 4130), in VT95r and in the carried file alike: 0 cells differ in part or triangle, 0.000 mm in depth. The toothpick's mesh lies at x 663..811,
y 429..519 and is nearest on 0 cells of the laid box. The lit stills read there 9.2 to 19.4 darker in luma on VT95r. The px whose nearest triangle or depth
does differ between the two files are 10 others, x 756..757, y 374..379.
So the 4 px belong to the head's draw, to its showing skin, whose own triangles did not move. WHY skin that did not move draws darker is UNKNOWN (a shadow
from the moved lining triangle 10301, which lies 2.80 to 5.01 mm behind that skin, is a guess, not measured).
