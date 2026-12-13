# B7675 Item 8 — Vince's Right Hand: What Moves It by File and Line (Paper Only, No Start)

- **Time (MEASURED)**: `2026-12-13 07:13 AM MST`
- **Base commit (MEASURED)**: `07307998cb2eca1b0b812caa47e09c7a6c1c002a`
- **Branch (MEASURED)**: `agent/world-light-b7675-scratch`
- **Subject (STATED / MEASURED)**: Vince's right hand on `room.v1` (`hand.before-draw`, `seed 1987`, `tick 33`) reads brighter than its written rough row `[185.2, 115.8, 89.1]` by **`+21.7 R, +25.5 G, +22.2 B`** on its own skin pixels (`[206.9, 141.3, 111.3]` vs V1 `[190.6, 115.7, 92.1]`, excess `+16.3 R, +25.6 G, +19.2 B`).

## Every Lever by File and Line, Each with a FORECAST

### 1. `src/world/lights.ts:210-211` (`MEN_BODY_SKIN_GRADE.vince.capStart`, `capKnee`) -> `l.1644, 1646-1649` (`bsUp`, `capSnippet`)
- **As-is (MEASURED)**: `capStart: 0.120`, `capKnee: 0.055`, gated by `bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt`.
- **Mechanism (STATED)**: Vince's `capStart` (`0.120`) is `3x` Donnie's (`0.04`), so bright upward-facing skin on Vince's right hand passes uncompressed until linear luminance `bsY > 0.120`.
- **FORECAST**: Lowering `capStart` (e.g. `0.120 -> 0.065..0.080`) and/or `capKnee` (`0.055 -> 0.035..0.045`) compresses bright upward-facing pixels on `vince_R_hand` by `~12-22 / 255` on both rough and film. Because `bsCapScale` is a scalar multiplier on `directDiffuse` and `indirectDiffuse`, it pulls R, G, and B down proportionally (cannot reduce green `+25.6` more than red `+16.3`). Also compresses upward-facing pixels on `vince_L_hand` where `bsY > capStart`. Leaves Vince's head, Sal, and Donnie at `0.0 / 255`.

### 2. `src/world/lights.ts:207-209` (`MEN_BODY_SKIN_GRADE.vince.shadowBounce`, `shadowLo`, `shadowHi`) -> `l.1683`
- **As-is (MEASURED)**: `shadowBounce: [0.92, 0.78, 0.88]`, `shadowLo: 0.02`, `shadowHi: 0.36`.
- **Mechanism (STATED)**: Vince's `shadowHi` (`0.36`) is the highest of the three men (Sal `0.16`, Donnie `0.28`), and his `shadowBounce` (`[0.92, 0.78, 0.88]`) is `~2x` Donnie's (`[0.45, 0.30, 0.36]`). `bsShadow = smoothstep(0.36, 0.02, bsDirectY)` keeps additive `indirectDiffuse` active even on well-lit right-hand pixels (`bsDirectY` up to `0.36`) near the felt (`y < 1.02`).
- **FORECAST**:
  - Lowering `shadowHi` alone (`0.36 -> 0.18..0.22`) cuts additive bounce specifically on mid-lit `vince_R_hand` pixels (`~6-14 / 255` drop) while preserving deep-shadow `vince_L_hand` pixels (`bsDirectY < 0.15`).
  - Lowering `shadowBounce` (`l.207`) cuts both hands, darkening `vince_L_hand` MORE than `vince_R_hand` because `vince_L_hand` has higher `bsShadow`.
  - Leaves Vince's head, Sal, and Donnie at `0.0 / 255`.

### 3. `src/world/lights.ts:205, 212` (`MEN_BODY_SKIN_GRADE.vince.grade`, `roughComp`) -> `l.1610-1612, 1668-1670`
- **As-is (MEASURED)**: `grade: [0.71, 0.79, 1.05]`, `roughComp: [1.04, 0.96, 0.90]` (effective rough `[0.7384, 0.7584, 0.9450]`, film `[0.71, 0.79, 1.05]`).
- **Mechanism (STATED)**: Multiplies `diffuseColor.rgb` inside `bsSkinMask` on all three Vince body-skin materials (`vince_clay_skin`, `vince.built.clay`, `vince_painted`, `l.228-230`). Notice G (`0.79`) and B (`1.05`) are elevated above R (`0.71`), directly contributing to the `+25.6 G / +19.2 B` excess over `+16.3 R`.
- **FORECAST**: Reducing `grade` per channel (especially G and B) lowers `vince_R_hand` by `~15-26 / 255` with exact chromatic control on both tiers (or `roughComp` on rough only). **Coupling**: lowers `vince_L_hand` by the exact same multiplicative ratio. Leaves Vince's head, Sal, and Donnie at `0.0 / 255`.

### 4. `src/world/lights.ts:868-874` (`MEN_HAND_SPECS` for `vince.built.clay`, `vince_clay_skin`, `vince_painted`) -> `l.1731-1765`
- **As-is (MEASURED)**:
  - Film (`vince.built.clay`, `vince_clay_skin`, `l.869-870`): `scale: vec3(0.720, 0.525, 0.325)`, `mask: null`.
  - Rough (`vince_painted`, `l.871-874`): `scale: vec3(0.790, 0.670, 0.520)`, `mask: smoothstep(0.24, 0.34, diffuseColor.r - diffuseColor.b) * smoothstep(0.10, 0.16, diffuseColor.b)`.
- **Mechanism (STATED)**: Wraps `menBodySkinV3` on `lights_fragment_end` (`l.1748, 1754`) and scales both `directDiffuse` and `indirectDiffuse` by `mhScale`. On `vince_painted`, the mask at `l.873` reads the already-graded `diffuseColor` (`l.1669`).
- **FORECAST**: Lowering `vince_painted.scale` (`l.872`) trims rough Vince hands per channel (and `l.869-870` trims film Vince hands per channel). Same coupling as Lever 3: moves `vince_L_hand` down in lockstep with `vince_R_hand`. Leaves Vince's head, Sal, and Donnie at `0.0 / 255`.

### 5. `config/look.json:41, 44-73` (`lightGroups.lamp.men.seats.vince`, `top`, `fill`) -> `src/world/lights.ts:953-955`
- **As-is (MEASURED)**: `seats.vince: 1.0`, `top.strength: 6.2` (`16 deg`), `fill.strength: 1.88` (`14 deg`).
- **FORECAST**: Lowering `seats.vince` (`l.41`) darkens Vince's head, face, eyes, and torso alongside his hands (undesirable collateral on Vince's face look); lowering `top`/`fill` (`l.52, 72`) also moves Sal and Donnie. Not a hand-isolated lever.

## Pre-Edit Observation on Vince's Left Hand Box (MEASURED on existing `07307998` rough `v1_base.png`)

- On existing `07307998` rough `v1_base.png` (no new start), `vince_L_hand`'s Dec 6 `gameBox` `[415, 420, 445, 444]` reads `[99.6, 60.0, 42.6]` vs its recorded row `[209.7, 136.1, 110.7]`, and skin pixels inside `[385, 405, 470, 475]` read `[167.4, 107.8, 83.1]` — well **below** V1 `[217.2, 139.0, 107.4]`.
- **Implication (RECKONED)**: Because `vince_R_hand` is bright (`+21.7, +25.5, +22.2` above its row) while `vince_L_hand` sits darker, a pure global scale (Lever 3 or Lever 4 alone) would deepen `vince_L_hand`'s deficit, whereas **Lever 1 (`capStart`/`capKnee`) + Lever 2 (`shadowHi` trim)** selectively pull down the bright upward-facing `vince_R_hand` while sparing shadowed `vince_L_hand` (with a small G/B trim on Lever 3 only if needed after measuring both hands on rough and film).
