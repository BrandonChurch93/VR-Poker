# B5124: the teeth's level by the lit part alone; (3) the ONE trial on the level, VT89

`litrows.py` (the two readers' mask rules: rule 1 = 0.80 of the row's 90th percentile, rule 2 = 0.85 of its 95th) and its print before the trial
`litrows.copy_refit_vt86.txt`; `BARS_g.md` (bars, pushed at 708c950c before the fit and before any draw); `../vince.VT89.json`; `vt89fit.sh`,
`vt89draw.sh`, `vt89read.sh`; the sheet's maker `vsheet11.py` (b5098/vsheet10.py with its heading alone changed).

## VT89 read against `BARS_g.md`. Dec 9, fitted 8:40 to 8:43 AM MT, film drawn 8:43 to 8:47, rough 8:47, read 8:47 to 8:49

The ONE change: the refit's recipe (VT82) + `film.lowerRowLight 1.2`, `rough.lowerRowLight 1.5`. Files (`files.vt89.txt`): film blob 1babebbe, sha256
7d5f79fe5d20…, 8,458,108 B, the same byte for byte as VT83's film (the check); rough blob 7ed77f3c, sha256 ad91a0d7e99d…, 3,142,148 B. Two draws, one
at a time: film (begun at 917 MB free, 912 after), then rough (912, 908). Cleared by name before the fit: /tmp/vinB/VT88, /tmp/mouth-proof/vparts/vt88.

All MEASURED, laugh, rule 1 / rule 2 (`litrows.vt82n_vt89.film.txt`, `litrows.vt82n_vt89.rough.txt`):

| | upper lit | lower lit | lower lit over upper lit | beside: upper shaded | upper lit share | lower lit share |
|---|---|---|---|---|---|---|
| the copy of F2 | 179.1 / 187.1 | 178.4 / 180.9 | 0.996 / 0.967 | 135.4 / 143.8 | 0.558 / 0.385 | 0.869 / 0.780 |
| the refit, film, 13.3 | 177.4 / 177.7 | 161.7 / 161.7 | 0.911 / 0.910 | 134.2 / 143.7 | 0.898 / 0.825 | 0.996 / 0.987 |
| VT89, film, 13.3 | 177.4 / 177.7 | 173.7 / 173.7 | 0.979 / 0.977 | 134.2 / 143.7 | 0.898 / 0.825 | 0.996 / 0.993 |
| the refit, film, 26.3 | 176.7 / 177.7 | 161.7 / 161.7 | 0.915 / 0.910 | 134.2 / 145.4 | 0.907 / 0.828 | 0.998 / 0.989 |
| VT89, film, 26.3 | 176.7 / 177.7 | 173.7 / 173.7 | 0.983 / 0.977 | 134.2 / 145.4 | 0.907 / 0.828 | 0.998 / 0.998 |
| the refit, rough, 13.3 | 184.7 / 187.8 | 157.4 / 159.6 | 0.852 / 0.850 | 127.9 / 148.6 | 0.762 / 0.630 | 0.892 / 0.760 |
| VT89, rough, 13.3 | 184.7 / 187.8 | 179.7 / 180.7 | 0.973 / 0.962 | 127.9 / 148.6 | 0.762 / 0.630 | 0.969 / 0.904 |
| the refit, rough, 26.3 | 184.7 / 187.8 | 158.4 / 160.4 | 0.858 / 0.854 | 130.5 / 150.3 | 0.767 / 0.628 | 0.893 / 0.764 |
| VT89, rough, 26.3 | 184.7 / 187.8 | 180.4 / 180.7 | 0.977 / 0.962 | 130.5 / 150.3 | 0.767 / 0.628 | 0.965 / 0.902 |

| bar | MEASURED | |
|---|---|---|
| (L1) film close, lower lit over upper lit 0.95 to 1.00 by both rules | 0.979 and 0.977 | MET |
| (L2) the upper row's light untouched | File (`colrows…`, `glbsame…`): COLOR_0 rows that differ: film 804, rough 154, all of _PART 2; no other accessor differs. Stills: upper lit the refit's to 0.0 Lum, film and rough, both rules, both angles | MET |
| (L3) rough close not further from the copy's ratio than the refit's rough | 0.973 against 0.996: 0.023 off (the refit 0.144); 0.962 against 0.967: 0.005 off (the refit 0.117) | MET |
| (C2) the lines at x 479 and x 440 no stronger than on the refit, both measures (`lines.vt89…`) | Film x 479, 480, 481: Lum over the neighbours 0.864, 0.868, 0.925 (the refit 0.845, 0.850, 0.913), step 24, 23, 13 (25, 24, 14); x 440, 441: 0.936, 0.930 (0.926, 0.918), step 11, 12 (12, 13). Rough x 479, 480, 481: 0.962, 0.900, 0.936 (0.949, 0.860, 0.911), step 6, 17, 11 (7, 20, 13); x 439, 440: 0.927, 0.941 (0.901, 0.916), step 12, 10 (14, 12) | MET |
| (C3) by its letter | File and the parts' stills: as (L2); parts' stills 0 px differ, all four. Lit stills, px of another part's paint that differ at all (`anypx…`): film 13.3: tongue 133 (greatest step 8), skin 40 (6), mixed 417; film 26.3: tongue 37 (9), skin 13 (6), mixed 162; rough 13.3: tongue 45 (16), hollow 1 (16), mixed 235; rough 26.3: tongue 25 (14), hollow 1 (16), mixed 116 | NOT MET by its letter on the lit stills (as VT83 and VT86); MET in the file and on the parts' stills |
| (P) the lower row's px, film 13.3, no fewer than 2,698 | 2,698 (rough 3,251, as the refit) | MET |
| (R) the reports field by field | Film 1,031 fields, 3 differ; rough 637, 3 differ; all three the knob's own (lowerRowLight gain, greatestAfter 0.792 / 0.99, points 804 / 154). roomMade 0 worse, 0 other. Triangles: the piece 4,112 film, 802 rough (pieceTriangles 4,234 and 848 less the band's 122 and 46), as the refit | MET |

Beside, against the copy's (not barred): film lower lit 173.7 against 178.4 / 180.9; film upper lit 177.4 / 177.7 against 179.1 / 187.1; rough lower lit
179.7 / 180.7 against 178.4 / 180.9; rough upper lit 184.7 / 187.8 against 179.1 / 187.1. The copy's upper lit share 0.558 / 0.385; the cells' 0.898 /
0.825 film, 0.762 / 0.630 rough (unchanged by the trial). Whole-row medians (finds.py): film lower 173.7, upper 175.7, 0.988; rough 179.4, 178.7, 1.004.

SEEN on the picture (stills/mouth1/b5124_vt89_refit_above_vt89_below.png), said and not judged: on VT89 the lower teeth stand lighter than on the refit
in both tiers; the upper teeth, the red band under the lower teeth on film, the dark seam between the lower teeth and the lower row's end stand as on
the refit.

Sheet 11 (B5124 (3)): `vsheet11.py` made sheets/mouth1/vince_laugh_sheet_11.png (sheets/mouth1 commit 936a8ee5; 1,334,167 B, 1912 x 1616 px, sha256
6a2c075e2977…) and its copy's cut (74,597 B, 290 x 168 px, sha256 d276aaa97654…). Five rows by lot, one shown twice with one kind in both cells; every
cell the still's own px; R the copy's 290 x 168 px drawn 466 x 270 px by Lanczos. No draw was made for it. The key is not here: it goes to the lead
alone. The readers' answers: UNKNOWN until they come. VT89 is carried as a file, not placed, not named.
