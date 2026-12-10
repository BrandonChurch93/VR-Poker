# The sleeve's dent pass carried into the standing source: what was read

Written 07:44 AM MT, Dec 10, 2026. The bars are in SLEEVE_DENT_CARRY_BARS.md (39cea185, before the run). The build is
b96314daaa922ac6e350677689c6f8ed3946bac2 on scratch (parent ad2d9f1e): NOT MET by name, named to no one, laid nowhere.

## How the files were made (MEASURED)

- A fresh build of the unchanged source is NOT the standing files byte for byte (film 8,440,376 and 8,039,000 bytes
  against the standing 8,588,184 and 8,187,292): the standing files hold the intake's clay and carried pictures. So
  the cloth alone was carried by the committed tool pipeline/blender/hands/swap_cloth.py from two fresh builds (the
  source as it stood, the source with the dent pass). The tool did not refuse: the two fresh builds differ in the
  cloth alone, and the standing cloth was the old build's byte for byte.
- Film: 3,932 cloth points a hand, 2,735 moved, the farthest 2.97 mm. Rough: 927 cloth points, 435 moved, the
  farthest 2.98 mm. Triangles 7,446 and 1,650 as before.

## The bars

| bar | read | |
|---|---|---|
| (DC1) fold row rough 3 and 3, film 4 and 4 | 3, 3, 4, 4 (1 passed of 1) | MET |
| (DC2) the ribs' rows as on ad2d9f1e, none new red | tests/hands.sleeve-rib-turn.test.ts 4 failed of 4: edges over 34 degrees rough 99 and 65 (most 72.9 and 63.3), film 281 and 187 (most 66.2 and 64.1); on ad2d9f1e 0, 0, 0, 0 (most 30.7, 33.1, 28.1, 28.1) | NOT MET |
| (DC3) no other hands' unit file newly red | one run of the 87 files together: 2 failed, 85 passed files; 8 failed, 524 passed, 1 expected fail of 533. Red: camera-tips (C18) to (C21), red on ad2d9f1e too, and the ribs' 4. No other file red. The files were not each run alone, except sleeve-folds, sleeve-rib-turn, cuff-weave-turn (8 of 8), denim-weave (12 of 12), sleeve-far-room (4 of 4) | read together, not each alone |
| (DC4) tsc exit 0 | exit 0 | MET |

The dents and the ribs do not both hold on this build.

## The joined tip's own files, by the same sums (MEASURED, rib_turn.py, v 0.21 to 1)

The tip bfa3d3fa holds no rib row (tests/hands.sleeve-rib-turn.test.ts is not on it). Its four hand files read 98, 65,
312 and 197 edges over 34 degrees (most 72.9, 63.1, 66.2, 67.3). The build reads 99, 65, 313, 198 by the same tool.

## A sum, not a build: the same dents at a share of their depth

pipeline/look/bench/hands_tools/dent_depth_sum.py lays the build's cloth points back toward the standing files' by a
share (the dent's term is one number times a field), writes to /tmp alone and reads with the two committed tools' own
sums. At share 0 and 1 it gives the tests' own numbers. No bar is called MET on it.

| depth mm | ribs over 34: rough L, rough R, film L, film R (most) | dents 30 mm or longer: rough L, rough R, film L, film R |
|---|---|---|
| 0 | 0, 0, 0, 0 (30.7, 33.1, 28.1, 28.1) | 0, 0, 0, 0 |
| 0.48 | 1, 0, 0, 0 (35.5, 31.1, 28.6, 27.7) | 0, 0, 0, 0 |
| 0.96 | 3, 0, 0, 0 (40.2, 32.4, 29.6, 30.9) | 0, 0, 0, 0 |
| 1.20 | 3, 0, 0, 0 (42.5, 33.6, 30.4, 33.0) | 0, 0, 0, 0 |
| 1.44 | 3, 5, 0, 2 (44.7, 35.4, 32.4, 35.0) | 0, 0, 0, 0 |
| 1.68 | 4, 7, 2, 3 (47.0, 37.5, 35.0, 36.9) | 0, 0, 1, 1 |
| 1.92 | 5, 11, 5, 3 (49.2, 39.7, 37.5, 38.9) | 1, 0, 1, 1 |
| 2.40 | 12, 16, 15, 11 (53.5, 43.8, 42.6, 43.5) | 1, 2, 2, 1 |
| 2.88 | 22, 21, 40, 29 (57.7, 47.9, 47.5, 48.0) | 2, 2, 3, 3 |
| 3.36 | 38, 27, 75, 59 (61.7, 51.8, 52.4, 52.3) | 2, 3, 3, 3 |
| 3.84 | 56, 35, 129, 93 (65.6, 55.6, 57.2, 56.4) | 3, 4, 4, 3 |
| 4.32 | 86, 52, 196, 144 (69.3, 59.2, 61.8, 60.3) | 4, 3, 4, 4 |
| 4.80 | 99, 65, 281, 187 (72.9, 63.3, 66.2, 64.1) | 3, 3, 4, 4 |

By depth alone no share holds both: the ribs' row is red on the left rough sleeve from 0.48 mm on and on all four from
1.68 mm on; the fold row first reads its bars on all four at 4.32 mm. UNKNOWN: whether a dent of another form (wider,
fewer round, or held by more rings) holds both; no such form was summed or built.

No bar moved, no test edited, no timeout lengthened.
