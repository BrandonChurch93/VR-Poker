# B5057 (2): Vince's lower row, ONE trial (a), VT84. Bars, written before the fit and before any draw

THE ONE CHANGE. `pipeline/mouth/trials/vince.VT84.json` = VT82's recipe (the refit's) with the piece's `--lowerEdgeY` first number, the two middle lower
teeth's edge, -0.1 to 0.3 mm. Nothing else: no light, no height, no other option. Fitted over pair n (5c7a3ad2, /tmp/vinB/inn) as the refit VT82n was.

THE READER. `lowertop.py` (its rule is written at its head); `lowertop.copy_and_refit.json` is its print on the copy of F2's laughing mouth
(/tmp/apcopy/F2.png, a copy; the lower row's box 1746,578,1826,602, W 182 by cornerdark.py's rule) and on the refit's kept stills.

MEASURED before the trial:

| | W | JOINT STEP over W | BOW over W (outer fifth's tops over the middle fifth's) | whole row's STEP over W |
|---|---|---|---|---|
| copy of F2 | 182 | 0.0055 (1 px, the copy's own grain) | 0.0275 at its left end (5 px); its right end is cut by the stick (0.0055) | 0.0055 |
| refit, film 13.3 | 491 | 0.0102 (5 px at column 437) | 0.0224 (11 px) | 0.0285 (14 px, at the row's right end) |
| refit, film 26.3 | 244 | 0.0082 (2 px) | 0.0225 | 0.0082 |
| refit, rough 13.3 | 499 | 0.0100 (5 px at column 435) | 0.0220 (11 px) | 0.0140 |

BARS. No bar is moved after this file's commit. Film first, then rough; one draw at a time.

- (J) the joints' steps: JOINT STEP over W no greater than the copy's 0.0055, at 13.3 degrees on film AND on rough (that is 2 px or fewer on either).
  Film at 26.3 degrees is printed beside it.
- (B) the outer teeth's tops over the middle's: BOW over W within 20 percent of the copy's 0.0275, that is 0.0220 to 0.0330, at 13.3 degrees on film
  AND on rough (left, right and mean each printed; the mean is the bar).
- (P) the lower row's px on film, laugh, 13.3 degrees, by `pipeline/mouth/trials/b4918/finds.py`: no fewer than the refit's 2,698.
- (L) the crowns' lean never greater: `lean.vt82_vt84.txt`, each lower tooth's slope by make_piece.py's own lower_slope, no tooth's greater than under
  the refit's list. MEASURED from the two lists before the fit: central 0.0680 to 0.0340, lateral 0.1099 to 0.0785, the other four the same. MET.
- (R) every standing row of the piece as it reads on the refit: the fit's two reports, field by field against the refit's
  (`pipeline/mouth/trials/b4932/vince.VT82n.{film,rough}.report.json`); every field that differs is printed; a field other than the trial's own
  (the piece's lower row's places, hashes, sizes, the recipe's name) that differs is NOT MET by name. Triangles: film 6,000 or fewer, rough 900 or
  fewer. finds.py's other rows on the film laugh at 13.3 degrees, against `b4932/finds.vt82n.seat6.txt`, printed.

IF (J) and (B) are met on both tiers: a sheet through the clerk, the key to the lead alone. IF NOT: (a) is closed by name with its numbers, and (c)
(film.lowerRowLight at the ceiling 1.5) is the next ONE trial, its bars written first.

EXPECTED (STATED, by proportion from the two lists, not drawn): the joint's step in the piece falls from 0.29 mm to 0.08 mm (2.0 to 0.5 px at 13.3
degrees); of the 5 px now read, about 2 px is what the gap between the two teeth leaves under the running median, so (J) is expected at 2 to 4 px:
UNKNOWN whether met. The bow falls by the 0.4 mm the middle teeth rise, 2.7 px: from 0.0224 to about 0.017 W, so (B) is expected NOT MET: the copy's
middle stands as far under its outer teeth as the refit's does (0.0275 against 0.0224 W), and this lever, with the lean never greater, can only make that less.
The whole row's STEP at its right end on film (14 px, the teeth further back, sunk by lowerBackSink) is not moved by the trial and stays on the NOT MET
list by name.
