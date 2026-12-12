# RESULT_PX5_b6832: (2) of B6832, the five px by sum

The clock was read at 11:17 PM MT, after the run. No page run, nothing drawn. This paper names no cause, moves no bar and calls nothing MET.
Every number below is from a print pushed as it came: `out/px5.out`, `out/px5_run.out` (tool `px5_b6832.py`, pushed at 068cfedf3 before
its run) and `out/tally.out`, `out/tally_run.out` (tool `tally_b6832.py`, pushed at b08550bb9 before its run). No count here is by hand.

## The run

- MEASURED: one start, exit 0, 0.41 s, limit 60 s. The tally: one start, exit 0.
- Mended before the push and before any run: one line of the tool (a count moved into a helper `defs`). No run of the unmended line.

## Forecast (WAYS_b6832.md, pushed at 068cfedf3 before the start) beside what came

| forecast | came | |
|---|---|---|
| 6 s (band 3 to 15 s) | 0.41 s | FELL (under the band) |
| at the px's centre the nearest skin face of any facing faces the eye, 5 of 5 | 5 of 5 | HELD |
| the centre lies inside a facing skin face, 5 of 5 | 5 of 5 | HELD |
| the 20 sample places: inside a facing skin face at 18 or more | 20 of 20 | HELD |
| the named triangle holds the centre at 0 of 4 | 0 of 4 | HELD |
| the named triangle holds a sample place in 2 or more of the 4 px | 1 of 4 px (8765 at place b of (497, 527)); 1 of 16 places | FELL |
| one material for the head's list, doubleSided and alphaMode not set | material 0 'clay_head', both not set, alphaCutoff not set, extensions none | HELD |
| '#define USE_ALPHAHASH': 0 lines | 0 | HELD |

## What was MEASURED, by sum (the lay; frame 46 by the probe's matrix and weights, frame 20 by the page's own of B6803 (2))

For the five px, at the centre and at sample places a, b, c, d (25 places; the places are MADE, not read from the page):

- The nearest skin face of any facing faces the eye at 25 of 25 places.
- The place lies inside a facing skin face at 25 of 25; only a plane covers it at 0.
- Px from that skin face's outline: least 0.012 at (504, 545) b, greatest 0.763. Under 0.05 px at 4 places: (504, 545) b 0.012;
  (472, 535) centre 0.028, a 0.013, d 0.026. Those skin faces are 1.656 to 2.930 px at their thinnest; 8 different faces.
- A facing face of the px's own part holds the place at 22 of 25, and is behind the skin at 22 of 22; the least is 15.28 mm behind, at
  (472, 535) c. No facing face of the part holds the place at 3: (502, 562) centre, c and d.

| px | cell, frame | part | part against skin at centre, a, b, c, d (mm, minus is behind) | px from the skin face's outline |
|---|---|---|---|---|
| (504, 545) | c2, 46 | lining | -29.55, -29.45, -65.11, -50.61, -29.65 | 0.401, 0.331, 0.012, 0.359, 0.470 |
| (497, 527) | c3, 46 | lining | -72.43, -70.64, -19.53, -69.82, -74.17 | 0.070, 0.236, 0.320, 0.179, 0.114 |
| (502, 562) | c3, 46 | lining | none, -59.24, -60.51, none, none | 0.426, 0.632, 0.763, 0.088, 0.219 |
| (528, 556) | c3, 46 | lower teeth | -19.15, -19.40, -19.50, -21.49, -18.89 | 0.696, 0.398, 0.436, 0.459, 0.529 |
| (472, 535) | c1, 20 | lining | -20.05, -19.97, -63.79, -15.28, -20.25 | 0.028, 0.013, 0.323, 0.172, 0.026 |

- The named triangle's plane against the skin is R-a's of Report 430 to 0.005 mm at 20 of 20 places.

## What the materials say, by file

- The head's file: 3 materials. The mesh `head` has 1 list of triangles and uses material 0 'clay_head': doubleSided not set, alphaMode not
  set, alphaCutoff not set, extensions none. Skin (6,795), lining (804) and lower teeth (818) are parts of that one list.
- Depth write and depth test are not things a glTF file says. They are MEASURED on the page at the head's draw at frame 46 (read K, b6697):
  depthTest true, LEQUAL, depthWrite true, cull BACK, front CCW, BLEND False, alpha to coverage False, samples 4. At frame 20: NOT READ.
- The head's fragment program as the page compiled it (b6697/out/headFragment.glsl, 2,109 lines), '#define' lines: USE_ALPHAHASH 0,
  USE_ALPHATEST 0, ALPHA_TO_COVERAGE 0, OPAQUE 1, DOUBLE_SIDED 0, FLIP_SIDED 0, USE_TRANSMISSION 0, DITHERING 0.
- The tip's src, lines naming side, depth write, depth test, alpha test, alpha hash or transparent: src/faces 2 lines in 1 file
  (viewer.page.ts 70 and 74, two MeshBasicMaterial with DoubleSide); src/scenes/vince 4 lines in 1 file (puppet/props.ts 217, 219, 254,
  257: transparent true, depthWrite false; transparent true, depthWrite !rough). Printed, not followed: which objects those four lines of
  props.ts make, and whether one is drawn before the head and near the mouth, is NOT READ.
- The tool's limit: it searched those two folders of src and no other.

## Beside the ways of WAYS_b6832.md (STATED, from the numbers above; no cause is named)

- W2 (skin's nearest face turned and culled): not met by these numbers at 25 of 25 places.
- W3 (only the plane covers the place): not met at 25 of 25.
- W4 (a seam): no place of the 25 lies inside no facing skin face. Four places lie under 0.05 px from their skin face's outline; whether the
  face across that side shares its corners there is NOT READ (W4's own read, by sum, not run).
- W5 (material): by file nothing on the head's material is set that drops depth or px; the page's state at frame 46 is as MEASURED before.
  Frame 20's state NOT READ. The four lines of props.ts NOT READ beyond their text.
- W1 (L2), W6 (the paint's program against the head's), W7 (a pass after the draw), W8 (the page's skin at frame 20): not parted by this read.
- Noted: at (502, 562) the lay puts no facing lining face at the centre, c or d; at a and b the lining is 59.24 and 60.51 mm behind.

## Not done, by name

- W1's grid read, W4's seam read, W7's neighbours read: not run; each waits for a word.
- W6's and W8's reads need a page run: cost mailed, not started.
- (D6) in c2, c3, c4 and (D7) in c1 to c4 stay NOT MET by name. Row 10 (L2) stays open. The four px stay. No still pushed.
- No src line changed, no head file changed, nothing placed, offered, laid or deleted.
