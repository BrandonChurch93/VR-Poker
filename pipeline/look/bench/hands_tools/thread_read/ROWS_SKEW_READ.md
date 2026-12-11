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

## The cuff's outer stretch, added 19:04 MT: the page's own geometry

A read of the page's state on the standing tree (ad2d9f1e, 0 changed before and after), nothing fed, nothing
changed; named to the lead at 6:57 PM before it was run. Frame 400, rough first, film in 6 below. The frame is posed and drawn, then every
corner of both cuffs is placed in the room and in the still by the page's own bones and camera (proj.mjs; the camera
is caught as each cuff is drawn). No bar is called MET on it and no row is moved by it. Tools: proj.mjs, prj.sh,
proj_read.py, proj_thread.py, proj_tab.py, proj_view.py, hem_rise.py; prints t_prj_rough.txt, t_proj_*.txt,
t_hem_rise.txt.

Checks (MEASURED):
- The still drawn with the catching on, and the one after it, against the one before: 0 px, 0 px. The one before
  against the 6:56 read's "as it stands": 0 px. The corners of a second run against the first: 0.0 px.
- The hem's ring at the script's v 0.1920 lands on the hem's recorded line (lines400.txt): -1.6 to +3.0 px on the
  left cuff (median +0.3), -2.8 to +2.6 px on the right (median +0.7). The ring at v 0.1880 lies 3.1 to 9.5 px to the
  hand's side of that line, the ring at v 0.1960 0.6 to 8.2 px to the sleeve's side.
- The rows where the geometry lays them against the thread in the still, on lines square to the hem's seen line at
  each corner of the ring (proj_thread.py): the still's top lies +0.000 to +0.009 W further in than the geometry's
  first row at 18 corners; for the second row +0.000 to +0.011 W at 16 corners and +0.027 W at one (left cuff, x
  946). At one corner the still shows no top at the first row (left, x 946) and at one none at the second (right,
  x 1774).

What it reads (MEASURED, rough, W 225 px):

1. Along each cuff the first row's way from the hem's ring, square to the hem's seen line, where the cuff faces
   the eye by 0.60 or more: 0.087 to 0.103 W (left, 5 corners) and 0.065 to 0.097 W (right, 7 corners); the gap
   between the two rows 0.065 to 0.079 and 0.065 to 0.073 W. On the right cuff it runs 0.088, 0.097, 0.094, 0.076,
   0.065, 0.077, 0.083 from x 1624 to x 1754: the model's wave, as the first part of this file reads it by file.
2. Where the cuff faces the eye by less than 0.60 (the ends of each cuff's seen line; 6 corners left, 3 right):
   the first row lies 0.040 to 0.075 W from the ring. Where both rows are met (6 corners) the gap between them is
   0.035 to 0.073 W, under 0.065 at 3 of them. At the 3 corners nearest the ends (facing 0.31 to 0.36) the first
   row lies 0.040 to 0.047 W in and the line square to the hem leaves the cuff before the second row. The rows
   close on the hem's seen line as the cuff turns to its side.
3. The way from the hem to a row is not squeezed by the view: 2.29 to 2.41 px for each mm of the model along it,
   at every corner (2.25 to 2.28 px per mm across the cuff).
4. How the seat sees the hem's ring (proj_view.py): the eye is 530 mm from the ring's middle; the eye's way meets
   the ring's plane at 24.2 degrees (left) and 23.9 degrees (right), where 0 is edge on. The ring is 89.6 by 70.3
   mm (left) and 89.5 by 65.0 mm (right) as posed and 204 and 202 px wide in the still. Its 15 corners that face
   the eye make a line of 206 and 205 px end to end that rises 46.4 and 38.6 px off the straight way (0.225 and
   0.189 of its length); a flat ring that deep, seen at that angle, rises 32.8 and 29.7 px by the angle alone.
5. The hem's recorded lines, ours beside the copies' (hem_rise.py; no picture opened):

   | line | end to end | rises off the straight way | turns end to end |
   |---|---|---|---|
   | H3 third cuff | 272 px, 0.85 W | 2.1 px, 0.008 of its length | 8 degrees |
   | H3 second cuff | 272 px, 0.86 W | 6.2 px, 0.023 | 5 degrees |
   | H4 third cuff | 291 px, 0.93 W | 10.0 px, 0.034 | 35 degrees |
   | H5 right cuff | 209 px, 0.72 W | 3.2 px, 0.015 | 4 degrees |
   | ours left, frame 400 | 196 px, 0.87 W | 35.9 px, 0.183 | 72 degrees |
   | ours right, frame 400 | 194 px, 0.86 W | 28.6 px, 0.147 | 55 degrees |

6. Film, the same read (added 19:13 MT; t_prj_film.txt, t_proj_*film.txt): the stills 0 px against one another and
   against the 6:56 read's; the ring at v 0.1920 on the recorded line within -3.3 to +5.1 px (left, median +2.5) and
   -3.3 to +2.9 px (right, median +0.7); the still's top +0.000 to +0.015 W further in than the geometry's first row
   at 36 corners (no top at one, right cuff, x 1606) and +0.000 to +0.030 W than the second at 36. Facing 0.60 or
   more: first row 0.084 to 0.102 W (left, 10 corners) and 0.063 to 0.097 W (right, 15), the gap 0.067 to 0.078 and
   0.057 to 0.076 W. Facing under 0.60: first row 0.047 to 0.078 and 0.040 to 0.073 W, the gap 0.038 to 0.075 and
   0.017 to 0.054 W, the second row not met at 5 of 17 corners. The eye's way meets the ring's plane at 23.6
   degrees (left) and 23.9 (right); the ring is 90.0 by 70.3 and 90.0 by 65.6 mm; its facing corners' line rises
   48.8 and 46.5 px (0.240 and 0.238 of its length), 31.8 and 29.8 px by the angle alone.

What it says:
- MEASURED: the rows lie in the still where the model's rings put them, along the whole of each cuff's seen line;
  nothing but the model's wave and the cuff's turn moves them against the hem.
- MEASURED: the copies' hem lines run near straight across 0.72 to 0.93 of the cuff's width (a rise of 0.008 to
  0.034 of their length); ours rise 0.147 to 0.183 of their length over 0.86 to 0.87 of the width, and ours' cuff is
  round (65 to 70 mm deep on 90 wide) and seen 24 degrees off edge on. So ours' line takes in the cuff's turn to
  its side at both ends, where the rows close on the hem; the copies' lines show no such turn.
- By a sum, not a read: a ring of ours' section would rise 0.008 to 0.034 of its length if seen 1 to 5 degrees off
  edge on. Whether the copies' cuffs are that round and seen so, or flatter on the seen side: UNKNOWN (no model of
  theirs).
- UNKNOWN: why the stretch tool's tops read 0.122 to 0.153 W in on the outer stretch and not on the inner end of
  the same line, where the cuff turns as well. Those tops are a read across rows that close on the hem within the
  stretch; they are not the first row's place.
- This touches rows that are closed or red and are not mine to move: the camera's place (closed), the reach (red,
  0.663 m against 0.54), the rest (not moved). Nothing is built and nothing is asked here but that the number be
  known: ours' hem is seen 24 degrees off edge on at frame 400.

## Other frames, and the hem's bars on the facing part, added 19:18 MT

Both by the page's own geometry or by file; no picture was opened for a number and no recorded number was read
again. Tools: `prjf.sh FRAME` (proj.mjs on the rough tier at another frame), `proj_view.py TIER [FRAME]` (mended:
it printed "nan" where every corner of a ring faces the eye; frame 400's numbers print the same as before the
mend), `face_x.py TIER`. Prints: `t_prj_rough_833.txt`, `t_prj_rough_1500.txt`, `t_pv_all.txt`, `t_face_x.txt`.

Checks (MEASURED): at frames 833 and 1500 the still with the reading on and the one after, against the one before:
0 px, 0 px, 0 px, 0 px. Tree at ad2d9f1e with 0 changed before and after each.

1. The right cuff is seen the same way through the take's three frames (rough): at 400, 833 and 1500 the eye is
   531 mm from the hem ring's middle and its way meets the ring's plane at 23.9 degrees each time. The ring is 202,
   187 and 199 px wide in the still, and the line of its corners facing the eye rises 38.6, 36.7 and 38.3 px, which
   is 0.189, 0.188 and 0.189 of its length.
2. The left cuff is not: at 400 the eye is 530 mm away at 24.2 degrees; at 833 it is 805 mm away at 56.0 degrees
   (the ring 116 px wide, all 29 of its corners facing the eye: no one seen line); at 1500 it is 696 mm away at
   50.9 degrees (129 px wide, 27 of 29 corners facing).
3. How far the hem's ring faces the eye along each recorded stretch at frame 400 (1 is square on, 0 side on), beside
   the recorded numbers of the same stretch (as it stands, from the read by parts; nothing read again):

       rough left: the ring is seen from x 915 to 1119; it faces the eye by 0.60 or more from x 940 to 1105 (most 0.94 at x 1035)
          whole  x  923 to 1115: facing 0.25 to 0.94 (median 0.79); 164 of 193 px face by 0.60 or more | recorded: last 3 px 0.757, rim 1.211
          first  x  923 to  978: facing 0.33 to 0.75 (median 0.69);  38 of  56 px face by 0.60 or more | recorded: last 3 px 0.679, rim 1.071
          middle x  978 to 1033: facing 0.75 to 0.93 (median 0.88);  56 of  56 px face by 0.60 or more | recorded: last 3 px 0.721, rim 1.200
          last   x 1060 to 1115: facing 0.25 to 0.93 (median 0.79);  45 of  56 px face by 0.60 or more | recorded: last 3 px 0.801, rim 1.375
       rough right: the ring is seen from x 1599 to 1801; it faces the eye by 0.60 or more from x 1604 to 1784 (most 0.97 at x 1683)
          whole  x 1603 to 1793: facing 0.44 to 0.97 (median 0.89); 179 of 191 px face by 0.60 or more | recorded: last 3 px 0.777, rim 1.232
          first  x 1603 to 1657: facing 0.57 to 0.96 (median 0.89);  53 of  55 px face by 0.60 or more | recorded: last 3 px 0.873, rim 1.327
          middle x 1657 to 1712: facing 0.91 to 0.97 (median 0.96);  56 of  56 px face by 0.60 or more | recorded: last 3 px 0.782, rim 1.218
          last   x 1739 to 1793: facing 0.44 to 0.87 (median 0.76);  45 of  55 px face by 0.60 or more | recorded: last 3 px 0.712, rim 1.074
       film left: the ring is seen from x 914 to 1118; it faces the eye by 0.60 or more from x 936 to 1103 (most 0.95 at x 1022)
          whole  x  923 to 1115: facing 0.11 to 0.95 (median 0.79); 167 of 193 px face by 0.60 or more | recorded: last 3 px 0.709, rim 1.137
          first  x  923 to  978: facing 0.35 to 0.79 (median 0.72);  43 of  56 px face by 0.60 or more | recorded: last 3 px 0.661, rim 1.059
          middle x  978 to 1033: facing 0.70 to 0.95 (median 0.85);  56 of  56 px face by 0.60 or more | recorded: last 3 px 0.673, rim 1.152
          last   x 1060 to 1115: facing 0.11 to 0.92 (median 0.79);  43 of  56 px face by 0.60 or more | recorded: last 3 px 0.724, rim 1.236
       film right: the ring is seen from x 1599 to 1801; it faces the eye by 0.60 or more from x 1606 to 1784 (most 0.97 at x 1682)
          whole  x 1603 to 1793: facing 0.08 to 0.97 (median 0.88); 174 of 191 px face by 0.60 or more | recorded: last 3 px 0.707, rim 1.154
          first  x 1603 to 1657: facing 0.08 to 0.96 (median 0.89);  48 of  55 px face by 0.60 or more | recorded: last 3 px 0.788, rim 1.189
          middle x 1657 to 1712: facing 0.92 to 0.97 (median 0.95);  56 of  56 px face by 0.60 or more | recorded: last 3 px 0.740, rim 1.156
          last   x 1739 to 1793: facing 0.46 to 0.89 (median 0.77);  45 of  55 px face by 0.60 or more | recorded: last 3 px 0.712, rim 1.054

4. The four middle stretches face the eye by 0.70 to 0.97 along their whole length (56 of 56 px each) and their
   recorded last 3 px are 0.673 to 0.782 and their rims 1.152 to 1.218: under (H3n)'s 0.936 and under (H1n)'s
   1.279. So the cuff's turn to its side does not hold the hem's dark or its low rim; the stretches that face the
   eye square carry both.
5. The eight end stretches have 38 to 53 of 55 or 56 px facing by 0.60 or more; their last 3 px are 0.661 to 0.873
   and their rims 1.054 to 1.375. The two highest rims (1.375 rough left last, 1.327 rough right first) are the
   inner ends, where the cuff's own median is lowest (38.6 and 40.5 against 52.6 to 58.0 on the other four rough
   stretches): the rim is read
   over the cuff's median, so a dark cuff raises it.

UNKNOWN: frames other than 400, 833 and 1500; the film tier at 833 and 1500 (the bones and the camera are the
same page's, so the same is STATED, not read); what a tracked hand does.

## Added 20:46 MT: the hem's seen line by sums from the recorded numbers (no draw, no picture opened, nothing measured again)

The row stays red by name, with no bar; nothing here moves it. From point 4 and 5 above (STATED from this page's own
record): the eye's way meets the ring's plane at 23.9 degrees (right) and 24.2 (left) from 531 and 530 mm; a flat
ring that deep seen at that angle rises 29.7 and 32.8 px on lines of 205 and 206 px, which is 0.145 and 0.159 of
the length by the angle alone; the ring stands off its own plane by 1.5 to 3.4 mm at the most.

By sums:
- For the copies' rise of 0.008 to 0.034 of the length, with ours' ring as deep as it is, the eye's way would meet
  the ring's plane at 1.3 to 5.5 degrees (right) and 1.2 to 5.0 (left), in place of 23.9 and 24.2.
- Or, at the angle as it stands, the ring would be 3.6 to 15.3 mm deep (right) and 3.5 to 15.0 (left), in place of
  65.0 and 70.3.
- Where the eye stands against the arm: the foot of the eye's square line onto the arm's axis lies 215 mm (right)
  and 217 mm (left) up the arm from the hem, 485 and 483 mm from the eye. The hem would be seen edge on if it stood
  at that foot; for the copies' rise it would stand within 11 to 46 mm of it (right) and 10 to 42 (left).
- The ring's own wave is not the cause: 1.5 to 3.4 mm off its plane on a ring 90 mm wide.
- Set beside, not proven: the reach row stands at 0.663 m against 0.54, an excess of 123 mm. What part of the 215 mm
  a met reach would take away is UNKNOWN: the reach's own line and the arm's axis are not the same line.

So no form of the hem meets this row. It is the place of the eye against the arm (the camera's place is closed; the
rest is not moved; the reach is red) or the depth of the cuff's ring.

Tried and too weak to rule (`stitch_period.py`, `t_stitch_period.txt`; no picture opened): whether the copies'
cuffs are as round as ours, by the stitches' length along a row in each third of the recorded stretch. On ours (the
control, known round) the stitch by colour reads 8.7 to 10.1 px in the middle third and 7.4 to 8.5 px in the end
thirds (self-likeness 0.18 to 0.64). On the copies the first peak is unsteady (2.6 to 21.2 px, self-likeness 0.10 to
0.45): their stitches are not even enough for this measure. Whether the copies' cuffs are round and seen nearer edge
on, or flatter, stays UNKNOWN.
