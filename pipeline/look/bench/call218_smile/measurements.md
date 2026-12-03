# M130 Call 218 — Sal Game-Played Smile Measurements

- **Branch**: `agent/faces-sal-smile` (from `origin/main` `c868ff03`)
- **Head used**: Sal's newest head from `origin/agent/blender-look` (`d8568bfe`), exported locally to `out/work/head_d8568bfe/` (not committed):
  - `sal-head.film.glb` SHA-256: `ebd6fbda9f5a3e4de978c403edb010621c3bc3eddc0dfd089a4ca5aa2442979d`
  - `sal-head.rough.glb` SHA-256: `e42e0be48e7e4de65436ccf17939a5eef046103468c7ef1beabe478909500118`
- **Config key**: `faces.live.salSmileMix` in `config/showcase.json` (`neutral` preset, `smileMix`, Vince, and Donnie untouched):
  ```json
  {
    "mouthSmileLeft": 0.95,
    "mouthSmileRight": 0.95,
    "cheekSquintLeft": 0.55,
    "cheekSquintRight": 0.55,
    "jawOpen": 0.12,
    "mouthFrownLeft": -0.4,
    "mouthFrownRight": -0.4,
    "mouthShrugLower": -0.6,
    "sal_cigarClench": -0.25
  }
  ```

## Rendered Sheets (seat's eye `player` view: 1.2 m, +8 deg)
- `pipeline/look/bench/call218_smile/call218_smile_film.jpg`
- `pipeline/look/bench/call218_smile/call218_smile_rough.jpg`

## Measured Shape Sums Across States
All states evaluated through `faceAt()` (`src/faces/face.ts`) with `restOf("Sal")` (`sal_cigarClench: 1`, `mouthFrownLeft/Right: 0.4`, `mouthShrugLower: 0.6`).

| State | Largest unclamped shape | Largest clamped shape | Min unclamped shape | Notes |
| --- | --- | --- | --- | --- |
| `body.smile = 0.4` | `sal_cigarClench` `0.9000` | `sal_cigarClench` `0.9000` | `0.0000` | `mouthSmileL/R 0.38`, `cheekSquintL/R 0.22`, `mouthFrownL/R 0.24`, `mouthShrugLower 0.36`, `jawOpen 0.048` |
| `body.smile = 0.6` | `sal_cigarClench` `0.8500` | `sal_cigarClench` `0.8500` | `0.0000` | `mouthSmileL/R 0.57`, `cheekSquintL/R 0.33`, `mouthFrownL/R 0.16`, `mouthShrugLower 0.24`, `jawOpen 0.072` |
| `body.smile = 0.8` | `sal_cigarClench` `0.8000` | `sal_cigarClench` `0.8000` | `0.0000` | `mouthSmileL/R 0.76`, `cheekSquintL/R 0.44`, `mouthFrownL/R 0.08`, `mouthShrugLower 0.12`, `jawOpen 0.096` |
| `body.smile = 1.0` | `mouthSmileLeft/Right` `0.9500` | `mouthSmileLeft/Right` `0.9500` | `0.0000` | `cheekSquintL/R 0.55`, `jawOpen 0.12`, `sal_cigarClench 0.75`, `mouthFrownL/R 0`, `mouthShrugLower 0` |
| (1) Ease out of spoken line (`B2.r01`, mid-ease `ease=0.5`, `smile=1.0`) | `sal_cigarClench` `0.8750` (`cheekSquintL/R` `0.7324`) | `sal_cigarClench` `0.8750` | `0.0000` | Worst last-frame `cheekSquint` across all 294 Sal lines in `public/faces/` is `B2.r01` (`0.3647`); at `ease=0.0`, `cheekSquintL/R = 0.9147` (`sal_cigarClench = 1.0000`) |
| (2) Smile `1.0` + top temper (step `4`) | `mouthSmileLeft/Right` `0.9500` | `mouthSmileLeft/Right` `0.9500` | `0.0000` | `mouthFrownL/R = 0.30` (`0.4 + 0.3 - 0.4`), `browDownL/R = 0.60`, `eyeSquintL/R = 0.30`, `mouthPressL/R = 0.25`, `noseSneerL/R = 0.25` |
| (3) Smile `1.0` + puff `1.0` | `mouthSmileLeft/Right` `0.9500` | `mouthSmileLeft/Right` `0.9500` | `0.0000` | `cheekSquintL/R = 0.75` (`0.55 + 0.20`), `mouthPucker = 0.50` (`sal-head.rough.glb` omits `mouthPucker`, skipped by `applyFace`) |
| (4) Smile `1.0` + `sal_puffs_faster` | `mouthSmileLeft/Right` `0.9500` | `mouthSmileLeft/Right` `0.9500` | `0.0000` | `cheekSquintL/R = 0.70` (`0.55 + 0.15`), `eyeSquintL/R = 0.12` |

- **Largest single-shape sum across the 8 rendered states**: `0.9500` (`mouthSmileLeft`/`mouthSmileRight`, both unclamped and clamped).
- **Ease-out start (`ease = 0.0`, `B2.r01` + `smile = 1.0`)**: `sal_cigarClench = 1.0000`, `cheekSquintLeft/Right = 0.9147` unclamped.
- **Worst mid-line speaking frame (`face.ts` line 55 + `smile = 1.0`) across all 294 Sal files**: `D1.r03` frame `23` (`cheekSquintLeft = 1.0` in bake + `0.55` from `salSmileMix` = `1.5500` unclamped, clamped to `1.0000` by `face.ts` lines 67–70).
