# The skin's grain in the normal layer: the one scratch build, read (05:19 MT)

Build: d8df3b5aa7c91bfa268d64bf2d04c74d42487dce on scratch/hands_unit_twentyfive-grain2 (parent ad2d9f1e, film tier alone). Laid on nothing, named to no one, no sheet.
Stills: frames 400 and 1500, 2720x1530, seed 1987, drawn from that commit with 0 files changed at the start and the end, exits 0. All numbers MEASURED by me on those two frames; any other pose, seat or seed is UNKNOWN.
Tiles: the ones what stands gives (57 and 60 at rest, 48 and 35 at the fan, in the dimmer and the bright bin). Read by grain_same_tiles_read.py.

| row | what | bar | stands | build | |
|---|---|---|---|---|---|
| GN1a | rest, bright, a 60th | 1.03 to 1.25 | 0.14 | 1.29 | NOT MET (0.04 over) |
| GN1b | rest, bright, a 25th | 1.25 to 1.62 | 0.44 | 1.72 | NOT MET (0.10 over) |
| GN1c | rest, bright, a 20th | 1.34 to 1.78 | 0.63 | 1.82 | NOT MET (0.04 over) |
| GN2a | fan, bright, a 60th | 1.03 to 1.25 | 0.08 | 1.12 | MET |
| GN2b | fan, bright, a 25th | 1.25 to 1.62 | 0.49 | 1.63 | NOT MET (0.01 over) |
| GN2c | fan, bright, a 20th | 1.34 to 1.78 | 0.68 | 1.66 | MET |
| GN3a | rest, dimmer, a 60th | 1.47 to 1.71 | 0.12 | 1.72 | NOT MET (0.01 over) |
| GN3b | fan, dimmer, a 60th | 1.47 to 1.71 | 0.10 | 1.35 | NOT MET (0.12 under) |
| GN4 | not even: largest over least depth | 2.0 or more | 1.4 | 5.64 left, 5.87 right | MET |
| GN5 | px over 8 off the clay and 3 px round it | 0 | - | 0 and 0 | MET |
| GN6 | discs: light 2 in 100, saturation 0.01, hue 1 degree | - | - | light 0.9957 to 1.0008, saturation +0.0009 at most, hue 0.03 degrees at most | MET |
| GN7 | each film file under 10,485,760 B | - | 8,588,184; 8,187,292 | 8,913,452; 8,472,344 | MET |
| GN8 | rough files the same bytes, no test edited | - | - | same sha; no test edited | MET |

Cost: left +325,268 B, right +285,052 B (clay_normal 530,719 to 856,124 and 815,905 B). Room left under the cap: 1,572,308 and 2,013,416 B.

Beside the rows, not rows:
- Dimmer bin at a 25th and a 20th: rest 2.20 and 2.26, fan 1.99 and 2.07 (no bar was written for these).
- GN6 counts: px that differ at all 42,599 at rest (clay 50,329 px) and 91,847 at the fan (clay 110,203 px); by more than 8: 1,573 and 2,364; largest 37 and 44. Off the clay and 3 px round it: 0 px at rest; 165 px at the fan, largest 1.
- The tiles' middle light, build over what stands: 0.9955 at rest, 0.9993 at the fan. The clay's mean light: 0.9962 and 0.9986.
- Null draw (rough tier, files the same bytes): frame 400, 0 px differ; frame 1500, 466 px differ, largest 6. So the 165 px by 1 off the clay at the fan lie inside what two draws of the same bytes give.
- The tool's own dark-line rule (drops tiles; not used for a row): rest dimmer 1.41 on 20 tiles, bright 1.15 on 40; fan dimmer 1.21 on 32, bright 1.10 on 27.
- Tests at the build's commit, unit project: clearance-and-parity, cuff, fan-hold, fan-thumb, pbr-and-budget, resilience, size, web: 8 files, 52 of 52 passed. tests/hands.normal-sign.test.ts is not in the unit project and was not run: the sign on this build is UNKNOWN.

What the reads say (a scaling from these numbers, not a measure):
- At rest the backs read over on all four rows, by 3 to 6 in 100. A back lean near 0.090 in place of 0.097 would scale them to about 1.20, 1.60, 1.69 and 1.60.
- At the fan one lean cannot meet both: the bright bin at a 25th is 0.01 over while the dimmer bin at a 60th is 0.12 under. More lean lifts both, less drops both. It asks a finer grain on the palm (more at a 60th for the same at a 25th), not an even layer.
- The rows are not met on this build. No row asks an even layer to be met.

The map is fitted on two frames. It stays on scratch, NOT MET by name. No second build without the lead's word.

## Added 05:25 MT: the skin turned from the light (no row was written for it; the miss is in my rows)

Same stills, same tiles' rule, the tiles whose light is 0.4 to 0.6 of the top (5 tiles at rest, 7 at the fan). The copies' side is the one read on file: H4, 10 tiles (H3 has 0 such tiles, H5 has 2: too few).

| size | H4 (10 tiles) | stands, rest / fan | build, rest / fan |
|---|---|---|---|
| a 60th | 1.53 | 0.21 / 0.17 | 4.16 / 2.04 |
| a 25th | 1.82 | 0.81 / 0.72 | 5.69 / 2.86 |
| a 20th | 1.99 | 1.03 / 0.85 | 6.23 / 2.93 |

Under 0.4 of the top (2 tiles at rest, 10 at the fan; no copy's read): a 60th 4.01 / 2.73.
At the fan these tiles lie on the fingers' ends, the thumb's end and the palm's heel; 20 tiles outside the two bins read 0.79 to 3.93 at a 60th (they read 0.00 to 0.34 on what stands).
The layout is not the cause: by stretch.py the clay's long way is 0.28 to 0.34 mm a texel in every stretch of the hand, 99 in 100 under 0.48 mm, none over 0.6 mm.
What it says: the copies' grain stays near one size in coded values as the skin dims (about 1.1, 1.6, 1.5 from bright to dark); a grain in the normal layer grows as the skin turns from the light (1.29, 1.72, 4.16 at rest). A smaller lean does not mend that: it drops all three together.
