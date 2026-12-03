# M135 Call 228 — Sal Game-Played Smile Measurements

- **Branch**: `agent/faces-sal-smile` (from `origin/agent/faces-sal-smile` `5397f463`)
- **Head used**: Sal's sculpted-lips head from `origin/agent/blender-look` (`ac3ef02f`), exported locally to `out/work/head_ac3ef02f/` (git-ignored, not committed):
  - `sal-head.film.glb` SHA-256: `6fa63f8aee4bb50711eb62fdaf3d0d64f509c88efe5f86e90095dd3c40812123` (68 shapes)
  - `sal-head.rough.glb` SHA-256: `af84db6138bc36cdcdede41d7826a99ef8bfca8b8cb89664e13cb064ea712a8f` (53 shapes)
  - 100% of `salSmileMix` shapes exist in both `film` and `rough`.
- **Config key**: `faces.live.salSmileMix` in `config/showcase.json` (`presets.neutral`, `faces.live.smileMix`, Vince, Donnie, and Sal at `body.smile = 0` untouched):
  ```json
  {
    "mouthSmileLeft": 1.0,
    "mouthSmileRight": 1.0,
    "cheekSquintLeft": 0.25,
    "cheekSquintRight": 0.25,
    "eyeSquintLeft": -0.3,
    "eyeSquintRight": -0.3,
    "eyeWideLeft": 0.82,
    "eyeWideRight": 0.82,
    "browInnerUp": 0.85,
    "browOuterUpLeft": 0.65,
    "browOuterUpRight": 0.65,
    "jawOpen": 0.43,
    "mouthLowerDownLeft": 0.36,
    "mouthLowerDownRight": 0.36,
    "mouthFrownLeft": -1.0,
    "mouthFrownRight": -1.0,
    "mouthShrugLower": -1.5,
    "sal_cigarClench": -0.2
  }
  ```

## Changes from Pass 2 (`5397f463`) for Call 228 (M135)
- **Wide-open round eyes (Call 228 pts 1–2)**: Reduced `cheekSquintLeft/Right` from `0.80` to `0.25`, changed `eyeSquintLeft/Right` from `+0.25` to `-0.30` (clamps to `0` at rest and cancels `temperMix`'s `+0.30` eyeSquint at temper step 4 and `sal_puffs_faster`'s `+0.12`), and added `eyeWideLeft/Right: 0.82` (which `faceAt()` automatically yields via `*(1 - blink)` during blinks).
- **Warm open grin with sculpted lower lip (Call 228 pt 4)**: Raised `jawOpen` from `0.26` to `0.43`, added `mouthLowerDownLeft/Right: 0.36`, removed `mouthUpperUpLeft/Right: 0.12` (avoids sneer on upper lip), and tightened `sal_cigarClench` from `-0.28` to `-0.20` (`0.80` at `smile = 1.0`) so the cigar stays clamped cleanly in the corner.
- **Lifted brows**: Raised `browInnerUp` from `0.75` to `0.85` and `browOuterUpLeft/Right` from `0.55` to `0.65`.

## Rendered Sheets (seat's eye `player` view: 1.2 m, +8 deg)
- `pipeline/look/bench/call228_smile/call228_smile_film.jpg` (V1's Sal beside `body.smile = 0.5` and `1.0` at 2x, plus 6 mixed states and untouched rest)
- `pipeline/look/bench/call228_smile/call228_smile_rough.jpg` (rough-tier parity sheet)

## Measured Shape Sums Across States
All states evaluated through `faceAt()` (`src/faces/face.ts`) with `restOf("Sal")` (`sal_cigarClench: 1`, `mouthFrownLeft/Right: 0.4`, `mouthShrugLower: 0.6`).

| State | Largest unclamped shape | Largest clamped shape | Min unclamped shape | Notes |
| --- | --- | --- | --- | --- |
| `body.smile = 0.0` (Rest) | `sal_cigarClench` `1.0000` | `sal_cigarClench` `1.0000` | `0.0000` | Untouched `presets.neutral` |
| `body.smile = 0.4` | `sal_cigarClench` `0.9200` | `sal_cigarClench` `0.9200` | `eyeSquintL/R` `-0.1200` | `mouthFrownL/R = 0.00`, `mouthShrugLower = 0.00`, `eyeWideL/R = 0.328`, `cheekSquintL/R = 0.10`, `jawOpen = 0.172` |
| `body.smile = 0.5` | `sal_cigarClench` `0.9000` | `sal_cigarClench` `0.9000` | `mouthShrugLower` `-0.1500` | `mouthSmileL/R = 0.50`, `cheekSquintL/R = 0.125`, `eyeWideL/R = 0.41`, `eyeSquintL/R = 0.00`, `browInnerUp = 0.425`, `browOuterUpL/R = 0.325`, `jawOpen = 0.215`, `mouthLowerDownL/R = 0.18` |
| `body.smile = 0.6` | `sal_cigarClench` `0.8800` | `sal_cigarClench` `0.8800` | `mouthShrugLower` `-0.3000` | `mouthSmileL/R = 0.60`, `cheekSquintL/R = 0.15`, `eyeWideL/R = 0.492`, `jawOpen = 0.258` |
| `body.smile = 0.8` | `sal_cigarClench` `0.8400` | `sal_cigarClench` `0.8400` | `mouthShrugLower` `-0.6000` | `mouthSmileL/R = 0.80`, `cheekSquintL/R = 0.20`, `eyeWideL/R = 0.656`, `jawOpen = 0.344` |
| `body.smile = 1.0` | `mouthSmileL/R` `1.0000` | `mouthSmileL/R` `1.0000` | `mouthShrugLower` `-0.9000` | `cheekSquintL/R = 0.25`, `eyeWideL/R = 0.82`, `eyeSquintL/R = 0.00`, `browInnerUp = 0.85`, `browOuterUpL/R = 0.65`, `jawOpen = 0.43`, `mouthLowerDownL/R = 0.36`, `sal_cigarClench = 0.80` |
| (1) Ease out of spoken line (`B2.r01`, `ease=0.5`, `smile=1.0`) | — | `browInnerUp` `1.0000` | — | `eyeWideL/R = 0.979`, `cheekSquintL/R = 0.432`, `mouthSmileL = 0.704`, `sal_cigarClench = 0.90` |
| (2) Smile `1.0` + top temper (step `4`) | `mouthSmileL/R` `1.0000` | `mouthSmileL/R` `1.0000` | `mouthShrugLower` `-0.9000` | `eyeSquintL/R = 0.00` (`0.30 - 0.30`), `eyeWideL/R = 0.82`, `browDownL/R = 0.60`, `mouthFrownL/R = 0.00`, `mouthPressL/R = 0.25`, `noseSneerL/R = 0.25` |
| (3) Smile `1.0` + puff `1.0` | `mouthSmileL/R` `1.0000` | `mouthSmileL/R` `1.0000` | `mouthShrugLower` `-0.9000` | `cheekSquintL/R = 0.45` (`0.25 + 0.20`), `eyeWideL/R = 0.82`, `mouthPucker = 0.50` (omitted on rough, skipped by `applyFace`) |
| (4) Smile `1.0` + `sal_puffs_faster` | `mouthSmileL/R` `1.0000` | `mouthSmileL/R` `1.0000` | `mouthShrugLower` `-0.9000` | `cheekSquintL/R = 0.40` (`0.25 + 0.15`), `eyeSquintL/R = 0.00` (`0.12 - 0.30`), `eyeWideL/R = 0.82` |
| (5) Smile `1.0` + full blink (`blink=1.0`, tick `305`) | — | `eyeBlinkL/R` `1.0000` | — | `eyeWideL/R = 0.0000` (yields cleanly to blink in `face.ts` line 65), lids close without tearing |
| (6) Smile `1.0` + laugh `D1.14` frame `25` | — | `eyeWideL/R`, `browInnerUp`, `cheekSquintL/R` `1.0000` | — | Line owns mouth (`jawOpen = 0.639`, `mouthSmileL = 0.765`), live adds open eyes & raised brows |

- **Largest single-shape sum across all live states**: `1.0000` unclamped and `1.0000` clamped (`mouthSmileLeft`/`mouthSmileRight`).
- **Worst mid-line speaking frame (`face.ts` line 55 + `smile = 1.0`) across all 294 Sal files**: `C2.03` frame `14` (`browInnerUp = 1.0` in bake + `0.85` from `salSmileMix` = `1.8500` unclamped, clamped to `1.0000` by `face.ts` lines 67–70).
