# B5136 (3): ONE trial, VT90: the one lower tooth lowered 2.0 mm with its own gum lowered with it, film alone. Bars, written before the fit and any draw

THE RULING (B5136 (3)). "the same tooth lowered the same 2.0 mm with the gum behind it lowered with it, through the knob of
pipeline/mouth/trials/b4765/lowerBackSinkGum.patch kept to that one tooth's gum rows, film alone. Its bars are VT88's (E1) to (E5) and (R) to the letter,
with two more written before the fit: no row of the file moves but that tooth's and its gum's; and outside the box of the tooth and its gum 0 px differ
from the refit. If (E5) or (R) is red again, the end step rests NOT MET by name with its 14 px and you go to your next line; no third form."

THE TOOTH (MEASURED, `../b5098/README.md`, `../b5112/README.md`): the rearmost lower tooth of the +x side (head file x +30.0, z -5.8; 61 rows
23462..23522; the fit's report "x +16.8 z -30.7"). VT88 lowered it alone 2.0 mm (3.68 mm in the head file): (E1) 5 against 5 px, (E3) 0 / 0, (E2), (E4),
(R) met; (E5) NOT MET: the gums' paint 91 px against 71 at 13.3 degrees (x 566..585, y 677..686), 19 against 14 at 26.3.

THE ONE CHANGE. `../vince.VT90.json` = VT82's recipe (the refit's) + `film.lowerToothSink [{x 16.8, z -30.7, mm 2.0, gumSigmaMm 3.0}]`. Rough untouched.
THE KNOB (`lowerToothSinkGum.patch`; the tool's blob 417eed7d before, a831966e after; an entry without `gumSigmaMm` runs no new line). It is B4765's gum
rule (each lower-gum point lowered by the sinks of the lower teeth near it, weighted exp(-(d / sigma)^2) by its distance in x, z to each tooth's middle,
the nearest tooth's weight 1) kept to this ONE tooth's own gum rows. "Its gum's rows", set here: the lower-gum points (part 4, of the jaw) whose nearest
lower tooth's middle in the piece's x, z is this tooth's. Each of them is lowered by 2.0 mm x max(0, 2 x share - 1), share = this tooth's weight over
all the lower teeth's weights. MY CHOICE OF WAY, said: the plain share cut off at the tooth's own gum would leave a step of up to 1.0 mm where the next
tooth's gum begins; with 2 x share - 1 the lowering is the whole 2.0 mm at the tooth and nought at that border, so no step stands there. Sigma 3.0 mm is
B4765's own number (VT79). No other gum point moves, no tooth but this one, no colour.

BARS (none is moved after this file's commit). One draw at a time; 900 MB or more free before a draw. VT88's, to the letter (`../b5112/BARS_f.md`):

- (E1) film, laugh, 13.3 degrees, lowertop.py: the end STEP no greater than the JOINT STEP on the same still (the refit: 14 px against 5).
- (E3) the lower row's paint past the joined row (endpieces.py): 0 px at 13.3 degrees and 0 px at 26.3 (the refit: 10 and 1).
- (E2) film, 26.3 degrees: STEP 2 px or less and no greater than the JOINT STEP there.
- (E4) the joined row 2,670 px or more at 13.3 degrees and 631 or more at 26.3.
- (E5) the gums' paint seen: 71 px or fewer at 13.3 degrees, 14 or fewer at 26.3.
- (R) no field under `roomMade` worse than the refit's. "Worse", as set before VT88: in any face, `points`, `farthestMm`, `farthestToothMm`,
  `gumFarthestMm`, `gumPoints` or `notCleared` greater than the refit's, a tooth named that the refit does not name there, or a named tooth's mm greater
  (`../b5112/roomworse.py`). Every `roomMade` field that differs is printed. Beside it: `throughTheFlesh` on no face greater than the refit's; every
  other differing field printed.
- Triangles film 4,112 and rough 802.
- Rough: the fitted rough file the refit's byte for byte (sha256 346744ff3286…); if so no rough draw.

The two more (B5136 (3)):

- (N1) no row of the file moves but that tooth's and its gum's (`ownrows.py`, the film file against the refit's, row for row). A row moves if its
  POSITION or any shape's place delta differs. Allowed: the tooth's 61 rows and the gum rows that the fit's report lists as lowered (by the rule set
  above; piece row + one offset = file row). Rows that move and are not among them: 0. Triangles and _PART the same; glbsame names no accessor but
  POSITION and the shapes' place deltas. Printed beside, not barred: by the file's own places, each moved gum row's nearest lower tooth.
- (N2) outside the box of the tooth and its gum 0 px differ from the refit (`outside.py`): px that differ AT ALL, on the lit still and on the parts'
  still, at 13.3 and at 26.3 degrees, outside the boxes set before VT88 (20 px round the tooth's and the gums' px on the refit's stills: 13.3 degrees
  x 546..605, y 657..709; 26.3 degrees x 533..580, y 589..632): 0. The box is not redrawn after the fit.

NOT READ IN THIS TRIAL, by name: the tooth and its gum on any face but the laugh; the fit's own counts over its faces are the only read there.

IF all hold: the numbers and a picture to the lead; nothing placed, nothing named. IF (E5) or (R) is red: closed by name; the end step rests NOT MET by
name with its 14 px; no third form. If another bar is red: closed by name with its numbers.

EXPECTED (STATED before the fit, not drawn). (E1), (E3), (E2), (E4): as VT88 (the tooth stands where VT88 put it). (E5): UNKNOWN; the gum round the
tooth goes down by up to 2.0 mm, so fewer px than VT88's 91 are expected; whether 71 or fewer is not known. (R): at risk, said now: the gum is lowered
toward the mouth's floor, and `gumFarthestMm` or `gumPoints` on a face may rise. (N1): expected 0 by the knob's make. (N2): UNKNOWN; the gum's rows reach
toward the next tooth, and if any of them is seen outside the box it is NOT MET by name.

## Added under B5160 (2), after the trial was read; nothing above this line is changed

MY FIRST LETTER of (N1) stands above as written ("glbsame names no accessor but POSITION and the shapes' place deltas") and stays NOT MET by its letter,
by name: NORMAL differs on 24 gum rows.

THE LEAD'S RESTATEMENT (B5160 (2), his words): "It asked what no moved row can give: a normal turns where its triangle moves. The lead restates it, under
this ruling's number in the bars' file beside your first letter: NORMAL may differ only on a row that moves or shares a triangle with a row that moves."
Its read: `../b5160/normrows.py` (rows whose NORMAL differs; of them, rows that move; rows that do not move and share a triangle with a row that moves;
rows that do neither: the bar is 0 of these).
