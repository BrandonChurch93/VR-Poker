# B5112 (3): VT88, ONE trial on the one lower tooth of the print. Read against `BARS_f.md` (bars at 29d1ba75, before the fit). Dec 9, 8:25 to 8:37 AM MT

The change: `../vince.VT88.json` = the refit's recipe + `film.lowerToothSink [{x 16.8, z -30.7, mm 2.0}]` (the tool's patch `lowerToothSink.patch`, tool blob
4bc9c6fa to 417eed7d). GUARD MET: the patched tool with VT82's recipe gave the refit's film byte for byte (sha256 4e5f56707d4c…). Files
(`files.vt88.txt`): film blob f5576e30, sha256 6bac5cad1f4b…, 8,458,108 B; rough the refit's byte for byte. In the file (`movedrows.vt82n_vt88.txt`): 61
rows moved, all of that one tooth, 3.68 mm down in the head file; nothing else. One draw (film, the laugh at 13.3 and 26.3 degrees; 917 MB before, 912 after).

| bar | MEASURED | |
|---|---|---|
| (E1) film 13.3: end STEP no greater than JOINT STEP | STEP 5 px (0.0102 W), JOINT STEP 5 px (the refit 14 against 5) | MET |
| (E3) the row's paint past the joined row 0 and 0 px | 0 px; 0 px (the refit 10; 1) | MET |
| (E2) film 26.3: STEP 2 px or less, no greater than JOINT STEP | 2 px; 2 px | MET |
| (E4) joined row 2,670 and 631 px or more | 2,670; 631 | MET |
| (E5) gums' paint 71 px or fewer at 13.3, 14 or fewer at 26.3 | 91 px (x 566..585, y 677..686); 19 px (x 553..560, y 609..612) | NOT MET (91 against 71; 19 against 14) |
| (R) no field under roomMade worse than the refit's | 27 faces, 0 fields worse, 0 fields differing (`roomworse.vt82n_vt88.txt`) | MET |
| (R) beside it: throughTheFlesh; other fields | throughTheFlesh the same on every face. Film: 7 of 1,031 fields differ; 3 the knob's own; 4 not: `neck/backwardStepsBent` jawOpen 264 to 267, viseme_O 230 to 231, viseme_TH 186 to 187, viseme_kk 137 to 138 (their mm the same) (`reports.vt82n_vt88.txt`). Rough: 0 of 634 | said by name |
| triangles 4,112 and 802 | the same as the refit (triangles the same in the file) | MET |
| rough byte for byte | the same sha256 | MET; no rough draw |
| the print: px differing from the refit | 13.3: lit 56 px (37 by more than 8), parts 56, all inside the box; 26.3: lit 18, parts 18, all inside; outside 0 (`outside.vt82n_vt88.txt`) | 0 outside |

SEEN on the picture (stills/mouth1/b5112_vt88_lower_row_end_refit_above_vt88_below.png): the refit's thin grey-green sliver along the lip's edge is not on
VT88; in its place the dark red wedge reaches down to the lip's edge, a little larger than the refit's.

CLOSED BY NAME on (E5): where the tooth's top left, 20 px more of the gums' paint show at 13.3 degrees and 5 more at 26.3 (the gum is not lowered with
the tooth). Nothing placed, nothing named. No further trial without the lead's word.
