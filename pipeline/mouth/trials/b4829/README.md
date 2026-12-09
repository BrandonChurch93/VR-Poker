# B4829 (4): does the placed pair hold the hollow's paint through the right cheek in the spoken frame?

Read at 2:29 AM MT, Dec 9. ONE film draw. The placed pair = main's `public/assets/men/vince-head.film.glb` as GitHub's main holds it (be9a0b866): blob
fde4464d, sha256 51a5f218f7f630fc, 9,782,440 B (the pair of Merge 20: my older piece, 1,263 / 1,263 / 230 / 1,117 / 2,052 points in parts 1 to 5; the file
carries no `mouthInside` note, so `bake.py` was run from a scratch copy that reads none; the file in the tree is untouched). The spoken frame: C6.10's curves
at frame 14 baked (`b4482/vince.C6.10.f14.json`), film, 13.3 and 26.3 degrees upright, 1,080 px, with the parts picture.

MEASURED (`cheekpx.placed.txt`, by `b4787/vt80/cheekpx.py`): the placed pair holds 0 px of the hollow's paint outside the opening at 13.3 degrees and 0 px
at 26.3 degrees. The carried base over pair x holds 80 px (12 + 68) and 17 px. So the line on the cheek is not in the game as main holds it; it is in the
base (and, by `b4703`'s box, in VT69 before it) over pair x.
SEEN at 3x (stills/mouth1): the placed pair's cheek has no line where the base's has one; the placed pair is another head (the corner and the lower teeth
stand otherwise), so the two stills are not px for px the same face.

## The ONE mending trial, VT81 (2:32 to 2:47 AM MT, Dec 9). Not named, not placed.

The cause first, from the base's fitted film file alone with the fit's own readers (`cheekread.py`, flesh.py's in_head and wall_out; no draw):
`cheekread.base.film.txt`: in the spoken frame's mix (C6.10 f14: viseme_aa 0.9882 with vince_toothpickBite 1.0) 4 points of the hollow stand outside
the skin, all at the man's left corner (x 58.7..64.4, y -159.9..-117.2 mm in the mix), and 10 of the wall's 432 triangles have 22 places outside; in
viseme_aa alone 0 and 0, in the bite alone 0 and 0, at rest 0 and 0. `cheekread.base.rough.txt`: rough 0 and 0. The fit's sweep (flesh.py sweep_faces)
reads rest, each shape alone, the left-and-right pairs and the recipe's listed faces; no listed face holds the bite. `cheekread.base.film.bite.txt`
(NOT drawn, not touched by the trial): with the bite at 1 the hollow also has points outside in viseme_E (2), FF (2), PP (1), SS (2), TH (2), kk (4)
and jawOpen (4); none in I, O, U, CH, DD, RR, nn, sil.

The ONE change, said before the fit (Report 214): `../vince.VT81.json` = the base's recipe (vince.VT78.json) with the spoken frame's own mix added as
a 12th face (`spokenC610f14`) to the faces the fit sweeps, on film alone (`film.faces` = the 11 faces as they stand, written again, + the one; a
tier's keys replace whole). The tool as it stood for the base (/tmp/vtool). Fitted over pair x (film c7ad6fb5, rough 83483fad) by b4213/fitvin5.sh.

MEASURED, the files (`vt81/`):
- rough sha256 410213fea1b04f6b..., blob 4f9b07b9, 3,143,128 B: byte for byte the base's. Film sha256 3c10c63f9fa2c829..., blob e59c4760, 8,460,216 B.
- `vince.VT81.film.report.json` against the base's: 6 keys of 864 differ, all of the new face: the hollow kept in the head for it, 6 points, farthest
  3.0 mm, into viseme_aa, 0 not brought in; ringsInOrder pushed viseme_aa for it (1.85); points through the flesh in it 0.
- `fitmove.vt78.vt81.film.txt`: every rest place, uv, colour and triangle the same in all parts. Shapes: the hollow in viseme_aa on 11 points, at most
  3.04 mm; the lower row in jawOpen on 61 points, at most 0.051 mm; the upper row in jawOpen 0.0014 mm; the gums in jawOpen 0.0032 mm and viseme_aa
  0.0015 mm. Nothing else.
- `cheekread.vt81.film.txt`: in the spoken frame's mix 0 points outside and 0 places; viseme_aa alone, the bite alone and rest 0.

MEASURED, the draws (film; one job at a time; stills' sha256 in `vt81/stills.sha256.txt`):
- The spoken frame (`cheekpx.vt81.txt`, `partsmove.vt81.spoken.txt`, `hbars.vt81.spoken.txt`): the hollow's paint outside the opening 0 px at 13.3
  degrees (base 80) and 0 px at 26.3 (base 17). The parts stills differ from the base's in 102 px (two pieces, x 803..821, y 563..749) and 33 px
  (three pieces, x 671..680, y 551..644): all were a share of the hollow's paint in the base and are pure skin in the trial. The lit stills differ in
  those px alone (63 and 15 px by over 8, greatest 26 and 22) and in 0 px anywhere else. Inside counts the same as the base's: hollow 14,781 px, red
  over 70 in 187; 3,628 and 58; gums' px 235 and 51.
- The laugh (`hbars.vt81.laugh.txt`): 13.3 degrees: hollow 15,196 px, red over 70 in 2,378, red 85 to 95 in 1,885, the corner boxes 771 and 1,323
  px with 78 and 66 steps: all the base's numbers; gums' px 70 (base 71). The parts stills differ in 8 px (x 567..581, y 681..687, under the lower
  row; none the hollow's paint outside); the lit stills differ at all in 428 px, by over 8 in 0. 26.3 degrees: 3,766 / 626 / 457, gums 14: the
  base's; parts 2 px differ; lit 101 px differ at all, 0 by over 8. The hollow's paint outside the opening: 0 px at both.
- SEEN at 3x (stills/mouth1/b4829_vince_film_spoken_frame_13deg_right_cheek_base_above_vt81_below_lit_and_parts_3x.png): the base has a thin dark
  line on the cheek below the corner and a short one above it; the trial has neither; the skin's own creases stand in both.

BARS (B4829 (4)): 0 px of the hollow's paint outside the opening in the spoken frame on film at 13.3 and 26.3: MET (0 and 0). The laugh's and the
spoken frame's inside counts not worsened: MET (the same; the laugh's gum px 71 to 70). Rough byte for byte: MET. 0 px over 8 outside the mouth's
box at rest: NOT YET DRAWN (from the files: every rest place, uv, colour and triangle is the same and no shape but viseme_aa and jawOpen moves).
