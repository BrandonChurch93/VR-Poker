# B5136 (3): ONE trial, VT90: the one lower tooth lowered 2.0 mm with its own gum, film alone

`BARS_h.md` (bars, pushed at e8453268 before the fit and before any draw); `lowerToothSinkGum.patch` (the tool's blob 417eed7d -> a831966e);
`../vince.VT90.json`; `vt90fit.sh` (with the guard), `vt90draw.sh`, `vt90read.sh`; the two new checks `ownrows.py`, `outside.py`.

## VT90 read against `BARS_h.md`. Dec 9, fitted 8:55 to 9:02 AM MT, film drawn 9:02 to 9:06, read 9:06 to 9:09

Guard: the patched tool with the refit's recipe gave the refit's film byte for byte. Files (`files.vt90.txt`): film blob e8bdcd1b, sha256 709e3650da83…,
8,458,108 B; rough = the refit's byte for byte (sha256 346744ff3286…, blob 5ff68464). One draw (film, the laugh at 13.3 and 26.3 degrees; begun at 904 MB
free, 899 after). No rough draw. Cleared by name before the fit: /tmp/vinB/VT83 (its film VT89's byte for byte, its rough the refit's, by cmp).
The fit's report: the tooth 61 points lowered 2.0 mm more; its gum 21 points of 21 (of the lower gum's 162) lowered, greatest 2.0 mm, mean 1.925 mm.

| bar | MEASURED | |
|---|---|---|
| (E1) film 13.3: end STEP no greater than the JOINT STEP | 5 px against 5 (0.0102 W; W 491; the refit 14 against 5) | MET |
| (E3) the lower row's paint past the joined row 0 px, both angles | 0 and 0 (13.3: one joined piece 2,670 px of 2,670; 26.3: 631 of 631, as VT88) | MET |
| (E2) film 26.3: STEP 2 px or less and no greater than the JOINT STEP | 2 px against 2 | MET |
| (E4) the joined row 2,670 px or more, 631 or more | 2,670 and 631 | MET |
| (E5) the gums' paint 71 px or fewer at 13.3, 14 or fewer at 26.3 | 0 px and 0 px (the refit 71 and 14; VT88 91 and 19) | MET |
| (R) no field under roomMade worse than the refit's | 27 faces: 0 worse, 0 other. throughTheFlesh the same on every face | MET |
| triangles 4,112 / 802 | as the refit (every triangle field the same) | MET |
| rough byte for byte | the same sha256 | MET |
| (N1) no row of the file moves but that tooth's and its gum's (`ownrows…`) | Rows that move (POSITION or a shape's place delta): 82 = the tooth's 61 (file rows 23462..23522, y -3.68 mm) + its gum's 21 (24066..24086, y -3.68 .. -1.90 mm; x, z 0.00); rows that move and are not among them: 0. Triangles and _PART the same. Shapes with a differing place delta: 14 of 68. By the file's own places all 21 gum rows stand nearest that tooth's middle. BUT the bar's last clause ("glbsame names no accessor but POSITION and the shapes' place deltas"): glbsame names NORMAL too: 24 gum rows' NORMAL differ, 17 of them rows that move and 7 rows that do not move (each shares a triangle with a moved row; turned up to 6.2 degrees) (`normals…`) | rows that move: MET (0); the clause on accessors: NOT MET by its letter (NORMAL, 24 rows, 7 of them not moved) |
| (N2) outside the box 0 px differ (`outside…`) | 13.3: lit 176 px differ (x 565..590, y 676..689), parts 176; outside the box 0 and 0. 26.3: lit 52 (x 552..564, y 608..614), parts 52; outside 0 and 0 | MET |

Beside (R), every other field of the fit's report that differs (film; rough 0 of 634): the knob's own 11; `gumKeptBehindTheSkinByItsTriangles/face
aaWidest`: farthestMm 2.5 -> 4.0, placesOutBefore 17 -> 20 (placesOutAfter 0 and points 10 as before); `neck/backwardStepsBent`: jawOpen 264 -> 267,
viseme_E 160 -> 161, viseme_O 230 -> 231, viseme_TH 186 -> 188, viseme_kk 137 -> 138.

BY THE FILE'S LETTER: (N1) holds on the rows that move and is red on its last clause, which I wrote: a gum lowered by a share turns its own normals and
those of the 7 rows next to it; VT88 had moved a tooth whole and turned none. No bar is moved: the clause stands NOT MET by name with its numbers, and
the ruling on the trial is the lead's. (E5) and (R), the two the lead named for the end step's rest, are both met.

NOT READ, by name: the tooth and its gum on any face but the laugh (the fit's counts over its faces are the only read there; aaWidest's gum count above).

SEEN on the picture (stills/mouth1/b5136_vt90_lower_row_end_refit_above_vt90_below.png), said and not judged: on the refit a wedge of the gums' paint and
a sliver of the lower row's paint stand between the row's last seen tooth and the lip's edge; on VT90 neither stands there, and the lit still shows
the hollow's dark in that place. Carried as a file (/tmp/vinB/VT90), not placed, not named. Nothing goes to Vince's head.
