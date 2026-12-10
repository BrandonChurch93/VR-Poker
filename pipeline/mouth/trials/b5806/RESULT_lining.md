# RESULT_lining.md: the read by files of the lining against the showing skin (B5806 (4)). Written 4:35 AM MT, Dec 10

File read: VT102f 20dd89b6 (carried, not placed, not named, offered to no one). One run of lin102.py (lin102.out), then a table of its saved
file (tab_lin.py, tab_lin.out; no new measure) and a diagram (pic_lin.py). No build, no draw, no fit, no file changed. No eye in the measure.

## Checks (BARS_lining.md), MEASURED
- (N0) triangle 43156 at the laugh with 861 points gives 157 outside, the farthest 1.31 mm: **MET** (157, 1.31 mm).
- (N1) the side's check, 99.9 in 100 or more at each pose: **MET** (100.000 at the laugh's peak, 100.000 at the widest speech; 27,391 skin
  triangles each).
- (LN1) on the FILE, "that triangle is inside the showing skin at the laugh" (0 of 861 points): **NOT MET** (157 of 861, 1.31 mm). Not mended
  now (B5806 (2)).

## Counts (answers; no bar on them), MEASURED
554 lining triangles, 45 points each, 24,930 points a pose. "Outside" = on the front side of the nearest showing-skin triangle, by more than
0.05 mm, within 10 mm of it.

| | the laugh's peak | the widest speech |
|---|---|---|
| points within 10 mm of the showing skin | 10,285 | 11,593 |
| points outside | 938 | 86 |
| lining triangles with a point outside | **84** | **23** |
| of them, the farthest point 2.00 mm or under | 20 | 16 |
| over 2.00 to 5.00 mm | 36 | 1 |
| over 5.00 mm | 28 (the farthest 9.83 mm, triangle 42753, 1 point) | 6 (the farthest 7.72 mm, triangle 43132, 4 points) |
| with every outside point more than 5 mm from the skin behind the lips | 50 | 12 |
| with an outside point within 1 mm of the skin behind the lips | 25 | 11 |
| with a side of 30 mm or more | 45 | 14 |
| triangle 43156, of its 45 points | 8 outside, 1.16 mm the farthest | 0 outside |

- At the laugh the ids 43121 to 43156 read outside WITHOUT A GAP: 36 triangles in a row, 8 to 35 points of 45 each, the farthest 1.08 to
  3.47 mm. Triangle 43156 is the last of that run and has the fewest points (8). The other 48 are ids 42617 to 43120 (44 of them) and 43160 to
  43164 (4); the full list is tab_lin.out.
- At the widest speech 43156 has no point outside; 20 of the 23 are ids 43121 to 43154, the other 3 are 43059 to 43061.

## What the read says, and what it does not
- **Triangle 43156 is not alone by this measure**: MEASURED, 84 lining triangles at the laugh, 23 at the widest speech.
- **The measure does not tell a lining triangle that comes out through the skin from one that does not**: by the lays already made on this
  same file at the laugh, THROUGH reads 0 px from the eye of my draws (0, 1.25, 0.898), 0 px from the code's seat eye (0, 1.20, 0.90), and
  from 0.20 m to the left 31 px, 138 cells, ALL on triangle 43156 (RESULT_tri.md (L0), RESULT_seat.md). So 83 of the 84 triangles read
  "outside" here and are through the showing skin from none of those three eyes. Why they read outside is STATED, not measured: the nearest
  showing skin to them may be a lip's edge beside the open mouth or a skin that faces away; the print does not name the skin triangle.
- SET RIGHT at 4:36 AM MT (my slip: I first wrote here "UNKNOWN; no lay from such an eye was made", which was wrong; I had not read my own
  record): lays from other eyes WERE made on this file, b5778/RESULT_eyes.md, MEASURED by the lay: THROUGH **0 px** on VT102f at the laugh
  from R20 (0.20 m right), U15 (0.15 m above) and IN30 (0.30 m in), and at the widest speech from R20, L20, U15, D15 and IN30; 31 px from
  L20 at the laugh (the same 31 on its base VT101f). So at the laugh from five eyes (E0, the seat eye, R20, U15, IN30) none of the 84 is
  through the skin, and from L20 only 43156. **UNKNOWN** stays: the laugh from 0.15 m below (D15: that read was cut by the box and is no
  read), and any eye behind or beyond those leanings.
- **No form is given by this read.** I name none and build none. A bar on all lining triangles is not written; by this read a count by files
  alone would be red on triangles that no lay sees through the skin, so it is not the measure for such a bar. That is the lead's to word.

## Forecast against the read (WORDS_lining.md)
- "43156 is not alone at the laugh": HELD (84). "Its twin on the other side reads outside too": **UNKNOWN**; the print does not name a twin
  and I did not look for one.
- "Under ten triangles outside away from the lips' rim": **MISSED** (50 with every outside point more than 5 mm from the skin behind the
  lips).
- "Some triangles at the rim read outside without poking through": HELD as far as three eyes go (25 with an outside point within 1 mm of the
  skin behind the lips; THROUGH from those eyes only on 43156).
- "Fewer at the widest speech": HELD (23 against 84).

## The diagram (stills/mouth1/b5806_lin.png)
1178 x 2380 px, drawn at 8 px a mm, not scaled, no filter; a diagram, not a still. Upper pane the laugh, lower the widest speech; seen along
the room's x. pic_lin.py's first line says "from in front of Vince's face"; that the room's x is Vince's front was NOT checked: taken as a
view along x and no more. Seen by me (shown to me at about 0.64 of its size): in the upper pane red points in a column down the left edge's
lower half and in curved rows across the lower middle, a small red group at the upper left and a few at the upper right, and a few yellow
points right of the middle; in the lower pane a short red run and a few red points at the lower left, no yellow. Counts by the tool: red 938
(yellow 8 of them) and 86 (yellow 0).

## Slips of mine
- lin102.py's line "outside by more than 0.50 mm 82; by more than 1.00 mm 82" counts triangles by their farthest point; it is right (tab_lin.out:
  two triangles under 0.50 mm, none between 0.50 and 1.00) but reads oddly; nothing changed.
- 43156 with 45 points reads 8 outside and 1.16 mm; with 861 points 157 and 1.31 mm. The coarse grid under-reads the farthest point; the 84
  triangles' "farthest" are by the coarse grid.
