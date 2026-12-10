# B5903 Reads and Sums (over `ae31794f1`, no build)

## Part (4a): Cigar Axis on Approved Sheet `R4 F1` (`2400x1792`, temporary `/dev/shm` copy deleted)

- Full-cigar mask PCA (`w1_m512.txt`, the measure that gave `-10.4 deg`):
  - Rest face: `-10.4 deg`
  - Laughing face: `-9.7 deg` (diff `+0.7 deg`)
- Straight outer wrapper (`2400x1792`, `x = 750..805` rest / `1950..2005` laugh):
  - Rest face: `(750.0, 542.5)` to `(805.0, 547.5)` (`dx = 55.0 px`, `dy = +5.0 px`) -> `-5.19 deg` endpoint / `-5.77 deg` linear fit
  - Laughing face: `(1950.0, 543.5)` to `(2005.0, 548.0)` (`dx = 55.0 px`, `dy = +4.5 px`) -> `-4.68 deg` endpoint / `-5.30 deg` linear fit (diff `+0.47 deg`)
- Band centroid to ember centroid (`2400x1792`):
  - Rest face: `(730.8, 512.8)` to `(849.2, 552.3)` (`dx = 118.5 px`, `dy = +39.6 px`) -> `-18.46 deg`
  - Laughing face: `(1933.0, 513.0)` to `(2049.9, 552.0)` (`dx = 116.9 px`, `dy = +39.0 px`) -> `-18.45 deg` (diff `+0.01 deg`)
- Mouth-entry midpoint to ember-tip midpoint (`2400x1792`):
  - Rest face: `(655.0, 522.5)` to `(854.0, 552.0)` (`dx = 199.0 px`, `dy = +29.5 px`) -> `-8.43 deg`
  - Laughing face: `(1855.0, 532.5)` to `(2054.0, 552.0)` (`dx = 199.0 px`, `dy = +19.5 px`) -> `-5.60 deg` (`10 px` lower at mouth entry only because the open mouth exposes lower on the bite end; ember stays at `y = 552.0 px`)
- Conclusion: the approved pictures do not tip the cigar at the laugh (outer cigar angle changes by `0.0-0.7 deg`).

## Part (4b): Pitch-Riding Form (`r=0.85`, inner end drawn back `10.1 mm` to `s_cut=-18.8 mm`, pitch `+9.1 deg` at `w=0` -> `+9.8 deg` at `w=1`, `rideM.mouthSmileLeft.y = -1.40 mm`, band `dy_L = -11.57 mm`, `dy_S = -13.55 mm`)

| Pose | Pitch (deg) | Film `min_d / n<0.3 / cross / box` | Rough `min_d / n<0.3 / cross / box` | Corner `topY` F/R (mm) |
| --- | --- | --- | --- | --- |
| `REST (w=0.00)` | `+9.10` | `0.056 / 6 / 48 / 22` | `0.030 / 4 / 21 / 6` | `-70.94 / -70.94` |
| `LAUGH w=0.25` | `+9.28` | `0.041 / 1 / 14 / 19` | `0.211 / 1 / 4 / 6` | `-71.78 / -71.78` |
| `LAUGH w=0.50` | `+9.45` | `0.252 / 1 / 0 / 14` | `0.648 / 0 / 0 / 6` | `-73.36 / -73.36` |
| `LAUGH w=0.75` | `+9.62` | `0.775 / 0 / 0 / 8` | `1.139 / 0 / 0 / 5` | `-74.46 / -74.87` |
| `LAUGH peak (w=1.00)` | `+9.80` | `2.152 / 0 / 0 / 1` | `2.003 / 0 / 0 / 3` | `-75.20 / -75.63` |
| `SMILE (w=1.00)` | `+9.80` | `2.616 / 0 / 0 / 2` | `2.385 / 0 / 0 / 3` | `-75.11 / -75.55` |
| `SPOKEN (w=0.00)` | `+9.10` | `0.852 / 0 / 0 / 9` | `0.393 / 0 / 0 / 3` | `-73.85 / -73.85` |

- Peak laugh gap estimate (projection `2.062 px/mm` close, `0.735 px/mm` seat):
  - Film: `5.92 mm` -> `12.2 px` close / `4.4 px` seat
  - Rough: `5.36 mm` -> `11.0 px` close / `3.9 px` seat
- Greatest cigar-tip travel between two consecutive `1/60 s` ticks of `F1.03` onset (`f12 -> f13`):
  - Film & Rough: `3.034 mm` = `2.23 px` from seat (`6.25 px` close)

## Part (4c): Upper-Lip Corner Drop Needed at Laugh Peak for `<= 4 px` Close Gap (`4.0 / 2.062 = 1.94 mm` allowed)

- Film: `3.98 mm`
- Rough: `3.42 mm`

## Part (5): Next Open Line Read (`sal-head.rough.glb` 5 vs 4 draws on `ae31794f1`, no build)

- Current 5 draws: `head` (6,525 v / 11,709 t), `eyeball_L` (302 v / 428 t), `eyeball_R` (302 v / 428 t), `cigar` (506 v / 520 t, `clay_cigar_atlas`, `roughness=0.88`, `cigar_atlas_base 206,718 B`), `cigar_3` (129 v / 224 t, `clay_ember`, `roughness=0.92`, `emissiveStrength=2.4`, `cigar_ember_emit 19,278 B`, `cigar_ember_base 28,308 B`).
- Merging `cigar` + `cigar_3` into 1 mesh (`635` verts, `744` tris) on material `clay_ember` (preserving `src/scenes/sal/built/man.ts:444` puff-flare hook) with a 2-half UV atlas (`baseColorTexture` = wrapper + ember; `emissiveTexture` = `#000000` wrapper half + ember glow half) brings Sal's rough head group from `5` to `4` draws with zero change to `head`, eyes, morphs, `_PART`, or protected vertices.
