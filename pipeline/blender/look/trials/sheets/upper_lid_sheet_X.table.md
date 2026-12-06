# Sheet X — M105 point 5 upper-lid trials on C194 (trials only)

All values below are MEASURED on `out/work/h10/{C194,U1,U2,U3}` and 860 px Blender stills (`--lamp-in-eyes=0`, 2.15 px/mm) in `out/work/h12/st/`.
`pipeline/blender/sal/sal.json` on `agent/blender-look` remains `C194`; `U1`, `U2`, `U3` are scratch trials only.

## Build IDs and through / cigar diffs vs C194

| Head | Change over C194 | Film sha256 (16) | Rough sha256 (16) | Pts (film / rough) | Through diffs vs C194 | Cigar 4 reads diffs vs C194 |
| --- | --- | --- | --- | --- | --- | --- |
| C194 | Candidate (6f1b3722 + N9) | `52f2aaa88b32673b` | `1279bc691191bc4f` | 17777 / 7902 | base | base |
| U1 | + hood H | `fb05f7c22617b5ec` | `f22f7c15fa979969` | 17777 / 7903 | 0 rows | 0 values |
| U2 | + hood H + rolled lower lid | `755b1b0a7a463af9` | `8f936604a6c583a2` | 17777 / 7901 | 0 rows | 0 values (rough tris 11792->11802) |
| U3 | + lash line (inner end `[0.0247, 0.0016]`) | `d009720844184259` | `72fe980d98d31a26` | 17777 / 7902 | 0 rows | 0 values |

## Rest eye geometry (`rest_eye.py`, row R)

| View | Head | Gap (mm) | Width (mm) | 1:N | Iris | Pouch | Groove | Hood at 2/4/6/8/10 mm (mm) | Crease |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| front | C194 | 11.3 | 33.8 | 2.99 | +2.8 | 9.3 mm at 13 mm under | 21 mm, bend 2.1 | +3.5 / +5.4 / +4.9 / +5.0 / +5.2 | 0.0 mm |
| front | U1 | 11.3 | 33.8 | 2.99 | +2.8 | 9.3 mm at 13 mm under | 21 mm, bend 2.1 | +4.2 / +6.5 / +7.2 / +8.0 / +8.7 | 0.0 mm |
| front | U2 | 11.1 | 33.8 | 3.04 | +2.8 | 11.0 mm at 10 mm under | 21 mm, bend 2.1 | +4.2 / +6.5 / +7.2 / +8.0 / +8.7 | 0.0 mm |
| front | U3 | 11.3 | 33.8 | 2.99 | +2.8 | 9.3 mm at 13 mm under | 21 mm, bend 2.1 | +3.5 / +5.4 / +4.9 / +5.0 / +5.2 | 0.0 mm |
| player | C194 | 10.8 | 33.5 | 3.10 | +2.6 | 9.3 mm at 14 mm under | 22 mm, bend 2.3 | +3.2 / +3.8 / +4.0 / +4.2 / +5.0 | 0.2 mm |
| player | U1 | 10.6 | 33.5 | 3.17 | +2.6 | 9.3 mm at 14 mm under | 22 mm, bend 2.3 | +3.6 / +4.6 / +6.0 / +7.1 / +8.0 | 0.0 mm |
| player | U2 | 10.6 | 33.5 | 3.16 | +2.6 | 11.2 mm at 12 mm under | 22 mm, bend 2.4 | +3.6 / +4.6 / +6.0 / +7.1 / +8.0 | 0.0 mm |
| player | U3 | 10.8 | 33.5 | 3.10 | +2.6 | 9.3 mm at 14 mm under | 22 mm, bend 2.3 | +3.2 / +3.8 / +4.0 / +4.2 / +5.0 | 0.2 mm |

## Pixel eye read (`eye_px.py`, rest R and laugh C / LP)

| View / Row | Head | Iris px (share) | Opening w x h px | White under/over | Edge darkest / skin / px<90 | Corner darkest / px<90 |
| --- | --- | --- | --- | --- | --- | --- |
| front R | C194 | 38 (0.59) | 64 x 31 | 0 / 0 | 96, 134, 0 px | 108, 0 px |
| front R | U1 | 42 (0.67) | 63 x 31 | 0 / 0 | 95, 118, 0 px | 109, 0 px |
| front R | U2 | 42 (0.67) | 63 x 32 | 0 / 0 | 96, 118, 0 px | 110, 0 px |
| front R | U3 | 43 (0.67) | 64 x 33 | 0 / 0 | 59, 135, 3 px | 108, 0 px |
| player R | C194 | 39 (0.60) | 65 x 30 | 0 / 0 | 95, 139, 0 px | 109, 0 px |
| player R | U1 | 39 (0.61) | 64 x 29 | 0 / 0 | 95, 120, 0 px | 109, 0 px |
| player R | U2 | 39 (0.61) | 64 x 30 | 0 / 0 | 93, 118, 0 px | 108, 0 px |
| player R | U3 | 38 (0.59) | 64 x 31 | 0 / 0 | 67, 139, 2 px | 109, 0 px |
| front C | C194 | 38 (0.64) | 59 x 25 | 0 / 0 | 106, 152, 0 px | 92, 0 px |
| front C | U1 | 38 (0.64) | 59 x 25 | 0 / 0 | 88, 154, 1 px | 91, 0 px |
| front C | U2 | 38 (0.64) | 59 x 25 | 0 / 0 | 89, 154, 1 px | 91, 0 px |
| front C | U3 | 44 (0.75) | 59 x 26 | 0 / 0 | 73, 159, 1 px | 92, 0 px |
| front LP | C194 | 38 (0.64) | 59 x 24 | 0 / 0 | 94, 156, 0 px | 90, 1 px |
| front LP | U1 | 44 (0.75) | 59 x 23 | 0 / 0 | 89, 149, 1 px | 86, 2 px |
| front LP | U2 | 44 (0.75) | 59 x 23 | 0 / 0 | 90, 149, 0 px | 88, 2 px |
| front LP | U3 | 42 (0.71) | 59 x 22 | 0 / 0 | 59, 157, 2 px | 90, 1 px |

## r33 pupil-cut check on trial laughs (C and LP)

Geometry (`eye_rows.py`) and 860 px still pixel check (`below_px` = opening pixels below pupil bottom in pupil middle column):

| View | Head | Row | Gap (mm) | `pu` | `pu_low` | `up-pt` / `pt-low` (mm) | Pupil h x w (px) | Opening below pupil (px) | Lower-lid pupil cut |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| player | C194 | C | 8.2 | 1.00 | 1.00 | +3.4 / +4.8 | 20 x 25 | 4 px | 0 px |
| player | C194 | LP | 7.8 | 0.99 | 1.00 | +2.9 / +4.9 | 19 x 25 | 4 px | 0 px |
| player | U1 | C | 7.7 | 0.99 | 1.00 | +2.9 / +4.8 | 19 x 25 | 4 px | 0 px |
| player | U1 | LP | 7.2 | 0.95 | 1.00 | +2.4 / +4.9 | 19 x 25 | 3 px | 0 px |
| player | U2 | C | 7.6 | 0.99 | 1.00 | +2.9 / +4.8 | 19 x 25 | 4 px | 0 px |
| player | U2 | LP | 7.2 | 0.95 | 1.00 | +2.4 / +4.9 | 19 x 25 | 3 px | 0 px |
| player | U3 | C | 8.2 | 1.00 | 1.00 | +3.4 / +4.8 | 20 x 25 | 5 px | 0 px |
| player | U3 | LP | 7.8 | 0.99 | 1.00 | +2.9 / +4.9 | 19 x 25 | 4 px | 0 px |
| front | C194 | C | 8.8 | 0.99 | 0.97 | +4.8 / +3.9 | 20 x 25 | 4 px | 0 px |
| front | C194 | LP | 8.3 | 1.00 | 1.00 | +4.1 / +4.2 | 20 x 25 | 3 px | 0 px |
| front | U1 | C | 8.2 | 0.99 | 0.97 | +4.3 / +3.9 | 21 x 25 | 3 px | 0 px |
| front | U1 | LP | 8.0 | 1.00 | 1.00 | +3.8 / +4.2 | 21 x 25 | 2 px | 0 px |
| front | U2 | C | 8.2 | 0.99 | 0.97 | +4.3 / +3.9 | 20 x 25 | 4 px | 0 px |
| front | U2 | LP | 8.0 | 1.00 | 1.00 | +3.8 / +4.2 | 21 x 25 | 2 px | 0 px |
| front | U3 | C | 8.8 | 0.99 | 0.97 | +4.8 / +3.9 | 21 x 25 | 5 px | 0 px |
| front | U3 | LP | 8.3 | 1.00 | 1.00 | +4.1 / +4.2 | 20 x 25 | 4 px | 0 px |

## Stretch deltas vs C194 (`reads.sh` + `line.sh`)

- **U1 (+H)**: `face C p99` `2.635 -> 2.973`, `eyeBlinkLeft p99` `3.320 -> 3.399`, `eyeLookDownLeft squeeze_min` `0.048 -> 0.051` (`p99` `3.050 -> 3.150`), `browOuterUpLeft stretch_max` `2.798 -> 3.829`. Through: 0 diffs. Cigar: 0 diffs.
- **U2 (+H+roll)**: `face C p99` `2.635 -> 2.973`, `eyeBlinkLeft p99` `3.320 -> 3.509`, `eyeLookDownLeft squeeze_min` `0.048 -> 0.086` (`p99` `3.050 -> 3.212`), `eyeSquintLeft p99` `1.507 -> 1.641`, `browOuterUpLeft stretch_max` `2.798 -> 3.829`. Through: 0 diffs. Cigar: 0 diffs.
- **U3 (+lash)**: 0 geometry/stretch/through/cigar diffs vs C194 (`heightM: 0.0`, pure paint tint).
