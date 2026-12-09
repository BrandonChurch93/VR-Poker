# B5098 (1), (2): sheet 10 (the refit against VT86), and the ONE trial on the lower row's end step (VT87)

Sheet 10: `vsheet10.py` made sheets/mouth1/vince_laugh_sheet_10.png (sheets/mouth1 commit 0c11af36; 1,478,514 B, 1912 x 1616 px, sha256 f2e02383c544…)
and its copy's cut. Five rows by lot (film close, film from the seat, rough close, rough from the seat; one of them shown twice with one kind in both
cells), every cell the still's own px. One draw was made for it: the refit's rough from the seat (rough blob 5ff68464 checked first). The key is not
here: it went to the lead alone. Mailed to the clerk at 7:53 AM MT, Dec 9, in eight lines, nothing attached. The readers' answers: UNKNOWN until they come.

The end step: `BARS_e.md` (before the fit), `endpieces.py`, `endpieces.vt82n.txt`, `../vince.VT87.json`, `vt87fit.sh`, `vt87draw.sh`.

## VT87 read against `BARS_e.md` (bars at 64dc5332, before the fit). CLOSED BY NAME. Dec 9, read 8:04 to 8:08 AM MT

Files (`files.vt87.txt`): film blob 2d152869, sha256 553d5b9175ba…, 8,458,108 B; rough = the refit's byte for byte (sha256 346744ff3286…, blob 5ff68464).
One draw was made (film, the laugh at 13.3 and 26.3 degrees; begun at 918 MB free, 914 after). No rough draw (E7).

| bar | MEASURED | |
|---|---|---|
| (E1) film 13.3: STEP no greater than JOINT STEP; JOINT STEP 5 px or less | STEP 14 px (0.0285 W, column 554); JOINT STEP 5 px (0.0102 W) | NOT MET (14 against 5) |
| (E2) film 26.3: STEP 2 px or less and no greater than JOINT STEP | STEP 2 px (0.0082 W); JOINT STEP 2 px | MET (as the refit) |
| (E3) the row's paint outside the joined row: 0 and 0 px | 10 px (9 at x 568..573, y 684..686; 1 at x 575, y 683) and 1 px (x 555, y 612) | NOT MET |
| (E4) the joined row 2,670 px and 631 px or more | 2,670; 631 (342 + 289) | MET |
| (E5) gums' paint 71 px and 14 px or fewer | 71; 14 | MET |
| (E6) nothing else differs; the rows' Lum within 1 | px differing at all from the refit's: 0 on both stills, lit and parts (`outside.vt82n_vt87.txt`); upper 175.7, lower 161.7 | MET |
| (E7) rough the refit's byte for byte | the same sha256 | MET |
| (R) report field by field; through the flesh; triangles; the file | film: 1,032 fields, 12 differ: 3 the knob's own; 9 NOT the knob's own, all under `roomMade` (`reports.vt82n_vt87.txt`): face jawOpen1 points 14 to 22, farthest tooth 0.0 to 1.6 mm, farthest "a gum" to "a lower tooth", the two teeth None to 1.6 and 0.85 mm; jawOpen points 14 to 30, farthest tooth 0.85 to 2.85 mm, the two teeth None to 1.35 and 2.85 mm. `throughTheFlesh` the same on every face. Rough: 634 fields, 0 differ. Triangles the same (film 4,112). The file (`movedrows.vt82n_vt87.txt`, row for row): 146 rows moved, all of the lower row; 14 shapes' place deltas differ on those 146 rows alone (jawOpen up to 4.16 mm, the 13 mouth shapes up to 0.54 mm); COLOR_0, _PART and triangles the same | NOT MET by name (the 9 `roomMade` fields) |

WHAT THE BARS FILE SAID WRONGLY (mine; the bars are not changed, this is said here). `BARS_e.md` STATED that the 10 px past the row's end "are the top of the
first SUNK lower tooth" (the two at the piece's z -10.5 and -10.2). MEASURED now: they are not. Those two teeth are the third from the front on each
side (in the head file x +21.2 z +31.3 and x -23.3 z +31.8; 73 rows each); VT87 lowered them 3.48 and 4.68 mm further in the head file (the piece's 1.89
and 2.54 mm times 1.84) and not one px changed on either still, lit or parts: at the laugh from the seat they are not seen at all, before or after.
The 10 px therefore belong to a lower tooth behind them, one of the six already lowered the knob's whole 6 mm (head file z +21.7/+21.4, +9.9/+9.8,
-5.4/-5.8). WHICH of the six: UNKNOWN (not printed; a parts picture with one paint per tooth would say). The seen row itself (x 402..556) is the four
front teeth; its top line's last columns (669, 669, 670, 671, 676) are the fourth tooth's own rounded end, and the 684 after them is the 10 px.
`glbsame.vt82n_vt87.film.txt`'s line "COLOR_0 rows that differ 36, _PART 36" is that tool pairing rows by place where two rows share a place; row for row
by index (`colrows`, `movedrows.py`) COLOR_0 and _PART differ on 0 rows.

SEEN on the picture (stills/mouth1/b5098_vt87_lower_row_end_refit_above_vt87_below.png): the two rows of the picture are alike; past the last pale tooth,
in the mouth's corner between the hollow and the lip, a thin grey-green sliver stands along the lip's edge with a dark red wedge over it.

NOT MET and closed: (E1), (E3), (R). Nothing placed, nothing named. No second trial was begun.

## B5112 (2): the print: which lower tooth the 10 px are. Dec 9, 8:09 to 8:19 AM MT

No recipe and no file changed: the refit's film head (/tmp/vinB/VT82n, blob 63c6845b) drawn at the laugh at 13.3 degrees with one pair of lower teeth painted
cyan a draw in the parts picture (`toothpaint.sh`: proofP.mjs --parts --loop; the rows from `toothrows.py`, `toothrows.vt82n.txt`; read by `toothread.py`).
The lit still: 0 px changed in each draw. Five draws of one still each, begun at 913, 911, 909, 907 and 905 MB free.

| painted | px of the parts picture changed | of the 10 px | file |
|---|---|---|---|
| pair 4 (x +26.9 z +21.7; x -29.0 z +21.4) | 0 | 0 | `toothread.pair4.txt` |
| pair 2 (x -14.8 z +38.8; x +12.7 z +38.3), the tool's control | 2,053 in two pieces, x 400..441 and x 517..558; 1,740 of the joined row's 2,670 px | 0 | `toothread.pair2.txt` |
| pair 5 (x -31.1 z +9.9; x +29.4 z +9.8) | 0 | 0 | `toothread.pair5.txt` |
| pair 6 (x -31.8 z -5.4; x +30.0 z -5.8) | 56 in one piece, x 566..580, y 681..689 | 10 | `toothread.pair6.txt` |
| the +x tooth of pair 6 alone (rows 23462..23522) | the same 56 | 10 | `toothread.pair6_plus_x_alone.txt` |

MEASURED: the 10 px lie on ONE tooth, the rearmost lower tooth of the +x side (head file x +30.0, z -5.8, 61 rows; the fit's report's lower tooth
"x +16.8 z -30.7", lowered the knob's whole 6 mm; in the refit's report it is also the one lower tooth named under roomMade, face aaWidest, 0.85 mm).
The seen row is the four front teeth (pairs 1 and 2); pair 3 is the pair VT87 moved (0 px). Pairs 4 and 5 are not seen on this still.
Picture: stills/mouth1/b5112_print_which_lower_tooth_is_seen_past_the_rows_end.png.
