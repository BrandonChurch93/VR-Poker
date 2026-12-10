# The sleeve's dents along the rib, built once: the bars' read (08:53 MT)

hands_unit_twentyfive, Dec 10, 2026. The lead's B5900 (4), (5). One scratch build over ad2d9f1e:
6fdd2cb3b6ace11bd664dc1f3bc9a17fc6e1370f on scratch/hands_unit_twentyfive-ribdent, named to no one, laid nowhere.
The form: the dents along the weave's rib at 2.79 mm (named before the build in SLEEVE_DENT_BUILD_SUMS.md), the slow
swell left out, the quads cut the other way, twice the sleeve's rings (film 60, rough 28), the shadow pass's cuff at
7 rings on rough.

**Bar (d), the shadow, is NOT MET. The build is closed by name. Nothing of it is offered.**

All MEASURED by me on the built files and on draws of that commit unless a line says otherwise.

| bar | read | |
|---|---|---|
| (d) the shadow, the far reach (rough, seed 1987, frame 1677, the left hand 0.845 m from its shoulder, the farthest in 2,600 ticks) | 2,100 px differ by a step over 8 of 255 from the same build with the shadow's cuff at 14 rings (3,512 differ at all; 1,317 over 16; 423 over 32; 11 over 64; the greatest step 72); their box x 1229 to 1391, y 1025 to 1355 of 2720x1530 | **NOT MET** (bar 0) |
| (d) the shadow, at rest (rough, frame 2500) | 0 px differ at all | met |
| (a) the cut | rough left and right: 2,434 sleeve triangles, 0 on the first-to-third cut, 2,408 on the other cut, 26 with no slanting edge (the far cap); film left and right: 12,598, 0, 12,544, 54 | met |
| (b) the ribs' row | edges over 34 degrees: rough left 0 (greatest 30.1), rough right 0 (28.2), film left 0 (22.1), film right 0 (22.5); tests/hands.sleeve-rib-turn.test.ts 4 passed of 4 | green |
| (b) the fold row | rough left 3 (45, 41, 41 mm), rough right 3 (45, 43, 40), film left 4 (100, 83, 62, 57), film right 4 (98, 97, 76, 60); tests/hands.sleeve-folds.test.ts 1 passed of 1 | green |
| (c) the share on rough | 29,894 of 30,000 by the files' own counts summed as the test sums them (left 10,904 and 4,262, the face 18 twice, right 10,428 and 4,264); tests/hands.pbr-and-budget.test.ts 5 passed of 5 | met |
| (c) bytes | film left 8,755,440, film right 8,354,552, rough left 1,689,784, rough right 1,647,072, each under 10,485,760 | met |
| (e) the timed row | tests/hands.stroke-calls.test.ts three times alone: 0.69, 0.80, 0.79 ms against its bar of 2.0; on ad2d9f1e this morning (06:59) 0.95, 1.22, 0.90 | passes, 3 of 3 |
| (f) tests | each alone: sleeve-folds 1 of 1, sleeve-rib-turn 4 of 4, pbr-and-budget 5 of 5, clearance-and-parity 5 of 5, one-watch 12 of 12, small-shadows 6 of 6, web 4 of 4 passed; tsc exit 0 with no line printed | no red |
| (g) stills before and after, no bar | px that differ at all (and by a step over 8): rough frame 833: 229,991 (127,998), box x 784 to 1921, y 739 to 1529; rough frame 2500: 202,667 (104,402), box x 727 to 1985, y 1065 to 1529; film frame 833: 239,016 (111,208), box x 712 to 1924, y 742 to 1529 | no bar |

## What the px of (d) are

Two draws of the build itself at frame 1677 differ in 0 px, so the 2,100 px are the shadow's cuff and not the draw.
They lie in one thin run along the rim of the left sleeve's shadow on the felt and on the rail, below and left of
the pad. Of them the 7-ring frame is the darker in 915 and the lighter in 1,185. At rest no px moves.

## By sum, not built

- The shadow's cuff costs 56 triangles a ring a file. With twice the rough rings the share reads 29,894 at 7 rings,
  30,006 at 8 and 30,678 at 14. No count of rings over 7 holds the share with the main pass's cuff at 28 rings.
- With the shadow's cuff left at 14 rings the share holds a main cuff of 21 rings at most (29,894; 22 rings read
  30,006). What the ribs' row reads at 21 rings is UNKNOWN: it is not summed here.

## What was done beside the lead's wording, said plainly

- The four hand files are not the exporter's own output. The standing files hold the cloth carried in by
  swap_cloth.py, which refuses a cloth of other counts; swap_cloth_rings.py (in the build's commit) carries the new
  cloth from two fresh builds, one of ad2d9f1e's script and one of the build's, with the same refusals and a
  read-back. The fresh builds agree with the sums: 392 more triangles a rough file, 5,152 more a film file.
- The cut turns on every quad of the cuff's one loop, the band's quads among them.
- The frame with the shadow's cuff at 14 rings is a throwaway: the two rough files of a third fresh build carried
  into the tree, drawn with the tree changed in those three files, put back, pushed nowhere.
- (f) is read as each of the five files that name the shadow pass, alone, and the two rows' files alone. The other
  hands' unit files were not run on this build: UNKNOWN there.
- Film was not drawn for a timed read: the film frame's time with twice the rings is UNKNOWN (one still took 282 s
  beside a second draw, against 222 s alone on ad2d9f1e).

## Still UNKNOWN

How these dents read against H5 by eye (they run the same way round both arms, not mirrored); a tracked hand; a
headset.
