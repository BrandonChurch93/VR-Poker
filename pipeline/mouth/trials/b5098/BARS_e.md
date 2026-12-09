# B5098: ONE trial on Vince's lower row's end step on film, VT87. Bars, written before the fit and before any draw

WHAT THE END STEP IS (MEASURED on the refit VT82n's film stills, `endpieces.py`, `endpieces.vt82n.txt`; `../b5057/lowertop.copy_and_refit.json`). At the
laugh at 13.3 degrees the lower row's pure paint is 2,680 px in 3 joined pieces: the row itself, 2,670 px at x 402..556, y 668..697; and, 11 columns
past its right end, 9 px at x 568..573, y 684..686 and 1 px at x 575, y 683. lowertop.py's STEP (ends in) of 14 px = 0.0285 W is the row's own end
(top line y 669 to 676) against those 10 px (y 684): they are the top of the first SUNK lower tooth, seen past the row's end over the lip. Beside them
stand 71 px of the gums' pure paint (x 566..585, y 677..682). At 26.3 degrees: 1 px at x 555, y 612 past the row (the row there in 2 pieces, 342 and 289
px), 14 gum px. Rough: 1 piece on both views, 0 gum px; its STEP of 7 px = 0.0140 W stands at the row's own left end and is not this trial's.
The fit's report: `lowerBackSink` {fromZ -8, toZ -12, mm 6} lowers the film's lower teeth at z -10.5 (x +12.1) by 4.11 mm and at z -10.2 (x -12.1) by
3.46 mm, the six behind them by the whole 6 mm.

THE ONE CHANGE. `pipeline/mouth/trials/vince.VT87.json` = VT82's recipe (the refit's) with `film.lowerBackSink.toZ` -12 to -10, film alone: those two
teeth go down the whole 6 mm (1.89 and 2.54 mm further), as the teeth behind them; no tooth in front of z -8 is touched; no tooth is bent. The rows' light
is untouched (teethLight 0.66, no lowerRowLight). Rough's recipe is the refit's. Fitted over pair n (5c7a3ad2, /tmp/vinB/inn).

BARS. No bar is moved after this file's commit. One draw at a time; disk at 900 MB or more before each draw.

- (E1) film, laugh, 13.3 degrees, lowertop.py: STEP (ends in) no greater than JOINT STEP on the same still (the copy of F2: both 1 px; the refit: 14 px
  against 5), AND JOINT STEP no greater than the refit's 5 px (0.0102 W).
- (E2) film, laugh, 26.3 degrees: STEP (ends in) no greater than the refit's 2 px (0.0082 W) and no greater than JOINT STEP there.
- (E3) the lower row's pure paint outside its joined row (endpieces.py): 0 px at 13.3 degrees (the refit 10) and 0 px at 26.3 (the refit 1).
- (E4) the row itself is not eaten: its joined px no fewer than the refit's, 2,670 at 13.3 degrees and 631 (342 + 289) at 26.3.
- (E5) the gums' pure paint seen: no more than the refit's 71 px at 13.3 degrees and 14 px at 26.3.
- (E6) nothing else on the stills: lit px of the film stills that differ from the refit's by more than 8 on a channel all lie inside the box 20 px round
  the refit's 10 px and its gum px together (13.3 degrees: x 546..605, y 657..706; 26.3: x 533..580, y 589..632); their count outside is printed and any
  is NOT MET by name. The rows' light: the upper row's and the row itself's median Lum (finds.py) within 1 Lum of the refit's 175.7 and 161.7.
- (E7) rough: the fitted rough file is the refit's byte for byte (sha256 346744ff3286…); if so, no rough draw is made, there being nothing new to draw.
- (R) every standing row of the piece as it reads on the refit: the film's report field by field against the refit's; a field other than the knob's own
  (`lowerBackSink`, the file's bytes and hashes, the recipe's name) that differs is printed and is NOT MET by name; `throughTheFlesh` on no face greater
  than the refit's. Triangles film 6,000 or fewer. In the file (glbsame): no accessor but the head draw's places, normals and shapes' deltas differs.

NOT READ IN THIS TRIAL, by name: the two teeth's new place on any face but the laugh (the knob was made for the seat's view of line C6.21: a pale block of
back teeth over the canine); the fit's own counts over its faces are the only read there. If the bars hold, those faces are drawn before anything more
is asked of the trial.

IF all hold: the numbers and the picture to the lead; nothing placed, nothing named, no sheet without his word. IF NOT: closed by name with its numbers.

EXPECTED (STATED, not drawn): the 10 px stand 3 px high at the lip's edge; 1.89 or 2.54 mm further down is some 12 px or more at this view, so (E3) is
expected met and with it (E1). (E5) is UNKNOWN: where the tooth's top leaves, the gum behind it may show (up to the 10 px more) or the lip may cover it.
(E7) expected met (film alone is changed). (R): the tooth-pushed and gum fields may move with the two teeth; UNKNOWN.
