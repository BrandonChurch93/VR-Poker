# Sal's second builder: the wing-widening trial of B4614 / B4691 (Dec 8, written 11:17 PM MT by the clock)

Scripts and prints that stood only on the builder's machine (B3599). None is in src; none draws for the
game. Files are in `kit/notes/sal2/scratch/` under the prefix `b4691.`. No sheet key is in this commit.

- `b4691.draw24.mjs.txt`: the draw tool (draw23 + `"normals":"leaf"`: the wings' triangles grouped into
  leaves over edges whose facings in the file stand under 45 degrees apart, a normal per point and leaf,
  6 rounds of the neighbours' mean inside a leaf, none across; `ox`: an extra outward move of the wing's
  points, `d * sm((|x|-a)/(b-a)) * sm((y-y0)/(y1-y0)) * (1 - sm((y-t0)/(t1-t0)))`). It prints at every
  draw the largest move of the head's points between the fitting and the still (B4547) and leaves with
  exit 3 over 0.1 mm.
- `b4691.form.W4.json.txt`: the form of the sheet's new kind (the taller form U of sheet m354 with
  `ox.d` 0.033 m and normals by leaf). `b4691.one.sh.txt`, `b4691.four.sh.txt`: one draw, four draws, one
  at a time with 10 s between.
- `b4691.bars.py.txt`: the bars of `tests/scene.sal.collar-wing-eyes.test.ts` read on the draw tool's part
  masks (the page's still, 2 eyes: close and the seat). It is NOT the row: the row reads 13 eyes in a Node
  depth picture, and the form is not in src, so the 11 other eyes of the form are UNKNOWN.
- `b4691.trial.bars.print.txt`: its print on the trial draws w1 to w4, on A (as it stands) and on U.
  In the page's still the cigar covers the top of the wing on the viewer's right; w1 and w2 (no taper of
  the outward move at the top) show specks of wing through the coat's collar there, read as steps of 52
  to 62 px; w3 and w4 taper the move to nothing over file height 1.045 to 1.078.
- `b4691.sheet7.py.txt`: the sheet by lot (A, U, the new kind; 4 rows). The key file it writes is not here.
- `b4691.bars.red3.print.txt`: the row file on the tree as it stands after B4696: 4 rows, 4 red.
