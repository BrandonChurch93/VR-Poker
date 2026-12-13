# B7438: the paper, by file, zero starts, no line changed

Written at 10:18 PM MT. Root's free 1940 MB. Words and forecast before any file was opened: 7565c932b. The prints of
the hand reads as they came (out/search0.txt to search5.txt), before this paper: ac8298299.
All files read on the pair 0743e0b4, by `git show` and `git grep`; their blobs are in out/search0.txt.

## Falls and faults first

- No row of the forecast fell. (a1) HELD, (a2) HELD (2,048), (b) HELD in kind (the lamp's cone), (c) HELD with
  one part NOT READ, (d) HELD (NOT READ for the triangles' numbers).
- A fault of mine, said, not mended: my first search (the look's shadow keys over src, config and public) and
  my first read of look.json went to my screen, not to out/. I read the same lines again into out/search0.txt.
- One sum was made with python (the angle below); it opened no file.

## Lines opened, counted

207 lines in full of 6 files: config/look.json 10 to 26, 40 to 64, 90 to 96 (49); src/faces/headcast.ts 1 to
78 (78); src/world/look.ts 150 to 173 (24); src/scenes/vince/built/load.ts 44 to 70 (27); src/scenes/room/room.ts
92 to 99 (8); config/showcase.json 1312 to 1332 (21). By search only: src/scenes/room/layout.ts 82, 276, 278,
279, 287, 289, 293, 296; src/capture/api.ts 179, 180; lights.ts (no new line opened past B7430's 122) 7, 11,
905, 912, 974, 1038 to 1042, 1046, 1049, 1064 to 1066, 1071, 1094, 1312; and search 1's 170 hit lines over src.
My own b7398 print, lines 74 to 109. load.ts is the loader of Vince's body; I read it and changed nothing.
mouth_inside.py, teeth_count.py and pair_teeth.py were not opened.

## (a) The look's file (config/look.json, blob 15a5ac94) beside what the page held on rough

| | the look's file, by line | the page on rough (B7430, MEASURED) |
|---|---|---|
| top light's map | 512 (54) | 512 by 512 |
| its bias | −0.0008 (55) | −0.0008 |
| its normal bias | 0.024 (56) | 0.024 |
| its radius | 2.0 (57) | 2 |
| its near, far | 0.4, 1.65 (58, 59) | 0.4, 1.65 |
| its strength | 0.55 (60) | 0.55 |
| the lamp's map | 2,048 (18) | 1,024 by 1,024 (lights.ts 1053: rough) |
| the lamp's bias, radius, normal bias | −0.0002 (23), 1.5 (24), 0.012 (94) | −0.0002, 1.5, 0.012 |

- READ: the top light's shadow stands once in the file, not by tier. So film has 512, −0.0008 and the rest, the
  same numbers the page held on rough with my mark set. The lamp's map as film has it: 2,048.
- READ, the file's own note at line 61, MEANT by its words: "dedicated 512 shadow map on men.<who>.top for film
  tier only (rough stays unshadowed at +0 draws)". So that rough does not draw this shadow is meant by the look's
  file, by ruling B588 (1) as it names.

## (b) Why half A changes no px, as far as files say

- Which lights can cast, READ (search 1, lights.ts): the lamp (908, 1052); the three top lights (934 off; 1074
  on by 1068, film only); the wide light never (918). No other line in lights.ts sets a light to cast.
- The nine meshes, READ: each man's loader sets every mesh under the man to cast unless its own word says no,
  and to take shadows (Vince's: load.ts 56 and 66). headcast.ts 66 to 72 sets head and eyeballs to cast none
  on rough (unless `headsCast=1`, 56). A mesh that casts goes into every casting light's map, but lights.ts 1003
  to 1034 keeps another man's shapes out of a man's top map. So, STATED by file: a head or eyeball made to cast
  can cast under the lamp and under its own man's top light; in half A the top lights do not cast (1068), so
  under the lamp alone.
- What the lamp's shadow covers at the men's heads: the lamp hangs at rest at (0, 1.61, 0), over the table's
  middle (layout.ts 276 to 287, room.ts 97), points along its chain (lights.ts 1042, 1050), with a cone of 38
  degrees (look.json 13; look.ts 161 to 172; lights.ts 906) and a shadow focus of 0.95 (look.json 15; 912). My
  sum, from my own print's aim at Vince (−0.7625, 1.225, 0.072): he stands 63.3 degrees from straight down at
  the bulb. So, STATED by file and my sum, the lamp at rest: his head is outside the lamp's cone by about 25
  degrees; it is not lit by that light and stands between it and nothing it lights. What a spot's angle and
  focus mean is three's own; three's file was NOT READ. Where the lamp swings at frame 46: NOT READ.
- headcast.ts says the same, MEASURED by its writer (the table's packer) on an older tree, not by me: lines 14
  to 17, heads in or out of the lamp's pass, 343 of 343 frames the same bytes; lines 30 to 31, "the lamp hangs
  over the table's middle and the men sit round it". Lines 19 to 28: on other trees a head's pose brought px
  back at 10 frames (Sal leaning over the table); 12 frames are pinned by tests.
- Whether the mouth's parts take shadows at all: READ, load.ts 66 sets every mesh to take them; the mouth's
  parts are triangles of the head's own mesh (my b7398 print: draw head/0). MEASURED at work: with both on, 34
  of the 34 px moved (b7419). Whether the head's own shader treats a shadow otherwise inside the mouth (the
  block near lights.ts 1486 to 1494): NOT READ.
- Why half B moves none of the 34 px: by the lines above, with the heads not casting nothing of the head stands
  in its top light's map. What the 953 px elsewhere are: NOT READ.

## (c) What the switch of b7419 would add on each tier, as the files have it

- Rough, READ: 3 shadow maps of 512 by 512, one for each man's top light (look.json 54; lights.ts 936, 1074).
  For how many casters: each map holds its own man's casting shapes and the table's "every" things (lights.ts
  996 to 1034; three still walks every caster for every casting light, by the comment at 997); the count of
  those shapes: NOT READ (it stands in the built files, not in a line). The switch itself makes 9 more meshes
  cast (MEASURED, my print), into their man's top map and into the lamp's 1,024 map. headcast.ts 11 to 12,
  STATED by its writer on an older tree with 5 shapes: 1 draw and 12,366 triangles a frame in the lamp's pass.
- How often: no line in src sets the shadow maps' own update (search 1 and 4: only api.ts 179, 180: on, PCF),
  so they are drawn as three draws them by itself, at each draw of the scene: three's own, NOT READ in a file.
  Rough is "4x hardware MSAA ... in one pass" (showcase.json 1320, 1321): one pass a frame by those words.
- Film, READ: the switch adds nothing; film's top lights cast (1068) and headcast.ts 67 leaves film's heads
  casting. Film's samples: 16 (showcase.json 1328); how many times its maps are drawn a frame: NOT READ.
- No cost in ms is given. The headset tier's cost stays UNKNOWN.

## (d) Film's triangles at the 34 px

- The triangles' numbers on film: NOT READ; my pushed lists hold them for rough only.
- What my pushed b7398 print does hold for film at these px (its map by part, rows 534 to 558), counted by
  hand: the nearest facing triangle is of the gums (part 4) on 23 of the 34 px, and of rows of mixed parts on
  11 (rows 551 to 553). They are not the same 23 and 11 as rough's split by triangle 11929.

## Standing

Zero starts. No line changed. Neither half is offered; the switch stays a reading and no mend. No commit under
src. No file of Vince's head changed or opened. The limit of 32 not changed, none proposed. No word from me to
another builder or to a reader. (D6) NOT MET c2, c3, c4; (D7) NOT MET c1 to c4 as worded. The lining's colour
trial on film CLOSED, NOT MET. Part 4's colour closed by paper as not borne out; not MET. FOUND, NOT MENDED:
faces 8765, 8772, 11358, 9457; part 5's point colour on Vince at C6.21 (LEAVE); the test's 2 red rows of 7; the
sheet tool's lot. N2, N3, C6 CLOSED unread, not met. Lower set parked. Sheet 20 to no reader; key unopened.
Nothing called MET on scratch. Nothing named, placed, offered or laid. I wait on the lead's word.
