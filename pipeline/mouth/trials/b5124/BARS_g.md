# B5124 (3): ONE trial on the level, VT89: the lower row's light alone raised. Bars, written before the fit and before any draw

THE RULING (B5124). VT86 is closed as a whole level. The teeth's level bars stand on the LIT part alone: upper lit median, lower lit median, lower lit
over upper lit, each against the copy's by the same mask rule; the shaded part and the lit share printed beside, not barred. The trial: the upper row's
light as the refit's, untouched; the lower row's light alone raised so that lower lit over upper lit on film close reads 0.95 to 1.00; rough printed
beside with the same three numbers, its bar: not further from the copy's ratio than the refit's rough.

THE MASK RULE (`litrows.py`, written before the fit; `litrows.copy_refit_vt86.txt`). A row's lit px = its px with Lum at or over a share of the row's own
high percentile. The two readers of sheet m422 used two such rules; both are printed and the bars stand on BOTH: rule 1 = 0.80 of the row's 90th
percentile; rule 2 = 0.85 of its 95th. The rows: on the copy by rowspread.py's tooth rule and boxes; on a still by the parts picture's pure paint.

MEASURED before the trial, laugh, 13.3 degrees (rule 1 / rule 2):

| | upper lit | lower lit | lower lit over upper lit | beside: upper lit share | upper shaded |
|---|---|---|---|---|---|
| the copy of F2 | 179.1 / 187.1 | 178.4 / 180.9 | 0.996 / 0.967 | 0.558 / 0.385 | 135.4 / 143.8 |
| the refit, film | 177.4 / 177.7 | 161.7 / 161.7 | 0.911 / 0.910 | 0.898 / 0.825 | 134.2 / 143.7 |
| the refit, rough | 184.7 / 187.8 | 157.4 / 159.6 | 0.852 / 0.850 | 0.762 / 0.630 | 127.9 / 148.6 |
| VT86, film (closed) | 158.4 / 159.7 | 179.7 / 179.7 | 1.134 / 1.125 | 0.828 / 0.724 | 119.7 / 128.9 |
| VT86, rough (closed) | 164.7 / 168.7 | 179.7 / 180.7 | 1.091 / 1.071 | 0.688 / 0.535 | 113.1 / 130.7 |

THE ONE CHANGE. `../vince.VT89.json` = VT82's recipe (the refit's) + `film.lowerRowLight 1.2` and `rough.lowerRowLight 1.5`. Nothing else; teethLight
0.66 on both tiers as the refit. Fitted over pair n (5c7a3ad2, /tmp/vinB/inn).
WHY THESE NUMBERS (arithmetic before the fit). Film: VT83 was this change at 1.2 and its lower row read 173.7 (the record, `../b4932/README.md`); over the
refit's upper lit 177.4 / 177.7 that is 0.979 / 0.977, the middle of 0.95 to 1.00. Rough: the lower row's lit Lum rose from 157.4 / 159.6 to 179.7 / 180.7
when its stored colour rose 1.5 times (VT86's rough, 0.44 x 2.25 against 0.66); over the refit's rough upper lit 184.7 / 187.8 that is 0.973 / 0.962. 1.5
is the knob's ceiling beside teethLight 0.66 (0.99; nothing passes 1); the middle of the band would want 1.535, which the tool refuses.

BARS. No bar is moved after this file's commit. Film first, then rough; one draw at a time; 900 MB or more free before each draw.

- (L1) film, laugh, 13.3 degrees: lower lit over upper lit 0.95 to 1.00, by rule 1 AND by rule 2.
- (L2) the upper row's light untouched: in the file the rows of COLOR_0 that differ from the refit's are all of _PART 2, on both tiers, and no other
  accessor differs; on the stills the upper lit median within 1.0 Lum of the refit's, film and rough, both rules.
- (L3) rough, laugh, 13.3 degrees: lower lit over upper lit not further from the copy's than the refit's rough, by each rule: within 0.144 of 0.996
  (rule 1) and within 0.117 of 0.967 (rule 2).
- Printed beside, not barred: upper lit and lower lit against the copy's; the shaded medians; the lit shares; the same three numbers at 26.3 degrees.
- Standing rows, as they stood for VT86 (`../b5076/BARS_d.md`), read and said by name:
  (C2) the lines at x 479 and x 440 no stronger than on the refit, film and rough, by both measures.
  (C3) by its letter: in the file and on the parts' stills as (L2); on the lit stills the px of another part's paint that differ at all are counted.
  (P) the lower row's px on film at 13.3 degrees no fewer than 2,698.
  (R) the fit's two reports field by field against the refit's; a field other than the knob's own that differs is NOT MET by name. Triangles film
  4,112, rough 802. No point's colour over 1 (the tool's own stop).
- A check, not a bar: the fitted film file against VT83's (blob 1babebbe): expected the same byte for byte.

THE SHEET (B5124 (3): "Then a sheet of five rows, one shown twice, the refit against the trial"). It goes to the clerk if (L1), (L2), (L3), (C2), (P)
and (R) hold. (C3) on the lit stills: on VT83 and VT86 it read NOT MET by its letter (px of the tongue's, skin's and hollow's paint within 1 to 2 px of
the rows' edge) and B5098 left it NOT MET by name and gave the sheet to the readers; the same is taken here, its px said to the lead in the same mail.
If (L1), (L2), (L3), (C2), (P) or (R) fails: no sheet; closed by name with the numbers.

EXPECTED (STATED, not drawn): (L1) 0.979 / 0.977; (L3) 0.973 / 0.962; (L2) met; (C2) met (as VT83: the lines stood less deep); (C3) file met, lit stills
NOT MET by its letter (VT83: 13.3 degrees tongue 133, skin 40); (P) 2,698; (R) the knob's fields alone.
