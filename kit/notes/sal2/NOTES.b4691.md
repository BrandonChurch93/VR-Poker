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

## Added 11:25 PM MT by the clock: the new kind from the row's 13 eyes

- `b4691.draw24.mjs.txt` now also writes, with `OUTGEOM=1`, the cloth's whole state after the form
  (`<tier>.geom.json`: every attribute, the morphs, the index, the list of wing points);
  `b4691.geom.sh.txt` runs it for both tiers.
- `b4691.zz.wingeyes.test.ts.txt`: a scratch copy of `tests/scene.sal.collar-wing-eyes.test.ts` that puts
  that cloth into the man built in Node (`GEOMIN_ROUGH`, `GEOMIN_FILM`) and reads the row's own bars from
  its 13 eyes. Copied into `tests/` as `zz.wingeyes.test.ts` for the run and removed after; never committed
  as a test. The points outside the wings stand 0.8 um at most off this build's.
- `b4691.w4.13eyes.print.txt`: its print for the form W4: 4 rows, the two of B4153 pass (run 0.30 / 0.24,
  count 0.02), the two of B4614 red. Rough: run short on the right at 3 eyes (0.407 to 0.446 against 0.46),
  width 0.183 to 0.204, gap 93 to 550 px at 13 eyes, step over the bar at 3 eyes (10, 11, 16.5 px), pale 13
  to 93 px at 13. Film: run short on the right at 3 eyes (0.402 to 0.457), width under 0.177 at 4 eyes
  (0.173 to 0.176), gap 106 to 513 px at 13, step over the bar at 5 eyes (6.5, 7, 10, 10.5, 41 px), pale 15
  to 136 px at 13. At the close eye the Node read and the page's part masks agree (run and width alike to
  0.002 W, gap 486 against 489 px, pale 74 against 75 px).
- A fault in `b4691.trial.bars.print.txt`: its lines for A from the seat (`A_rough_seat`, `A_film_seat`) are
  unsound: those draws' wing mask holds a close eye's px count (12334, 11881). The row's own print
  (`b4691.bars.red3.print.txt`) is the read of A from the seat.

## Added 11:29 PM MT by the clock: what stands in the gap px and the pale px of W, by part

`b4691.zz.wingeyes.test.ts.txt` now also tallies, over the 13 eyes, each gap px and each pale px by the
mesh nearest the eye there (for the cloth mesh, by its island); `b4691.eyes.sh.txt` runs it;
`b4691.w4.13eyes.parts.print.txt` is the print for W4.

- Gap px, rough, 3817 over 13 eyes: sal_jacket 3096; body cloth in the wings' paint 422 (islands of 30, 28
  and 187 points); body pieces not in that paint 299 (islands of 110 and 104 points).
- Gap px, film, 3979 over 13 eyes: sal_jacket 1881; sal_waistcoat 1266; the shirt's ring island of 656
  points 824; sal_tie 8.
- Pale px, rough, 796: the two level pieces of 30 and 28 points at file height 1.063 to 1.075 (436 + 296)
  and an island of 187 points at x -0.125 to 0.125, y 1.011 to 1.091 (64).
- Pale px, film, 1032: all on the shirt's ring island of 656 points (file height 1.063 to 1.092).
