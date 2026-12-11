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
