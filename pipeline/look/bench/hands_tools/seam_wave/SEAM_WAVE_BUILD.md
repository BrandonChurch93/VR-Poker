# Line 10, the seam rings' wave taken out: bars and forecast, written 02:16 MT, Dec 11, BEFORE the build

hands_unit_twentyfive. The lead's B6110 (4): one build of the four hand files, on a scratch branch of its own
(scratch/hands_unit_twentyfive-seamwave, over ad2d9f1e). Nothing is named, offered or placed. No standing bar is moved and
no standing test or limit is touched. This page is pushed before any model is built. Nothing here is called MET yet.

## The change, in words

pipeline/blender/hands/build_hands.py lines 2082 to 2083, the two lines that give the rings named "seam" (the hem's three
rings, script v 0.188, 0.192, 0.196) a place along the arm of sin(4 th + 1.1) x 1.0 mm + cos(7 th) x 0.5 mm, are taken out.
Nothing else in the script is changed. The cloth of the four files is carried into the standing files by
pipeline/blender/hands/swap_cloth.py from two fresh builds (the script as it stands, the script with the two lines out), as
the standing files were made; the tool refuses if anything but the cloth's points, normals and triangles differs.

It is **a change of what is seen at rest: the hem's edge of both cuffs, by up to 1.50 mm along the arm** (the wave runs
-1.50 to +1.45 mm round the ring, MEASURED by file at 18:37 MT Dec 10). It is named in those words wherever this build is
spoken of, and it is not offered without a blind read at rest.

## The bars (new, for a line that has none; written here first; none of them is a standing row's bar)

- (SW1) by file, on the built files, by ring_thirds.py as it stands: the way along the arm from the hem's widest ring
  (v 0.1880) to the first stitch row (v 0.1708), the spread of three stretches over every half of the ring, as a share of
  the ring's wide width: at most what the same tool reads on the standing files from the flat ring at v 0.1860 (its null):
  0.002 on the two right cuffs, 0.005 on film left, 0.007 on rough left.
  Standing: 0.003 to 0.011 (film right), 0.004 to 0.018 (film left), 0.005 to 0.016 (rough right), 0.001 to 0.024 (rough left).
- (SW2) from the seat at rest, frame 400, both tiers, by skew_lag.py as it stands, on the four stretch pairs that keep the
  pattern's shape (right cuffs: first against the middle; left cuffs: last against the middle): the rows' slide against the
  hem's edge at most 0.002 W in size (the copies' eight read 0.000 to 0.002 W). Standing: +0.015, +0.013, +0.002, +0.005 W
  (rough right, film right, rough left, film left). The four outer stretches are printed and stand in no bar (they do not
  keep the pattern's shape, likeness 0.35 to 0.69, wave in or out).
- (SW3) the hands' own tests, whole: all 88 files tests/hands.*.test.ts, each alone, one after the other, as they stand.
  Every row that passes on ad2d9f1e passes on the build. The same 88 are being run on ad2d9f1e first (begun 02:15 MT); its
  red rows are written under this page by name before the build's are read.
- (SW4) the fold rows no lower than they stand: 0, 0, 0, 0.
- (SW5) the build is the cloth's alone: swap_cloth.py does not refuse; the four files keep their sizes to the byte
  (8,588,184; 8,187,292; 1,676,068; 1,633,352), each under 10,485,760; counts of points and triangles as they stand.
- (SW6) no standing row of the hem is read lower. The hem's standing bars are not moved: the last 3 px 0.936 to 1.168 (the
  one rule 0.945 to 1.189), the rim 1.279 to 1.403 (the one rule 1.256 to 1.396). On the build's stills the hem's line is
  found again by the tool that found the standing line, and each number is said by the tool as it stands and by the one
  rule (the kept lay is the standing hem's lay and does not fit a hem that moved; it is not read). A read on scratch calls
  no bar MET (B6087).

## Forecast (before the build; where it misses I say so by name)

- (SW1): MET on all four. Right cuffs 0.000 to 0.002; left 0.000 to 0.007 (the lip's draw back over the watch fades with
  the place along the arm, so the left's rings keep a slow arch of their own).
- (SW2): the page read with the rings slid on the page (18:55 MT Dec 10) gave -0.002, -0.001, -0.003, +0.000 W. Forecast:
  inside on rough right, film right and film left; **rough left NOT MET at 0.003 W, outside by 0.001**. The build makes
  the normals anew, the page did not: each within 0.002 W of the page's number.
- (SW3): no row that passes on ad2d9f1e goes red. By file (01:44 to 01:47 MT): 0 of the 8 files that read the mesh's
  corners read the seam rings' place strip by strip. tests/hands.sleeve-folds.test.ts fails as it stands, on the same line
  (rough left 0). My marks for the rows nearest the change, all green: cuff-hem (the dark band's width from the seat),
  cuff-hem-edge, cuff-stitch (near twin 0.735 to 0.77, far twin 0.88 to 0.887, apart 0.138 to 0.142: the picture's, not
  the rings'), cuff (the lip's place, not the seam's), sleeve-end, small-shadows, pbr-and-budget, clearance-and-parity.
- (SW4): 0, 0, 0, 0, unchanged; the slants' ends within 0.05 mm of the standing print (the sleeve's rings are not moved).
- (SW5): MET; the fresh build of the script as it stands gives the standing cloth byte for byte.
- (SW6): the last 3 px stays under its bar on all four cuffs (0.70 to 0.95; standing 0.707 to 0.784); the rim rough 1.21
  to 1.29, film 1.13 to 1.23 (standing 1.211, 1.232 and 1.137, 1.154 by the tool): NOT MET stays NOT MET; no number lower
  than standing by more than 0.02.
- Beside the bars, printed: px that differ from the standing still 8,000 to 20,000 a tier, all in a box about the two
  cuffs (the page read 8,636 and 8,458); the hem's seen line (0.147 right, 0.183 left) within 0.02; the twin rows' place
  within 0.010 W of 0.091 to 0.113 and 0.158 to 0.191; the cover unchanged.

## What is drawn for it, named before it is made

One build (four blender runs, one at a time: the script as it stands and the script with the two lines out, film and
rough). Then the 88 files. Then, for (SW2) and (SW6) alone, two stills of the build from the seat at rest, frame 400, rough
and film, as the page stands on the scratch commit (no part fed from /tmp); no frame 833 or 1500; no ride. One process at a
time. UNKNOWN and said so: what a tracked hand does; frames 833 and 1500; a headset.

On a red row of the hands' own that I did not forecast: I stop and mail.

## Added 02:19 MT, still before the build: two things I had wrong or loose above

1. (SW1) is not read "by file" alone. MEASURED now, by file, nothing run on a page: the page reshapes the cuff's corners when
   it loads (film right 334 of 3,932 corners differ from the standing file's by over 0.01 mm, the greatest 2.08 mm; film left
   890, the greatest 23.46 mm), and ring_thirds.py's standing numbers were read on the page's own corners (dump.mjs, preset
   hand.whole, the hands unposed). Fed the standing files' corners instead, the tool prints other numbers (film right 0.005
   to 0.012 against 0.003 to 0.011; film left 0.002 to 0.025 against 0.004 to 0.018), so the file is not the tool's ground.
   (SW1) is therefore read on the page's corners of the build, by dump.mjs once a tier (a page opened, no still kept), and
   beside it on the built files by file. The bar's numbers are as written. What the page's reshaping does to a hem without
   the wave is UNKNOWN until the dump is read; my forecast of (SW1) stands as written and may miss on it.
2. (SW6), "the tool that found the standing line": said exactly, the hem's line is found again on the standing still and on
   the build's still by skew_read.py as it stands (the one tool of the 18:55 MT read of Dec 10), so both are read alike; these
   are that tool's lines, not lines400.txt's, and the numbers are not the rows' recorded numbers. Each is said by the tool as
   it stands and by the one rule.

Named with the rest, before it is made: the two dumps (rough, film) after the 88 files and before the two stills.

## The 88 files on ad2d9f1e, read 02:41 MT, before any model is built (MEASURED; tests_all.sh, rows.py, rows_base.txt)

88 files, each alone, 02:15 to 02:41 MT, the tree at ad2d9f1e with 0 changed before and after each: 538 rows, 531 passed, 7
failed, in 3 files. Each is a row already red by name on my NOT MET list:
- tests/hands.camera-tips.test.ts, 4 of 9: (C18) holds no tip's middle inside the camera; (C19) lays each tip that holds on the
  camera: its middle 9.5 to 15.6 mm from the outer skin; (C20) sinks no last joint's drawn skin more than 2.8 mm into the
  camera, on either tier; (C21) holds no tip's middle before the lens barrel's rim or the flash window.
- tests/hands.normal-sign.test.ts (the project `browser`), 2 of 5: "left, film: the groove under the hem is a hollow in the
  cloth's normal picture that stands" and the same for the right: 134 against 136 or more (the groove, row 831).
- tests/hands.sleeve-folds.test.ts, 1 of 1: the fold row.
(SW3)'s forecast, said by name now: on the build these 7 rows fail as they stand and the other 531 pass. The two groove rows
read the cloth's normal picture, which this build does not make anew: 134 and 134.

## The read, written 03:18 MT, Dec 11 (MEASURED by me unless a line says otherwise)

The build: be0330db2840d68655c8f067e1b096dd7d145125 on scratch/hands_unit_twentyfive-seamwave (build_hands.py less the two
lines; the four hand files). It is **a change of what is seen at rest: the hem's edge of both cuffs, by up to 1.50 mm along
the arm**. Named, offered and placed nowhere. Nothing here is called MET by a read on scratch (B6087); what reads outside its
bar is said NOT MET. **(SW1), (SW2) and (SW6) read NOT MET. The build stays on scratch; no second build without the lead's word.**

On B6122 (2): hem_rows.py's lay is "the old tool" below. Its numbers are said with those words and beside the one rule's (a
candidate and nothing more); no row is called MET by either.

| bar | read | forecast | |
|---|---|---|---|
| (SW1) the spread of the way hem to first row, on the page's corners of the build (dump.mjs), of the ring's wide width; bar 0.002 right cuffs, 0.005 film left, 0.007 rough left | film right 0.000 to 0.002; film left 0.000 to 0.008; rough right 0.000 to 0.003; rough left 0.000 to 0.009 (standing 0.003 to 0.011, 0.004 to 0.018, 0.005 to 0.016, 0.001 to 0.024). By file, not the bar's ground: right cuffs 0.000 to 0.000, left cuffs 0.000 to 0.015 (their flat ring 0.000 to 0.011) | MET on four: **MISSED on three** | **NOT MET** on film left (over by 0.003), rough right (0.001), rough left (0.002); inside on film right |
| (SW2) the rows' slide against the hem's edge from the seat at rest, frame 400, the four stretch pairs that keep the pattern's shape; bar 0.002 W in size | by the old tool: rough right -0.002, film right -0.003, rough left -0.003, film left -0.004 W (standing +0.015, +0.013, +0.002, +0.005); by the one rule: -0.003, -0.003, -0.003, -0.003 (standing +0.013, +0.014, +0.004, +0.005); likeness 0.79 to 0.99 | inside on three, rough left 0.003: rough left as forecast; **film right and film left MISSED** (film left 0.004 from the page read's +0.000) | **NOT MET**: outside on three of four by the old tool and on four of four by the one rule, by 0.001 to 0.002 W |
| (SW3) the 88 files, each alone | 538 rows: 531 passed, 7 failed, the same 7 by name as on ad2d9f1e ((C18) to (C21); the two film groove rows, 134 against 136; the fold row); rows_build.txt is rows_base.txt line for line. The 49 lines the files print as MEASURED are the same to the digit, but for one row's time | as forecast | no row that passes went red |
| (SW4) fold rows | 0, 0, 0, 0; the slants -0.58 to 0.39, -0.52 to 0.48, -1.03 to 1.05, -1.11 to 1.03 mm, as standing to the digit (film right 1 shorter, as standing) | as forecast | no lower (they stand at 0) |
| (SW5) the cloth alone | swap_cloth.py did not refuse; 8,588,184; 8,187,292; 1,676,068; 1,633,352 bytes, as standing; film 171 of 3,932 cloth points moved a cuff (the farthest 1.50 mm), rough 87 of 927 (1.36 mm); counts as standing; 0 triangles laid the other way | as forecast | holds |
| (SW6) no standing row of the hem read lower, by skew_read.py's own lines on both stills, three stretches a cuff | the moves, build less standing: by the old tool rim -0.008 to +0.039 rough, -0.023 to +0.075 film; last 3 px -0.018 to +0.082 rough, -0.029 to +0.049 film; by the one rule rim -0.034 to +0.038, -0.029 to +0.073; last 3 px -0.009 to +0.056, -0.035 to +0.052. Lower by over 0.02: film left first (last 3 px 0.703 to 0.674 old tool, 0.722 to 0.687 one rule; rim 1.099 to 1.070 one rule), film left middle (rim 1.171 to 1.148, 1.178 to 1.154), rough right middle (rim 1.241 to 1.207, one rule alone) | none lower by over 0.02: **MISSED on three stretches** | **NOT MET** on those stretches. On the build the last 3 px reads 0.643 to 0.934 (old tool), 0.648 to 0.925 (one rule), under the bar's 0.936 and 0.945 on all 12 stretches; the rim 1.071 to 1.344 and 1.070 to 1.333: the hem's rows stay NOT MET |

Beside the bars:
- The change in px from the seat. By sum: 1.50 mm is at most 3.4 px (W 225 px for a ring 91 mm wide, seen 24 degrees off edge
  on). By the stills: 11,579 px differ on rough and 10,069 on film (3,549 and 3,383 by a step over 8 of 255; the greatest
  step 96 and 97), all in the box x 915 to 1801, y 1161 to 1248 of 2720x1530; forecast 8,000 to 20,000 about the two cuffs,
  held. The same draw twice: 0 px on both tiers. The hem's found line, the build less the standing still: right cuffs -2 to +3
  px on both tiers; left cuffs -2 to +8 (rough), -3 to +7 (film), where the finder's own scatter on the standing still was -4
  to +5 against the old line; the +6 to +8 at the left cuff's ends are the finder's and are not called the hem's move.
- Against the page read's still of 18:55 MT Dec 10 (the rings slid on the page): 10,599 and 8,894 px differ, 899 and 586 by a
  step over 8. The build is not that page: it makes the hem's normals anew.
- The four outer stretches, in no bar: rough right last -0.007 to -0.015 W (likeness 0.35 to 0.44), film right last +0.056 to
  -0.018 (0.62 to 0.52), rough left first +0.005 to -0.009 (0.69 to 0.60), film left first +0.011 to +0.001 (0.67 to 0.50), by
  the old tool; the one rule within 0.001 of each.
- The first row's least top on the two middle stretches of the right cuffs moved from 0.084 to 0.098 and 0.100 W in (the tool
  finds one top where it found two); I forecast within 0.010: MISSED by 0.004 to 0.006 as the tool picks tops.
- NOT READ, and I said I would print it: the hem's seen line (0.147 right, 0.183 left). UNKNOWN on the build.

## What the read says and does not say

- MEASURED: with the two lines out the right cuffs' hem lies flat against the rows in the files (0.000) and nearly so on the
  page (0.002, 0.003); the left cuffs keep 0.008 and 0.009 on the page, over the standing flat ring's 0.005 and 0.007. The
  left's remainder is not the seam's wave: by file it is the lip's draw back over the watch, which the script fades with the
  place along the arm, and the page's own reshaping of the cuff at load.
- MEASURED: from the seat the slide falls from +0.002 to +0.015 W to -0.002 to -0.004 W: it passes zero and stands the other
  way at 0.003 W by the one rule on all four pairs. The copies read 0.000 to 0.002.
- My forecast missed on (SW1) (three cuffs), (SW2) (two cuffs) and (SW6) (three stretches). I took the page read's numbers as
  the build's; the page read slid the rings and kept the normals.
- UNKNOWN: what a tracked hand does; frames 833 and 1500; a headset; the hem's seen line on the build; whether the 0.003 W the
  other way is the view's share or the page's reshaping. No blind read at rest was made.
- Free disk 5047 MB. Cleared: the two fresh builds in /tmp (their cloth is in the built files, read back by the tool); of_rough
  and of_film's null.png and after_all_back.png (doubles of as_it_stands, 0 px apart, MEASURED 18:55 MT Dec 10); the build's
  two after_all_back.png (0 px apart). Kept: os_rough and os_film as_it_stands.png (the build's stills), the two dumps.
