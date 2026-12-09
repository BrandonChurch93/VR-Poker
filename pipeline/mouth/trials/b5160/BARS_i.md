# B5160: the one-tooth trial laid over the carried level trial (VT90L), its widest speech shape, and sheet 12. Written before the fit and any draw

Written 9:21 AM MT, Dec 9, 2026 (clock read).

THE RULING (B5160, the lead's words). "(1) ... The level trial is CARRIED. It is the base of every later trial." "(2) ... NORMAL may differ only on a row
that moves or shares a triangle with a row that moves. ... The trial stays open." "(3) Before its sheet: draw the tooth and its gum on one more face, the
widest speech shape, and say what stands there. Then ONE sheet by lot, the one-tooth trial against the carried level trial, film rows alone, one row
twice, to the clerk; key to the lead alone." "(4) When that sheet is read, the carried set is laid as ONE commit, gated and named to the joiner. No third
trial is stacked before that."

MY READING, said to the lead in the same mail, the choice cheapest to undo. VT90 as fitted stands on the refit (VT82's recipe), not on the level trial
(VT89): a sheet of VT90 against VT89 would part the two cells by the lower row's light as well as by the tooth. So the one-tooth trial is fitted once
more with the SAME one change over the level trial's recipe: `../vince.VT90L.json` = `../vince.VT89.json` + `film.lowerToothSink [{x 16.8, z -30.7,
mm 2.0, gumSigmaMm 3.0}]`. No new knob, no new number, the tool as it stood for VT90 (blob a831966e). This is not a third trial: it is VT90's change on
the base the lead named. If the lead reads it otherwise, VT90L is dropped and VT90 stands as it is.

WHAT MUST HOLD FOR VT90L TO BE "VT90 ON THE LEVEL BASE" (file reads, before any draw; if one fails I stop and mail):

- (F1) the film file against VT90's: glbsame names COLOR_0 alone; the rows whose colour differs are the lower row's (the 804 that VT89 changed), no
  other. POSITION, NORMAL, every shape, the triangles and _PART the same.
- (F2) the film file against VT89's (`../b5136/ownrows.py`): rows that move and are not the tooth's 61 (23462..23522) or its gum's 21 (24066..24086): 0.
- (F3) the lead's restated clause, film against VT89's (`normrows.py`): rows whose NORMAL differs and that neither move nor share a triangle with a
  row that moves: 0. (On VT90 against the refit, MEASURED before this file's commit, `normrows.vt82n_vt90.txt`: 24 differ; 17 move, 7 share, 0 neither.)
- (F4) the fitted rough file VT89's byte for byte (sha256 ad91a0d7e99d…): film alone.
- (F5) the fit's report against VT89's: no field under `roomMade` worse (`../b5112/roomworse.py`); every other field that differs printed.

B5136'S BARS ON THE LAUGH, READ AGAIN TO THE LETTER WITH THE LEVEL TRIAL IN THE REFIT'S PLACE (film, 13.3 and 26.3 degrees; VT89's stills carry the
refit's geometry, so the refit's numbers are the base's): (E1) end step no greater than the joint step; (E3) 0 px / 0 px; (E2) step 2 px or less and
no greater than the joint step; (E4) 2,670 / 631 or more; (E5) gums' paint 71 or fewer / 14 or fewer; (N2) outside the boxes (13.3 degrees x 546..605,
y 657..709; 26.3 degrees x 533..580, y 589..632) 0 px differ from VT89's stills, lit and parts. Triangles 4,112. No bar is moved; none is new.

THE WIDEST SPEECH SHAPE (B5160 (3)): "say what stands there". No bar is written by the lead for it and I write none; what is printed, set before the
draw. The face: the recipe's `aaWidest` (viseme_aa 1.0 with jawOpen 0.749, B2964's "widest spoken shape"; `vince.aaWidest.json`), baked into the head's
rest place by `pipeline/mouth/bake.py --mix` and drawn as `../b4482/vbake.sh` draws (the light and preset of vparts.sh), film, 13.3 and 26.3 degrees
from the seat, VT90L and then the level trial (VT89), one draw at a time. Printed for both, side by side:
  - the lower row's top edge (lowertop.py): the joint step and the end step, px;
  - the lower row's paint past the joined row (endpieces.py), px;
  - the gums' paint seen, px, in the whole still and within 20 px of the tooth's px;
  - the tooth's own px (the lower row's paint in the box of its px on VT89's still, 20 px round);
  - px that differ at all between the two, lit and parts, with their box; px that differ outside 20 px of the tooth's and its gum's px;
  - from the fit's report, the fields of the face `aaWidest` that differ between VT89's and VT90L's reports (the gum's farthestMm and placesOutBefore
    among them: on VT90 against the refit 2.5 to 4.0 mm and 17 to 20).
  And SEEN on a picture of the row's end enlarged by whole px, both, what stands there in plain words.

SHEET 12 (B5160 (3)): by lot (the seed's coin for each row's A and B, kept in the key; the key to the lead alone, never pushed), VT90L against VT89,
film rows alone, one row shown twice. Rows: the laugh close (13.3), the laugh from the seat (26.3), the widest speech shape close, the widest speech
shape from the seat, and one of the four shown twice with one kind in both cells (which row and which kind: by the same lot). The copy's cut stands
beside the laugh's rows as on sheet 11; the speech rows have no copy and say so. No word on the sheet names a kind (B2676).

ON THE NOT MET LIST BY NAME FROM B5160, not mended: by w1's own rule the copy reads 0.999 and no cell reaches it (the level trial 0.972 to 0.979); the
red line 3 to 5 px tall under the middle lower teeth; the light rim on the lower lip; the dark line over the upper teeth; the near-black px at (151, 98)
of row 4 (darker on the trial by 38); the sliver right of the lower teeth (16 and 55 px); the wide dark gap between the rows; the four broad lower teeth
standing clear of the lip; VT90's first letter of (N1) (24 rows' NORMAL); VT90's gum farthestMm 2.5 to 4.0, placesOutBefore 17 to 20, and the neck's
five counts (jawOpen 264 to 267, viseme_E +1, O +1, TH +2, kk +1).
