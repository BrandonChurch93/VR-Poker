# The hem's rim and its last 3 px: a read on pages fed from /tmp (Dec 10, written 10:42 MT)

By hands_unit_twentyfive. Tree: ad2d9f1ee8b7127a2991735405909344eecc3fc0, 0 files changed before and after every
draw (each log ends "exit 0 changed 0"). No build is made. Every picture a page drew here was fed from /tmp, so by
B5780 (2) this is a read: no bar is called MET on it and no row is moved by it. The hem's rows (H1n) and (H3n)
stay NOT MET by name on ad2d9f1e. The hem's lip trial of Dec 9 had its last draw (B5251 (3)); a build of any form
below would be a new trial and waits on the lead's word.

Every number below is MEASURED by me today unless it says STATED or UNKNOWN.

## Red first

1. The left cuff's dark line under the hem thins with every lip form read. The bars read the right cuff alone
   ("our left cuff [is] not read", BARS.md), so no bar sees it. On one line set by hand along the left hem
   (7 points, W 111 px): shade under the hem as it stands 0.751 rough, 0.869 film; with a lip 0.891 rough
   (u_06, u_08), 0.960 to 0.970 film (four forms). 1.0 would be no line at all.
2. The one switch found that brings the left line back takes the right cuff out of its own bar: the shade made
   wider down the sleeve (0.0045 to 0.0080 of v) reads left 0.710 but right shade 0.305 to 0.320 against
   0.360 to 0.574. At 0.0060: left 0.799, right 0.371 to 0.408 (inside, near the floor). A darker shade (mix 0.97)
   reads left 0.869 and takes the picture's own shade to 0.46 against the test's floor of 0.5 (by my port of the
   test's sums; the test was not run).
3. One form reads every row inside on all four lines on both tiers, and it sits at a bar's end: u_08_30_18_18,
   rough last 3 px 1.100, 1.168, 1.165, 1.148 against 0.936 to 1.168. It was tuned to four lines of one cuff at
   one frame and one seed. That is a fit to the read, not a mend, until a build of its own is read.
4. The lip changes more rows of the cloth's picture than the Dec 9 words (H6) allow ("rough rows 652 to 655,
   film rows 824 to 831"): rough rows 650 to 660 differ (about 4,100 texels of columns 720 to 1263), film rows
   817 to 842 (about 15,200 texels). Rows outside the lip's own differ because the old rim is taken out.
5. Other frames, other seeds, the copies' other cuffs: not read. UNKNOWN.

## The bars (hem2/BARS.md, written before, not moved)

Right cuff, four lines; a bar holds on a tier only when all four lines read inside.
(H1n) rim 1.279 to 1.403. (H2n) rim's width over W 0.026 to 0.034. (H3n) last 3 px 0.936 to 1.168.
(H4n) shade 0.360 to 0.574, its width 0.019 to 0.029. (H5n) teeth 0.273 at most.

## As it stands (frame 833, seed 1987, 2720x1530)

| tier | rim | width | last 3 px | shade | teeth | rim at |
| --- | --- | --- | --- | --- | --- | --- |
| rough | 1.215, 1.233, 1.224, 1.215 | 0.029 to 0.031 | 0.790, 0.753, 0.780, 0.776 | 0.385 to 0.410 | 0.176 to 0.184 | 9 to 10 px inside |
| film | 1.135, 1.177, 1.162, 1.152 | 0.027 to 0.031 | 0.773, 0.767, 0.769, 0.781 | 0.395 to 0.416 | 0.145 to 0.161 | 9 to 10 px inside |

Rim and last 3 px read outside on 4 of 4 lines on both tiers. A null swap (the standing pictures fed from /tmp)
and a still after every swap is taken back both read 0 px against the still as it stands, on both tiers.

Why: across the hem on line 1 (rough) our cloth falls from 59 at 9 px inside to 20 at 2.5 px outside, over about
10 px; the /tmp copies of the approved pictures fall in 2 px (H3 131 to 39, H4 126 to 54). The bright rim sits
9 to 10 px inside the edge and the step's face (v 0.192 to 0.196) is dark; the last 3 px read that face.

## The switch (hem_switches.patch over pipeline/blender/hands/build_hands.py; mk_src.py makes it)

Environment switches only, in a copy of the source under /tmp: HANDS_HEM_RIM (the old gaussian rim's gain; 0
takes it out), HANDS_HEM_LIP ("v:mix,..." straight lines between knots, a lightening of the cloth by v),
HANDS_HEM_SHADE_W / _MIX / _OF. With no switch set the copy writes the standing pictures byte for byte
(24a31fdd3d8d, 6bd99fa349d1, a88bb824714b).

A form's name u_Z_A_B_C: the old rim out; the lip's mix 0.Z on v 0.1880 to 0.1900, 0.A on 0.1900 to 0.1920,
0.B on 0.1920 to 0.1940, 0.C on 0.1940 to 0.1960. On rough those are the sheet's rows 655, 654, 653, 652.

## Forms read on rough (43 in all; tables t1.txt to t5.txt)

- The Dec 9 trial's form on today's tree: rim 1.403 to 1.426, width 0.047 to 0.051, last 3 px 1.284 to 1.351.
  Three rows outside.
- The old rim out and a flat lip of 0.25 from v 0.190: last 3 px alone outside (1.175 to 1.256).
- Every row inside on all four lines:

| form | rim | width | last 3 px | shade |
| --- | --- | --- | --- | --- |
| u_04_28_18_18 | 1.296, 1.317, 1.312, 1.318 | 0.029 | 1.099, 1.141, 1.158, 1.153 | 0.461 to 0.469 |
| u_06_28_18_18 | 1.302, 1.333, 1.310, 1.325 | 0.029 to 0.031 | 1.092, 1.155, 1.098, 1.145 | 0.458 to 0.477 |
| u_08_28_18_18 (drawn twice, same numbers) | 1.317, 1.362, 1.327, 1.343 | 0.029 to 0.033 | 1.106, 1.136, 1.110, 1.144 | 0.446 to 0.475 |
| u_08_28_16_16 | 1.334, 1.355, 1.320, 1.345 | 0.031 | 1.156, 1.112, 1.081, 1.097 | 0.451 to 0.472 |
| u_08_30_18_18 | 1.344, 1.379, 1.364, 1.361 | 0.029 to 0.033 | 1.100, 1.168, 1.165, 1.148 | 0.449 to 0.491 |

- Beside them, each outside by one step: u_00 width under on 2 of 4 lines (0.024); u_10_28_18_18 and
  u_08_26_18_18 width over on 1 of 4 (0.036); u_12_28_18_18 width over on 2 of 4; u_08_28_18_15, u_08_28_20_16
  and u_08_28_20_20 last 3 px over on 1 or 2 lines. The width is read in half px steps (the bar is 6.0 to 7.5 px),
  so one half px decides a line.

## Forms read on film (seven; tables tf.txt, tf2.txt)

| form | rim | width | last 3 px | shade | outside |
| --- | --- | --- | --- | --- | --- |
| u_00_28_18_18 | 1.214, 1.241, 1.234, 1.202 | 0.022 to 0.024 | 1.044 to 1.056 | 0.439 to 0.450 | rim, width |
| u_08_28_18_18 | 1.275, 1.303, 1.295, 1.282 | 0.027 to 0.029 | 1.057 to 1.091 | 0.445 to 0.470 | rim on line 1 by 0.004 |
| u_08_30_18_18 | 1.285, 1.327, 1.310, 1.299 | 0.029 to 0.031 | 1.055, 1.093, 1.101, 1.045 | 0.425 to 0.465 | none |
| u_10_28_18_18 | 1.296, 1.315, 1.313, 1.298 | 0.027 to 0.031 | 1.050 to 1.058 | 0.437 to 0.463 | none |
| u_12_28_18_18 | 1.295, 1.341, 1.349, 1.314 | 0.029 to 0.031 | 1.063 to 1.093 | 0.458 to 0.478 | none |
| u_12_30_18_18 | 1.329, 1.349, 1.351, 1.337 | 0.029 to 0.031 | 1.046 to 1.079 | 0.447 to 0.465 | none |
| u_14_28_18_18 | 1.322, 1.359, 1.355, 1.342 | 0.031 | 1.043 to 1.086 | 0.456 to 0.469 | none |

Inside on both tiers with one form by v: u_08_30_18_18 alone of those read on both. u_10 and u_12 are inside on
film and over on rough's width; u_08_28 is inside on rough and under on film's rim by 0.004 on one line.

## The left cuff (no bar; one line by hand, W 111 px)

| | rim | last 3 px | shade under the hem |
| --- | --- | --- | --- |
| rough, as it stands | 1.017 | 0.961 | 0.751 |
| rough, u_06_28_18_18 | 1.036 | 1.003 | 0.891 |
| rough, lip + shade's width 0.0060 | 1.043 | 0.979 | 0.799 |
| rough, lip + shade's width 0.0080 | 1.034 | 0.964 | 0.710 (right shade 0.305 to 0.320, outside) |
| rough, lip + shade's mix 0.97 | 1.037 | 1.002 | 0.869 |
| rough, lip + shade's start 0.50 | 1.047 | 1.008 | 0.872 |
| film, as it stands | 1.001 | 0.960 | 0.869 |
| film, u_08_30_18_18 | 0.997 | 0.953 | 0.970 |
| film, u_10 / u_12_30 / u_14 | 0.997 to 0.998 | 0.953 to 0.956 | 0.960 to 0.963 |

The left cuff shows no bright rim on either tier, as it stands or with a lip (0.997 to 1.059). What the left cuff
of H5 reads on the same sums is UNKNOWN: not read.

## What a form changes

- px that differ by a step over 8 of 255 between the still as it stands and a form: about 2,200 to 2,260
  (rough u_08_28_18_18: 651 at the left hem, box x 1186 to 1297, y 759 to 830; 1,605 at the right hem, box
  x 1498 to 1685, y 1119 to 1205); the greatest step 46 rough, 35 film. Nothing outside the two hems.
- The pictures: rough_sheet_colour 541,548 to 541,552 B against 541,694; film denim_color 1,130,814 to
  1,130,889 B against 1,131,657; the normal and ORM pictures byte for byte the same.
- The test's sums (tests/hands.cuff-hem-edge.test.ts) by my port in hemtest.py, on the forms' pictures:
  patches 0.018 rough / 0.015 film (0.035 at most), ribs 0.34 / 0.35 (0.6 at most), shade 0.53 / 0.55
  (0.5 to 0.74), darkest at v 0.1963 / 0.1968 (0.196 to 0.204), face 1.27 to 1.28 / 1.40 of the cuff (0.85 at
  least). STATED as my port: the test itself was not run on any form.

## UNKNOWN

- A build's own read on either tier, and every test on a build.
- Frames other than 833, seeds other than 1987.
- The left cuff of H5 and the other cuffs of the copies on these sums.
- How any form reads against H3 to H5 by eye: no sheet was made and no reader has seen one.

## The film page's other reads (the band and the creases, since the 09:33 mail)

- The band on a film page fed from /tmp (the colour picture alone, seed 0, frame 833; tabf.txt). The four
  numbers are F1 to F4, then the band. Null = as it stands = after all is taken back, 0 px.
  As it stands: right 11.9, 10.2, 0.28, 0.26; band 5.8 | left 53.3, 8.6, 0.53, 0.28; band 2.4.
  Form 14, 12, 6: right 12.5, 9.7, 0.34, 0.27; band 2.5 | left 65.9, 8.0, 0.66, 0.32; band 1.3.
  Form 8, 20, 0: right 88.6, 8.9, 0.69, 0.26; band 1.1 | left 84.8, 8.7, 0.76, 0.31; band 2.5 (the left is over
  2.3 on film where rough read 1.4).
- Creases in the film's normal picture, by sums outside Blender: denim_normal 1,104,463 B at a quarter of the
  probe's depth, 1,241,143 at half, 1,350,964 at 1, 1,444,653 at 2, 1,522,249 at the tilt equal to rough's depth
  2, against the test's most of 1,100,000 (hands.denim-weave): over at every depth read. Standing: 417,484 B.
  Rough: 401,092 B standing; 692,669 at depth 1, 702,441 at 1.5, 708,947 at 2, 717,692 at 3, against 700,000.
- So creases in the normal picture at the depth that moved rough's rows do not fit the film's byte bar at all,
  and fit rough's only under depth 1.5. No bar is moved; this is said, not asked.

## Files

hem_switches.patch, mk_src.py, hemtab.py, hemtest.py, where.py, rowsdiff.py, rows2.py, h1.sh to h5.sh, hf.sh,
hf2.sh, t1.txt to t5.txt, tf.txt, tf2.txt, s5.txt; for the film page: page_draw_film.mjs, film.sh, tilt.py,
tabf.txt, lean_build_f.patch. No picture is in this folder.

## Added 10:54 MT: another frame, and the copies' other cuffs (nothing above is taken away)

All MEASURED by me; pages fed from /tmp and /tmp copies; a read (B5780 (2)); no bar is called MET and none is moved.

### Red first: the fit does not carry to frame 400

Frame 400 of the same take (both hands at rest), rough, both cuffs, three lines each (the middle of where two stills
differ, and 4 px above and below), W 225 by hand. The bars' own words name frame 833 and the right cuff, so this is
beside the bars, not on them (t6_400.txt, f400.py, h6.sh). Null and the still after all is put back: 0 px.

| still | cuff | rim | width | last 3 px | shade | outside |
|---|---|---|---|---|---|---|
| as it stands | left | 1.206, 1.211, 1.177 | 0.029 to 0.031 | 0.758, 0.757, 0.730 | 0.301, 0.308, 0.309 | rim, last 3 px, shade |
| as it stands | right | 1.232, 1.232, 1.244 | 0.027 to 0.029 | 0.777, 0.777, 0.790 | 0.293, 0.296, 0.292 | rim, last 3 px, shade |
| u_08_30_18_18 | left | 1.397, 1.381, 1.381 | 0.022 to 0.024 | 1.065, 1.087, 1.061 | 0.335, 0.327, 0.341 | width, shade |
| u_08_30_18_18 | right | 1.422, 1.425, 1.440 | 0.024 to 0.029 | 1.172, 1.161, 1.174 | 0.309, 0.321, 0.312 | rim (over), width, last 3 px (over on 2 of 3), shade |
| u_06_28_18_18 | left | 1.362, 1.338, 1.352 | 0.022 to 0.024 | 1.059, 1.072, 1.052 | 0.333, 0.330, 0.336 | width, shade |
| u_06_28_18_18 | right | 1.385, 1.394, 1.400 | 0.024 to 0.027 | 1.164, 1.164, 1.165 | 0.314, 0.317, 0.314 | width (1 of 3), shade |

- The one form that read inside on both tiers at frame 833 (u_08_30_18_18) reads the right cuff's rim over the
  bar at frame 400 (1.422 to 1.440 against 1.403) and its last 3 px over on 2 of 3 lines. It was a fit to one
  frame. u_06_28_18_18 keeps rim and last 3 px inside on the right cuff's lines at frame 833 and on both cuffs' lines at
  frame 400, on rough; on film it was not read at either frame.
- As it stands the shade under the hem reads 0.292 to 0.309 at frame 400, under the bar's 0.360, on both cuffs:
  the row that "has to HOLD" holds at frame 833 and not at this frame, before any form. With a lip it reads 0.309
  to 0.341, nearer the bar and still under it.
- The width over W hangs on W, which is by hand here: 0.022 at W 225 is 5 px.
- Frame 1500 was drawn (as it stands, the two forms, null 0 px; 2,676 px differ by a step over 8, greatest 52) and
  is not read: the lines along its hems are not set.

### The copies' other cuffs (the bars' page says they are not read)

By the bars' own tools (find.py for the line, hem_bars.py for the read), on the /tmp copies. The control: the
three cuffs of H3 and H4 that the bars read, from hem_places.txt itself, read again to the last place (rim 1.354,
1.403, 1.307; last 3 px 1.083, 1.164, 1.168; shade 0.403, 0.414, 0.574). W for the six below is held at 316 px
(the bars' page has 313 to 319); H5's left cuff has its line by hand (10 points) and W 290 by hand, as H5's
right cuff has (t_copies.txt, copies2.py).

| cuff | rim | width | last 3 px | shade | its width | teeth |
|---|---|---|---|---|---|---|
| H3 first | 1.340 | 0.025 | 1.141 | 0.379 | 0.021 | 0.186 |
| H3 fourth | 1.365 | 0.024 | 1.107 | 0.399 | 0.022 | 0.213 |
| H3 fifth | 1.328 | 0.025 | 1.129 | 0.405 | 0.021 | 0.189 |
| H4 second | 1.393 | 0.030 | 1.214 | 0.526 | 0.021 | 0.165 |
| H4 fourth | 1.390 | 0.027 | 1.179 | 0.508 | 0.021 | 0.147 |
| H4 fifth | 1.365 | 0.027 | 1.244 | 0.592 | 0.022 | 0.166 |
| H5 left (W 290) | 1.267 | 0.028 | 1.001 | 0.257 | 0.028 | 0.196 |

- H5's left cuff with the line 5 px to either side: rim 1.243, 1.258; last 3 px 1.003, 0.997; shade 0.256,
  0.253. With W 260 and 320: rim 1.315, 1.243; last 3 px 1.040, 0.983; shade 0.256, 0.258.
- Over the eleven cuffs of the three copies the five numbers span: rim 1.267 to 1.403; width 0.024 to 0.034; last
  3 px 0.936 to 1.244; shade 0.257 to 0.592; teeth 0.147 to 0.273. The bars stand on four of them. Seven of the
  eleven read outside one bar or another (H3 first, fourth and fifth on width; H4 second, fourth and fifth on last
  3 px, the fifth on shade too; H5 left on rim and shade). I ask no bar moved; I say what the copies read.
- H5's left cuff has the deepest dark line under the hem of the eleven (0.257). Ours at frame 833: 0.751 rough,
  0.869 film as it stands, 0.891 and 0.960 to 0.970 with a lip. The views are not alike (H5's left is seen along
  the forearm at W 290; ours is a small cuff seen end on at W 111), and no frame of the take shows our left cuff
  as H5 shows its own ((LC1)). At frame 400, where our left cuff is seen at W 225, its shade reads 0.301 to 0.309.

## Added 11:09 MT: frame 1500 on rough, frame 400 on film, and the sleeves at frame 400 (nothing above is taken away)

All MEASURED by me; pages fed from /tmp; a read (B5780 (2)); beside the bars (their words name frame 833 and the
right cuff). Three lines a cuff; W by hand: 225, and 125 for the small left cuff of frame 1500. Null and the still
after all is put back: 0 px each time (t6_1500.txt, tf3_400.txt, fN.py, hf3.sh).

| frame, tier | still | cuff | rim | width | last 3 px | shade |
|---|---|---|---|---|---|---|
| 1500, rough | as it stands | right | 1.224, 1.250, 1.246 | 0.029 to 0.031 | 0.794, 0.781, 0.807 | 0.304, 0.312, 0.314 |
| 1500, rough | u_08_30_18_18 | right | 1.441, 1.433, 1.432 | 0.024 to 0.027 | 1.182, 1.170, 1.165 | 0.333, 0.322, 0.326 |
| 1500, rough | u_06_28_18_18 | right | 1.399, 1.393, 1.398 | 0.022 to 0.027 | 1.167, 1.154, 1.167 | 0.332, 0.325, 0.322 |
| 1500, rough | as it stands | left (W 125) | 1.009, 1.004, 0.997 | 0.000 to 0.004 | 0.889, 0.954, 0.897 | 0.646, 0.662, 0.686 |
| 1500, rough | u_08_30_18_18 | left (W 125) | 0.991, 0.990, 0.991 | 0 | 0.924, 0.919, 0.915 | 0.757, 0.770, 0.812 |
| 1500, rough | u_06_28_18_18 | left (W 125) | 0.990, 0.986, 0.992 | 0 | 0.919, 0.908, 0.902 | 0.760, 0.781, 0.826 |
| 400, film | as it stands | left | 1.141, 1.137, 1.137 | 0.031 to 0.033 | 0.712, 0.709, 0.711 | 0.365, 0.354, 0.350 |
| 400, film | as it stands | right | 1.158, 1.154, 1.155 | 0.024 to 0.027 | 0.712, 0.707, 0.740 | 0.327, 0.325, 0.322 |
| 400, film | u_08_30_18_18 | left | 1.321, 1.320, 1.324 | 0.022 to 0.024 | 1.019, 0.998, 1.007 | 0.383, 0.383, 0.385 |
| 400, film | u_08_30_18_18 | right | 1.398, 1.380, 1.393 | 0.022 to 0.024 | 1.091, 1.039, 1.040 | 0.347, 0.343, 0.347 |
| 400, film | u_06_28_18_18 | left | 1.278, 1.289, 1.290 | 0.022 to 0.024 | 1.001, 1.045, 1.046 | 0.387, 0.370, 0.375 |
| 400, film | u_06_28_18_18 | right | 1.358, 1.356, 1.356 | 0.022 to 0.024 | 1.083, 1.036, 1.031 | 0.348, 0.347, 0.343 |

Red first:
- No one form by v reads the rim inside on the right cuff on both tiers at all three frames. u_08_30_18_18: over
  on rough at frames 400 and 1500 (1.422 to 1.441). u_06_28_18_18: inside on rough at the three frames (1.302 to
  1.400; at frame 1500 within 0.010 of the bar's end, less than the line's own swing of 0.042) and on film at
  frame 400 on the right (1.356 to 1.358), 1 of 3 lines under on the left by 0.001; on film at frame 833 it was
  not read. The tiers read 0.03 to 0.08 apart on the same form, as the Dec 9 trial's two values say they would.
- The small left cuff of frame 1500 (W 125) reads as that of frame 833 does: no rim (0.986 to 1.009) and the dark
  line under the hem thinner with a lip (0.646 to 0.686 as it stands, 0.757 to 0.826 with one).
- As it stands the right cuff's shade reads under 0.360 at frames 400 and 1500 on rough (0.292 to 0.314) and at
  frame 400 on film (0.322 to 0.327). A lip lifts it by 0.02 to 0.03 and on the
  right cuff it stays under; the left cuff on film at frame 400 comes inside with one (0.370 to 0.387).
- The rim's width reads under 0.026 with every lip at frames 400 and 1500 (0.022 to 0.027, 5 to 6 px at W 225); W
  is by hand, and at W 205 the same px read 0.024 to 0.029.

### The sleeves at frame 400 as it stands (the band's rows, beside the bars; t_band400.txt)

By the bars' own tool (fold_way_b.py), the body taken two ways (by the cloth's colour past the hem's line; by an
outline by hand). The four numbers are F1, F3, F2, F4 as the tool prints them, then the band.

| tier | sleeve | the body by colour | the outline by hand |
|---|---|---|---|
| rough | right | 3.3, 10.3, 0.25, 0.28; band 3.8 | 6.2, 12.2, 0.12, 0.42; band 7.8 |
| rough | left | 4.5, 10.4, 0.21, 0.28; band 7.5 | 11.0, 8.5, 0.31, 0.31; band 5.1 |
| film | right | 3.3, 10.7, 0.25, 0.26; band 7.0 | 2.0, 13.4, 0.10, 0.41; band 8.6 |
| film | left | 2.2, 10.6, 0.23, 0.27; band 7.2 | 4.5, 8.7, 0.28, 0.26; band 5.0 |

- The band reads over 2.3 on both sleeves, both tiers, by either outline (3.8 to 8.6). F1 (2.0 to 11.0 against
  51.9 to 63.8) and F2 (0.10 to 0.31 against 0.54 to 0.68) read far outside by either outline.
- The read swings with the outline (the right band 3.8 against 7.8 on rough): F3, F4 and the band's own size at
  this frame are not held to a place. My outlines by hand are rough; the left one's W reads 173 against 228.

## Added 11:11 MT: where the rim lies in from the hem's edge (place.py, t_place.txt; nothing above is taken away)

MEASURED by the bars' own tool (hem_bars.py), one line a cuff; W by hand on ours (225) and on H5 (290).

| cuffs | the rim's peak lies in from the edge | the shade's dip lies out from the edge |
|---|---|---|
| the copies' eleven (H3, H4, H5) | 2.7 to 9.5 px = 0.009 to 0.033 of W; nine of eleven 0.009 to 0.021; H5's two 0.029 and 0.033 | 1.5 to 3.0 px = 0.005 to 0.010 of W |
| ours as it stands, frames 400 and 1500, both tiers (5 reads) | 9.0 to 10.0 px = 0.040 to 0.044 of W | 2.0 to 2.5 px = 0.009 to 0.011 of W |
| ours with a lip (0.06 or 0.08 first step), the same 5 places | 4.5 to 5.5 px = 0.020 to 0.024 of W | 2.0 to 2.5 px = 0.009 to 0.011 of W |

- Red: as it stands our rim's peak lies further in than any of the eleven copies' (0.040 to 0.044 of W against
  0.033 at most). No bar is written on the peak's place; this is a read beside the bars.
- With a lip the peak reads inside the copies' span at each of the 5 places. The shade's place reads at the copies'
  far end or 0.001 of W past it (0.011 against 0.010), with or without a lip; half a px at this size.
- band400.py is pushed here as it was run for the table of two outlines (its second run printed the same lines).

## Added 11:37 MT: read (a) of B5943: the profile across the hem beside the copies' eleven (prof.py, t_prof.txt)

MEASURED. The median luma across the hem over the cuff's own median, at 22 steps of 0.005 W from 0.070 W in from
the edge to 0.035 W out past it, by the bars' own walk. The copies' eleven cuffs give a least and a most at each
step; ours is read at frames 400 (both cuffs), 833 and 1500 (right cuff), both tiers: 8 places as it stands, and
15 with a lip (film at frame 833 with the lip 0.08 was read at 10:42 and its still cleared). Film at frames 833 (lip
0.06) and 1500 were drawn for this (hf4.sh; the null 0 px both times; tf4_833.txt, tf4_1500.txt) and rough at frame
833 drawn again for its profile (0 px). t_prof.txt holds every row whole.

| where | the copies' eleven | ours as it stands (8 places) | ours with a lip (15) |
|---|---|---|---|
| 0.070 W in | 0.80 to 0.89 | 0.95 to 1.05: over by 0.06 to 0.16 | 0.97 to 1.01: over by 0.08 to 0.12 |
| 0.055 to 0.065 W in | 0.73 to 1.00 | 0.97 to 1.15: over at 8 of 8 rows by 0.01 to 0.15 | 0.97 to 1.06: over at 15 of 15 rows by 0.01 to 0.07 |
| 0.040 to 0.050 W in | 0.75 to 1.18 | 1.09 to 1.25: over at 6 of 8 by 0.02 to 0.10 | 1.01 to 1.20: over at 5 of 15 by 0.01 to 0.05 |
| 0.030 W in | 1.14 to 1.28 | 1.08 to 1.15: under at 6 of 8 by 0.01 to 0.07 | 1.22 to 1.33: over at 6 of 15 by 0.02 to 0.04 |
| 0.015 to 0.025 W in | 1.18 to 1.38 | 0.83 to 1.07: under by 0.16 to 0.35 | 1.16 to 1.42: over at 7 of 15 by 0.01 to 0.07; under at 1 by 0.02 |
| 0.005 to 0.010 W in | 0.94 to 1.37 | 0.65 to 0.84: under by 0.19 to 0.29 | 0.95 to 1.23: inside |
| the edge | 0.65 to 0.90 | 0.52 to 0.63: under by 0.02 to 0.13 | 0.66 to 0.83: inside |
| 0.005 to 0.035 W out | 0.26 to 0.97 | inside at every step | inside but for +0.01 to +0.02 at one step on 3 rows |

Red first:
- As it stands our bright band lies 0.040 to 0.045 W in (its peak 1.13 to 1.25) and the cuff falls from there to the
  edge: 0.83 to 1.07 where the copies' rim stands at 1.18 to 1.38, 0.65 to 0.75 at 0.005 W in where they stand at
  0.94 to 1.26, 0.52 to 0.63 at the edge itself where they stand at 0.65 to 0.90. The same on both tiers and at the
  three frames; film reads 0.03 to 0.09 lower than rough across the band.
- Further in than the rim the copies hold a dark line that ours does not: at 0.070 W in their most is 0.89 and ours
  reads 0.95 to 1.05 as it stands and 0.97 to 1.01 with a lip, at every row. What that line is in the copies (a
  seam's fold, the stitch row's shade) I have not read. No bar names it.
- With a lip the rim's steps (0.035 W in to the edge) read inside the copies' span at 4 of 15 rows (the lip 0.06:
  the left cuff at frame 400 on both tiers, film at frames 833 and 1500); 10 read over the copies' most by 0.01 to
  0.07 at one step or more (every row of the lip 0.08 on rough; 0.06 on rough's right cuff at the three frames), 1
  under by 0.02 (the lip 0.08 on film's left cuff at frame 400). A step counts when it lies more than 0.005 outside.
- Out past the edge (the shade and the sleeve) ours reads inside the copies' span as it stands at every step.
