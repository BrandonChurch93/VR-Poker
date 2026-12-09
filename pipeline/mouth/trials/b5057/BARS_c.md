# B5057 (2): Vince's lower row, ONE trial (c), VT85. Bars, written before the fit and before any draw

THE ONE CHANGE. `pipeline/mouth/trials/vince.VT85.json` = VT82's recipe (the refit's) with `lowerRowLight` 1.5 on film and on rough: the lower row's own
stored colours (part 2) times 1.5, the knob's ceiling (the greatest stored colour 0.66 goes to 0.99; the tool stops at over 1). No shape, no height, no
other light; the piece is the refit's. Fitted over pair n (5c7a3ad2, /tmp/vinB/inn) as the refit VT82n was. (VT83 was the same knob at 1.2 on film alone.)

MEASURED before the trial (laugh, 13.3 degrees; `pipeline/mouth/trials/b4918/finds.py` (1); `pipeline/mouth/trials/b4932/vt83/lines.py`):

| | lower over upper median Lum | the line at x 479 (Lum over the neighbours within 8 px, x 479, 480, 481) | the line's Lum step under those neighbours |
|---|---|---|---|
| copy of F2 | 1.103 by lowertop.py's tooth rule (lower 175.8, upper 159.4); the readers' 1.10 to 1.13 | | |
| the refit, film | 0.920 (lower 161.7, upper 175.7) | 0.845, 0.850, 0.913 | 25, 24, 14 |
| the refit, rough (`finds.vt82n.rough.seat6.txt`, `lines.vt82n.film_rough.seat6.txt`) | 0.871 (lower 155.7, upper 178.7) | 0.949, 0.860, 0.911 | 7, 20, 13 |
| VT83 (1.2, film) | 0.988 | 0.864, 0.868, 0.925 | |

BARS. No bar is moved after this file's commit. Film first, then rough; one draw at a time.

- (C1) lower over upper median Lum, laugh, 13.3 degrees, on film AND on rough: no less than the copy's 1.10.
- (C2) the line at x 479 no stronger than on the refit, on film AND on rough: at each of x 479, 480, 481 the Lum over the neighbours' median no lower
  than the refit's (film 0.845, 0.850, 0.913; rough 0.949, 0.860, 0.911), AND the Lum step under the neighbours' median no greater than the refit's
  (film 25, 24, 14; rough 7, 20, 13; to the whole Lum as lines.py prints it). The line at x 440 is printed beside by the same two measures.
- (C3) as it stood for VT83, by its letter: no other part's px changed. In the file (`b4932/vt83/colrows.py`, each tier against the refit's file): the
  rows of COLOR_0 that differ are all of _PART 2, 0 rows of another part, and no other accessor differs (glbsame). On the parts' stills: 0 px differ. On
  the lit stills (`b4932/vt83/anypx.py`): px of another part's paint (tongue, skin, gums, hollow, upper row) that differ at all are counted; any is NOT
  MET by its letter (VT83 at 1.2: 173 px at 13.3 degrees and 50 px at 26.3).
- (P) the lower row's px, film laugh 13.3 degrees, by finds.py: no fewer than the refit's 2,698.
- (R) every standing row of the piece as it reads on the refit: the fit's two reports field by field against the refit's; every field that differs is
  printed; a field other than the knob's own (`lowerRowLight`, the file's bytes and hashes, the recipe's name) that differs is NOT MET by name.
  Triangles film 6,000 or fewer, rough 900 or fewer. No point's colour over 1 (the tool's own stop).

IF (C1), (C2) and (C3) are met on both tiers: a sheet through the clerk in the form B5057 (2) wrote for (a), the key to the lead alone. IF NOT: (c) is
closed by name with its numbers, no sheet, and nothing more is built on the row before the lead's word.

EXPECTED (STATED, not drawn): VT83's 1.2 moved film's ratio 0.920 to 0.988, the gain to the power 0.39; the earlier teethLight readings gave the power
0.27 to 0.29. At 1.5 that is 1.03 to 1.08 on film and 0.97 to 1.02 on rough: (C1) is expected NOT MET on both tiers (the copy's 1.10 is past the knob's
ceiling). (C2): VT83's line stood less deep by the ratio (0.864 against 0.845) and its step was 23.6 against 25.0 Lum; at 1.5 UNKNOWN. (C3): in the file
expected met; on the lit stills expected NOT MET by its letter, as on VT83 (px of the tongue's and the skin's paint beside the row change with it).
