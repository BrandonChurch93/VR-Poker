# B4603 (A): Vince's lower strip (the lines between the lower teeth, then its width and height), trials over base VT69

Nothing here is named or placed. VT69 is the base; VT75 is the trial's state for the lines; VT78 is the last one-number trial of the chain (B4717 (1)).

## Bar (a), the parting between the lower teeth (lowlines.py; bar: darkest column at least 0.80 of the strip's median column, 0 dips)

Read as it is written (every px of the span). MEASURED, the four laugh views (film close, film seat, rough close, rough seat):

| trial | film close | film seat | rough close | rough seat |
| --- | --- | --- | --- | --- |
| VT69 | 0.59, 5 dips | 0.65, 5 dips | 0.70, 2 dips | 0.71, 2 dips |
| VT73 | 0.73, 3 dips | 0.73, 3 dips | 0.81, 0 dips | 0.81, 0 dips |
| VT75 (VT73 + --lowerBetween 0.9) | 0.77, 1 dip | 0.76, 1 dip | 0.81, 0 dips | 0.81, 0 dips |
| VT76 (VT75 + --tongueFront 1.3), dropped | 0.79, 1 dip | 0.77, 1 dip | 0.81, 0 dips | 0.81, 0 dips |
| VT77 (VT75 + lowerBackSink.fromZ -4), dropped | 0.78, 1 dip | 0.74, 1 dip | 0.79, 1 dip | 0.82, 0 dips |
| VT78 (VT75 + lowerBackSink.toZ -12) | 0.77, 1 dip | 0.83, 0 dips | 0.81, 0 dips | 0.82, 0 dips |

Bar (a) is NOT MET on film on every trial above (B4703 (1): the bar is read as written).

A find, not a pass (lowlines2.py, lowlines2.vt69.vt75.vt76.txt): the same strip, span and parting over the lower row's own px alone reads on VT75
film 0.85 (close) and 0.88 (seat) with 0 dips; over teeth-like px alone (G/R at least 0.76, saturation under 0.32, Lum at least 80) the same 0.85 and
0.88 with 0 dips. The bar's reading on the same stills is 0.77 and 0.76 with 1 dip. The standing dip is a one-px wedge between two crowns' rounded
corners where the tongue shows.

## The strip's width and height (b4482/lowrow.py; hw/ holds the prints that aimed the two trials)

R by rq3: width 0.513 of the upper row's, height 0.423, px 0.261. Bars said before each fit (Reports 196 and 197): (w) width 0.46 to 0.56 on the
four views; (h) height by the box nearer 0.423 than VT75's, and at least 0.35 by both readings; (p) px at least 0.15 and one unbroken strip; (l) the
parting not under VT75's on any view; (s) only the lower teeth's rows differ in place from VT75, no colour row; (t) the fit's report no worse on points
through the skin, triangles unchanged; (g, VT78) 0 lower gum px seen.

| trial | width | height by the box | by the median column | px | strip unbroken | gum px |
| --- | --- | --- | --- | --- | --- | --- |
| VT75 | 0.656, 0.656, 0.683, 0.671 | 0.500, 0.500, 0.455, 0.447 | 0.378, 0.409, 0.420, 0.409 | 0.267, 0.266, 0.275, 0.261 | yes on all four | 0, 0, 0, 0 |
| VT77 | 0.613, 0.607, 0.572, 0.563 | 0.409, 0.406, 0.403, 0.395 | 0.356, 0.364, 0.432, 0.409 | 0.206, 0.208, 0.224, 0.224 | film no (13 px rest; 8 columns), rough yes | 14, 1, 0, 0 |
| VT78 | 0.540, 0.534, 0.500, 0.497 | 0.455, 0.469, 0.429, 0.421 | 0.400, 0.409, 0.477, 0.455 | 0.212, 0.213, 0.232, 0.232 | film no (22 px rest 9 columns off; 5 px rest 5 columns off), rough yes | 84, 18, 0, 0 |

The prints: VT75 and VT77 in lowrow.vt75.txt, lowrow.vt77.txt (the close views) and hw/striprofile.vt75.txt, hw/striprofile.vt77.txt (the four views);
VT78 in lowrow.vt78.txt (the four views), lowlines.vt78.txt, samepoints.vt75.vt78.txt, outside.vt69.vt78.txt and the fit's two reports.
UNKNOWN for VT78: which parts the 14 of 15 shapes' differing deltas belong to (for VT77 all were the lower teeth's, shapesbypart.vt75.vt77.txt).

VT78: (w) met, (h) met, (l) met, (s) met (268 film and 54 rough rows of the lower teeth differ in place; 0 colour rows, 0 normals); (t) film: 0 keys of
the fit's report differ beside the sink's own; rough: 6 keys (its bytes 3,143,340 to 3,143,128; neck.backwardStepsBent.viseme_aa 128 to 130;
roomMade.viseme_FF: 22 to 21 points, farthest tooth 2.1 to 1.85 mm). NOT MET: (p)'s one unbroken strip on film; (g) on film (84 px close, 18 from the
seat). VT77: NOT MET on (w), (h) rough seat, (p) on film, (l) on film seat and rough close.
