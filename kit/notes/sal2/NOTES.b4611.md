# Sal's second builder: tools and prints up to B4611 (Dec 8, written 9:33 PM MT by the clock; the first state of this line said 9:35 PM, a time not read from the clock)

Tools, scripts and prints that stood only on the builder's machine (B3599). None is in src; none draws for
the game. Files are in `kit/notes/sal2/scratch/` under the prefix `b4611.`. No sheet key is in this commit
(the sheet scripts draw their order by `secrets.SystemRandom` and write it beside the sheet, not here).

## The draw tool (collar forms, never in src)

- `b4611.form.draw20.mjs` to `b4611.form.draw23.mjs`: the draw tool's four last states. draw23 is the one in
  use: it sets the still FIRST and fits the form in the still's pose, prints at every draw the largest move of
  the head's points between the fitting and the still, and exits 3 over 0.1 mm (B4547).
  `FORM='<json>' SEAT=<""|1> [PARTS=...] node draw23.mjs <outdir> <rough|film>`.
- Forms: U = `{"dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115,"stop":{"eyes":[[0,1.25,0.9],[0,1.2,0.9]],"h":0.436,"clear":0.002,"close":0.004,"cut":true,"edge":0.004,"rounds":3}}`;
  V = U with `"normals":"file"`; A = no form.
- Readers: `b4611.form.neck.py`, `b4611.form.over.py`, `b4611.u2.px.py`, `b4611.teeth.px2.py`,
  `b4611.teeth.parts.py`; chains `b4611.u2.chain5.sh`, `b4611.u2.chain6.sh`, `b4611.teeth.chain7.sh`;
  sheets `b4611.u2.sheet5.py` (m347), `b4611.teeth.sheet6.py` (m354).

## Two faults of the draw tool, found and said (STATED to the lead as they were found)

1. Whole-mesh normals: an early state made the normals again over the whole body mesh, not the wings alone,
   so a cell differed from "as it stands" away from the collar. From draw21 on only the form's points are
   made again; the readers' count "px over 8 away from the collar" is 0 in all pairs of m354.
2. Fitting before the still's pose: up to draw22 the form was fitted to the head as it stood before the
   still's frame was set, so the head had moved between the fitting and the picture (sheets m332 and m347:
   pose UNKNOWN / faulty; m347 decides nothing by B4569). draw23 fits in the still's pose and prints the move.

## Prints

- B4379 (2), fold.1's left hold on two tracks: `b4611.fold.clip.py` (the two body files' clip, channel by
  channel), `b4611.fold.hist.py`, `b4611.fold.why.mts` and its print `b4611.fold.why.print.txt`:
  film and rough differ in sal.action.fold.1 in 2 of 41 channels (upper_arm_L, forearm_L rotation), keys 3
  to 9 of 11; the hold differs at 22 of 33 steps, most 9.98 mm at step 25. Written by c77db17fd
  (tools/sal_mend_fold_glass.mjs, each tier steered by its own skinned left-hand points to 15 mm).
- B4454, the dark px under the chin on rough: `b4611.slit.slit.mts` (reads id, paint, depth, wing, bind,
  normal and flat passes of the still's pose into a one-sample target), readers `b4611.slit.read.py`,
  `read2.py`, `normals.py`, `nhist.py`, chain `b4611.slit.chain.sh`; prints `b4611.slit.rough.print.txt`
  and `b4611.slit.nhist.print.txt`: 36 px, all front faces of the collar's two wings, 7 triangles, five
  points (5602, 5636, 5669, 6620, 6687) whose stored normal points down, since 40af3526e. The row is
  `tests/scene.sal.collar-fold-dark.browser.test.ts` (expected fail by name, B4611).
- `b4611.salset.b931own5.perfile.txt`: the Sal set per file on 49c6e2735 (96 files; 458 rows: 437 passed,
  13 expected fail, 8 red by name).

## Sheet m354 (two readers, w1 and x1), as ruled by B4614

Nothing lands, neither U nor V. As it stands is farthest in every row; neither taller kind is near the copy
(a strip 0.06 to 0.09 W wide half way up against the copy's 0.18 to 0.19 W; a gap of 1 to 3 px showing the
coat; steps of 9 to 26 px at a small white square; the run short; the cloth flatter and lighter). Normals made
again stand in facets on rough; the file's own shade softer. Next after the fold.1 mend: bars from the two
answer files, then one change (the wing widened toward 0.18 W, normals smooth inside each leaf and split
between the leaves), film and rough, a sheet by lot; before it a print by part of the white square and of
the orange-red line at the chin.
