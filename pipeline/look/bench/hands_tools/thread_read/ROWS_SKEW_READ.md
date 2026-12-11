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

## The page read, added 18:55 MT: the wave out, on a page fed from /tmp

A read (B5780 (2)): no bar is called MET on it and no row is moved by it. Named to the lead at 6:40 PM before the
draw. Frame 400, both tiers. On the page alone the seam's three rings (script v 0.188, 0.192, 0.196) are slid along
the arm by what flat_make.py reads from the standing models (each corner's place less the ring at v 0.1860 at the
nearest u, less the ring's mean): up to 1.41 mm (rough right), 2.08 (rough left), 1.50 (film right), 1.91 (film
left). No model is built; the tree stood at ad2d9f1e with 0 changed before and after each tier. The cuff's picture
and the rings' normals are as they stand. Tools: parts3.mjs, flt.sh, skew_read.py, skew_lag.py, skew_gap.py,
skew_tab.py; prints t_flt_*.txt, t_skew_*.txt.

Nulls (MEASURED, both tiers): the same draw twice 0 px; a slide of nothing against as it stands 0 px; this draw's
"as it stands" against the hem parts read's 0 px. The page's corners against the file's, by place along the arm:
within 0.005 mm (the order of corners is the same). The wave out against as it stands: 8,636 px differ on rough,
8,458 on film, in a box about the two cuffs.

The hem's line is found again on each still by one tool (the steepest fall of luma downward within 12 px of the old
line, the median of 9 columns at each of the old line's x), then hem_rows.py --rows on the first, middle and last
three points, W 225.

1. How far the rows' pattern slides against the hem's edge between stretches (skew_lag.py: the red less blue
   across the cuff from 0.040 to 0.200 W in, the first and the last stretch laid over the middle one; no picking of
   tops; "likeness" 1 is the same shape):

   | cuff | stretch against the middle | as it stands | the wave out |
   |---|---|---|---|
   | rough right | first | +0.015 W (likeness 0.89) | -0.002 W (0.90) |
   | film right | first | +0.013 W (0.85) | -0.001 W (0.99) |
   | rough left | last | +0.002 W (0.91) | -0.003 W (0.79) |
   | film left | last | +0.005 W (0.98) | +0.000 W (0.97) |
   | rough right | last (the cuff's outer side) | -0.007 W (0.35) | -0.016 W (0.45) |
   | film right | last (the cuff's outer side) | +0.056 W (0.62) | -0.016 W (0.49) |
   | rough left | first (the cuff's outer side) | +0.005 W (0.69) | -0.007 W (0.57) |
   | film left | first (the cuff's outer side) | +0.011 W (0.67) | +0.006 W (0.50) |

   The copies' four cuffs, by the same tool on this noon's prints: 0.000 to 0.002 W at a likeness of 0.89 to 0.99 on
   all eight.
2. By the tops the tool finds (skew_tab.py; the least top on each stretch), the two stretches of each cuff that are
   not its outer side: as it stands 0.023, 0.020, 0.013, 0.009 W apart (rough right, film right, rough left, film
   left); the wave out 0.002, 0.000, 0.011, 0.004 W apart.
3. The outer stretch of each cuff (the right cuff's last, the left cuff's first) does not keep the pattern's shape
   with the wave in or out: likeness 0.35 to 0.69 as it stands, 0.45 to 0.57 with the wave out. There the tops the
   tool finds lie 0.009 to 0.037 W apart, or one alone is found; on the other stretches of the same stills the first
   and the last top lie 0.064 to 0.098 W apart, and on the copies' twelve stretches 0.063 to 0.081 (skew_gap.py,
   t_skew_gap.txt). Its least top reads 0.122 to 0.153 W in on all eight (as it stands and the wave out), against
   0.084 to 0.109 on the other stretches.
4. Also read on the same lines, as it stands beside the wave out (t_skew_tab.txt; the lines are this tool's, not
   lines400.txt's, so these are not the rows' recorded numbers): the last 3 px rough 0.695 to 0.852 against 0.711
   to 0.942, film 0.631 to 0.785 against 0.701 to 0.801 (moves -0.013 to +0.090 and -0.002 to +0.086); the rim
   moves +0.003 to +0.043 on rough and -0.001 to +0.078 on film; the teeth read 0.095 to 0.182 and 0.088 to 0.183
   with the wave out (moves -0.019 to +0.035), under the 0.273 of (H5n) on every stretch either way.

## What the two reads say together

- MEASURED: on the stretches that keep the pattern's shape (four pairs, both tiers), the rows' slide against the
  hem's edge is 0.002 to 0.015 W as it stands and 0.000 to 0.003 W with the model's wave out; the copies read 0.000
  to 0.002. The wave written on the seam's rings alone is that slide's cause.
- MEASURED: on each cuff's outer stretch the pattern changes its shape, wave in or out: the tops crowd and lie
  further in. The wave is not its cause. What is: UNKNOWN. By thought, not a read: the stretch runs onto the side
  of the cuff as the seat sees it, which is the view (the reach and the camera's place are closed rows).
- MEASURED: with the wave out the last 3 px and the rim move on some stretches by up to 0.090 and 0.078; every
  stretch's last 3 px but one (rough right first, 0.942) still reads under 0.936. The wave is a lesser part of the
  hem's red rows; (H1n) and (H3n) stand NOT MET on ad2d9f1e.
- Not done: no build. Taking the wave out of the seam's rings, or writing it on the cuff's rings too so the rows
  follow, is a change of the hem's form and waits on the lead's word and on bars written first.
