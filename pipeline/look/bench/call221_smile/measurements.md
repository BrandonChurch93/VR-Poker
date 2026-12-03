# M132 Call 221 Pass 2 — Sal Game-Played Smile Measurements

- **Branch**: `agent/faces-sal-smile` (from `origin/agent/faces-sal-smile` `1b3667ed`)
- **Head used**: Sal's newest head from `origin/agent/blender-look` (`4f62a3d4`, base rest mouth sculpt fixed), exported locally to `out/work/head_4f62a3d4/` (git-ignored, not committed):
  - `sal-head.film.glb` SHA-256: `ad97a8a7b8be1d97ed5160c4becfda41dfcf2752c33af3a7c370829ba9ee0807`
  - `sal-head.rough.glb` SHA-256: `276d0815a0a794096f12645d0c8edbfa5bd23688357e51bb09dd828a7d25d5ed`
- **Config key**: `faces.live.salSmileMix` in `config/showcase.json` (`presets.neutral`, `faces.live.smileMix`, Vince, Donnie, and Sal at `body.smile = 0` untouched):
  ```json
  {
    "mouthSmileLeft": 1.0,
    "mouthSmileRight": 1.0,
    "cheekSquintLeft": 0.8,
    "cheekSquintRight": 0.8,
    "eyeSquintLeft": 0.25,
    "eyeSquintRight": 0.25,
    "browInnerUp": 0.75,
    "browOuterUpLeft": 0.55,
    "browOuterUpRight": 0.55,
    "jawOpen": 0.26,
    "mouthUpperUpLeft": 0.12,
    "mouthUpperUpRight": 0.12,
    "mouthFrownLeft": -1.0,
    "mouthFrownRight": -1.0,
    "mouthShrugLower": -1.5,
    "sal_cigarClench": -0.28
  }
  ```

## Rendered Sheets (seat's eye `player` view: 1.2 m, +8 deg)
- `pipeline/look/bench/call221_smile/call221_smile_film.jpg`
- `pipeline/look/bench/call221_smile/call221_smile_rough.jpg`

## Measured Shape Sums Across States
All states evaluated through `faceAt()` (`src/faces/face.ts`) with `restOf("Sal")` (`sal_cigarClench: 1`, `mouthFrownLeft/Right: 0.4`, `mouthShrugLower: 0.6`).

| State | Largest unclamped shape | Largest clamped shape | Min unclamped shape | Notes |
| --- | --- | --- | --- | --- |
| `body.smile = 0.4` | `sal_cigarClench` `0.8880` | `sal_cigarClench` `0.8880` | `mouthShrugLower` `0.0000` | `mouthFrownL/R = 0.00` (`0.4 - 0.4`), `mouthShrugLower = 0.00` (`0.6 - 0.6`), `mouthSmileL/R = 0.40`, `cheekSquintL/R = 0.32`, `eyeSquintL/R = 0.10`, `browInnerUp = 0.30`, `browOuterUpL/R = 0.22`, `jawOpen = 0.104` |
| `body.smile = 0.5` | `sal_cigarClench` `0.8600` | `sal_cigarClench` `0.8600` | `mouthShrugLower` `-0.1500` | `mouthFrownL/R = 0.00` (`-0.10` unclamped), `mouthShrugLower = 0.00` (`-0.15` unclamped), `mouthSmileL/R = 0.50`, `cheekSquintL/R = 0.40`, `eyeSquintL/R = 0.125`, `browInnerUp = 0.375`, `browOuterUpL/R = 0.275`, `jawOpen = 0.13` |
| `body.smile = 0.6` | `sal_cigarClench` `0.8320` | `sal_cigarClench` `0.8320` | `mouthShrugLower` `-0.3000` | `mouthFrownL/R = 0.00` (`-0.20` unclamped), `mouthShrugLower = 0.00` (`-0.30` unclamped), `mouthSmileL/R = 0.60`, `cheekSquintL/R = 0.48`, `eyeSquintL/R = 0.15`, `browInnerUp = 0.45`, `browOuterUpL/R = 0.33`, `jawOpen = 0.156` |
| `body.smile = 0.8` | `mouthSmileLeft/Right` `0.8000` | `mouthSmileLeft/Right` `0.8000` | `mouthShrugLower` `-0.6000` | `cheekSquintL/R = 0.64`, `eyeSquintL/R = 0.20`, `browInnerUp = 0.60`, `browOuterUpL/R = 0.44`, `jawOpen = 0.208`, `sal_cigarClench = 0.776` |
| `body.smile = 1.0` | `mouthSmileLeft/Right` `1.0000` | `mouthSmileLeft/Right` `1.0000` | `mouthShrugLower` `-0.9000` | `cheekSquintL/R = 0.80`, `eyeSquintL/R = 0.25`, `browInnerUp = 0.75`, `browOuterUpL/R = 0.55`, `jawOpen = 0.26`, `mouthUpperUpL/R = 0.12`, `sal_cigarClench = 0.72` |
| (1) Ease out of spoken line (`B2.r01`, mid-ease `ease=0.5`, `smile=1.0`) | `cheekSquintLeft/Right` `0.9824` | `cheekSquintLeft/Right` `0.9824` | `mouthShrugLower` `-0.2873` | `browInnerUp = 0.9775`, `sal_cigarClench = 0.86`; at `ease=0.0`, `browInnerUp = 1.2049` -> `1.0000` clamped (`cheekSquintL/R = 1.1647` -> `1.0000`) |
| (2) Smile `1.0` + top temper (step `4`) | `mouthSmileLeft/Right` `1.0000` | `mouthSmileLeft/Right` `1.0000` | `mouthShrugLower` `-0.9000` | `mouthFrownL/R = 0.00` (`0.4 + 0.3 - 1.0 = -0.30` unclamped), `browDownL/R = 0.60`, `eyeSquintL/R = 0.55` (`0.25 + 0.30`), `mouthPressL/R = 0.25`, `noseSneerL/R = 0.25` |
| (3) Smile `1.0` + puff `1.0` | `mouthSmileLeft/Right`, `cheekSquintLeft/Right` `1.0000` | `mouthSmileLeft/Right`, `cheekSquintLeft/Right` `1.0000` | `mouthShrugLower` `-0.9000` | `cheekSquintL/R = 1.00` (`0.80 + 0.20`), `mouthPucker = 0.50` (`sal-head.rough.glb` omits `mouthPucker`, skipped by `applyFace`) |
| (4) Smile `1.0` + `sal_puffs_faster` | `mouthSmileLeft/Right` `1.0000` | `mouthSmileLeft/Right` `1.0000` | `mouthShrugLower` `-0.9000` | `cheekSquintL/R = 0.95` (`0.80 + 0.15`), `eyeSquintL/R = 0.37` (`0.25 + 0.12`) |

- **Largest single-shape sum across the 9 active rendered states**: `1.0000` unclamped and `1.0000` clamped (`mouthSmileLeft`/`mouthSmileRight`, and `cheekSquintLeft`/`cheekSquintRight` in `smile 1.0 + puff 1.0`).
- **Ease-out start (`ease = 0.0`, `B2.r01` + `smile = 1.0`)**: `browInnerUp = 1.2049` unclamped -> `1.0000` clamped (`cheekSquintLeft/Right = 1.1647` -> `1.0000`).
- **Worst mid-line speaking frame (`face.ts` line 55 + `smile = 1.0`) across all 294 Sal files**: `D1.r03` frame `23` (`cheekSquintLeft = 1.0` in bake + `0.8` from `salSmileMix` = `1.8000` unclamped, clamped to `1.0000` by `face.ts` lines 67–70).
