# Why ours' stitch rows run askew of the hem's seen edge: a read by file

Written 18:37 MT, Dec 10, by the hands' builder. A read of the standing models (ad2d9f1e) and of the builder's script, by
file. No draw, no build, no bar moved, no row taken away. Nothing here is called MET.

## What was asked

The stills' read (THREAD_TROUGH_PAGE_READ.md): between two stretches of one cuff ours' first row's place moves 0.007
to 0.023 W; on the copies 0.004 at most. Its cause stood UNKNOWN, with a thought not tried (the view). This read asks
whether the model itself holds the skew: whether the hem's edge rings and the rows lie parallel in the mesh.

## What the files say (MEASURED, by file)

Source: the page's own corners of both tiers, unposed (hemr's dump_film.json, dump_rough.json), and
pipeline/blender/hands/build_hands.py at ad2d9f1e.

1. The hem's edge rings carry a wave along the arm; the rings the rows lie between carry none on the right cuff
   (ring_wave.py, t_ring_wave.txt; ring_steps.py, t_ring_steps.txt).
   - Rings at the script's v 0.1920 and 0.1880 (the hem's edge), against the ring at v 0.1860: the place along the arm
     runs 2.73 to 2.91 mm round the right cuff and 3.40 to 3.67 mm round the left, and crosses its own mean 8 times
     round the ring on every cuff and tier.
   - The rings from v 0.1860 toward the hand: each runs 0.5 to 1.2 mm along the arm on the right cuff (flat), 3.1 to
     5.5 mm on the left (one slow arch, the lip drawn back over the watch).
   - Ring to ring, the step between flat rings is 3.75 to 3.92 mm (film right) and 7.50 to 7.85 mm (rough right): a
     spread of 5 in 100 at most. This is the tool's null: where no wave is written it finds none.
2. The script writes that wave on the seam's rings alone. build_hands.py lines 2082 to 2083: on rings named "seam"
   (v 0.188, 0.192, 0.196) the place along the arm gets sin(4 th + 1.1) x 1.0 mm + cos(7 th) x 0.5 mm. Worked out
   round the ring that is -1.50 to +1.45 mm, a run of 2.95 mm: the 2.73 to 2.91 mm read from the right cuff's
   files. The rings named "cuff", where the rows at v 0.1708 and 0.1451 are painted, get no such term (the "lip"
   at the wrist's end gets its own, a run of 3.05 mm). The rows are lines of one v in the picture, so they lie where
   the flat rings lie.
3. So in the model the way from the hem's edge (v 0.1880) to the first row (v 0.1708) is not one length round the
   cuff (ring_thirds.py, t_ring_thirds.txt): 4.41 to 7.35 mm (film right), 4.42 to 7.78 (film left), 4.48 to 7.39
   (rough right), 4.45 to 8.22 (rough left).
4. What that alone would give the stills' read. For every half of the ring (a window 0.5 wide in u, begun at each
   0.02 of u), cut in three equal stretches of u, the median way in each stretch and the spread of the three:

   | cuff | spread, mm (least, median, greatest over all halves) | of the ring's wide width | of its narrow width |
   |---|---|---|---|
   | film right | 0.26, 0.83, 1.00 | 0.003 to 0.011 | 0.004 to 0.015 |
   | film left | 0.34, 1.05, 1.66 | 0.004 to 0.018 | 0.005 to 0.023 |
   | rough right | 0.43, 0.98, 1.43 | 0.005 to 0.016 | 0.007 to 0.021 |
   | rough left | 0.13, 1.18, 2.21 | 0.001 to 0.024 | 0.002 to 0.031 |

   The ring's widths: 90.7 to 91.2 mm and 66.4 to 71.5 mm (ring_width.py, t_ring_width.txt).
   The null (t_ring_thirds_null.txt): the same sum from the flat ring at v 0.1860 instead of the hem's edge gives
   0.000 to 0.003 of the width on the right cuff and 0.000 to 0.008 on the left.
5. Beside the stills: ours' 0.007 to 0.023 W lies within what the model's wave alone gives (0.001 to 0.031 of the
   ring's width); the copies' 0.004 at most lies at what the flat ring gives.

## What this says and does not say

- MEASURED by file: the model's hem edge is waved by 2.7 to 3.7 mm along the arm and the stitch rows are not; the
  wave is the script's own line, written for the seam's rings alone.
- MEASURED by file: that wave alone is of a size to give the whole of the stills' 0.007 to 0.023 W.
- UNKNOWN: the view's share. Which half of each ring the seat sees at frame 400, and how the view squeezes the three
  stretches, is not read here (it needs the pose and the camera; the widths above are the ring's, not the seen W of
  225 px). The earlier thought (ours seen more end-on) is neither shown nor ruled out by this read.
- UNKNOWN: whether the wave also feeds the hem's other rows. (H5n) the teeth, and the rim's and the last 3 px's
  stretch to stretch spread, are read across the same edge. Not read here.
- The first tool of this read (ring_skew.py, t_ring_skew.txt) walked from the ring at v 0.1920 and printed the way
  along the surface (6.6 to 10.6 mm to the first row); its numbers are kept as they came and are superseded by 1 to 4
  above, which read along the arm from the widest ring.

## What is not done

No build. The seam's wave is not taken out and the rows are not bent to it: either is a change of the hem's form
and waits on the lead's word and on bars written first. No bar is moved. The row "ours' twin rows run askew of the
hem's seen edge" stays red by name with no bar; its cause now reads: the model's wave at the seam, by file; the
view's share UNKNOWN.
