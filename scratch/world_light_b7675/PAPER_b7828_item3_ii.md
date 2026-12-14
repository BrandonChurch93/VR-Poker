# B7828 Item 3(ii) Paper — Least Change for `menHandLight` Post-Grade Mask Collapse (NOT TYPED)

- **Timestamp (MT)**: `2026-12-14 12:08 MST` (`MEASURED` by file read & `RECKONED` by linear sum)
- **Status**: **On paper only; NOT TYPED; nothing offered; no start.** Pushed via GitHub Contents API per B7828 Item 3.

---

## Pre-Read Forecast (cast before grepping `tests/` for `MEN_HAND_SPECS` / `menHandLight`)

1. Least change: 2 lines (`src/world/lights.ts:873` and `l.879`), replacing the post-grade `diffuseColor` mask expressions with `"bsSkinMask"`.
2. Linear effect: large darkening/warming drop on rough Vince hands/neck (`~-20% R / -32% G / -47% B` linear) and rough Donnie hands/neck (`~-19..24% R / -26..32% G / -33..39% B` linear); `0.0` on Sal.
3. Tests turning red: expected a unit test asserting the literal mask string, `world.sal.bodymask.test.ts` on `film-lab-record.json` hash unless rebuilt, and rough hand seat/fan luminance checks.

---

## 1. Least Change (`NOT TYPED`)

- **File & lines**: `src/world/lights.ts` **`l.873`** (`vince_painted.mask`) and **`l.879`** (`donnie_painted.mask`) — **2 lines**.
- **Change in words**: replace both post-`bsGrade` `diffuseColor` smoothstep expressions with **`"bsSkinMask"`**, which is already declared at file scope (`float bsSkinMask = 0.0;`, `lights.ts:1665`) and computed from raw `COLOR_0` at `#include <color_fragment>` inside `world.lights:menBodySkinColor` before `bsGrade` runs. Zero new uniforms, zero new varyings, zero change to film (`mask: null`).
- *(Alternative if intending to exclude neck `y >= 0.94`: `"bsSkinMask * (1.0 - smoothstep(0.94, 1.02, vBodySkinWorldPos.y))"`, still 2 lines on `l.873` & `l.879`.)*

---

## 2. Effect by Sum on Each Man's Rough Hands & Neck (`RECKONED` from `MEASURED` `COLOR_0` means)

| Man & Region | Live `menHandLight` Mask -> New | Live Linear `mhScale` | New Linear `mhScale` | Linear Ratio (`new / live`) | Approx. sRGB Shift |
|---|---:|---|---|---|---|
| **Vince rough hands** (`1,564` verts) | `0.0417 -> 1.0000` | `[0.9912, 0.9862, 0.9800]` | `[0.7900, 0.6700, 0.5200]` | **`[0.797, 0.679, 0.531]`** (`-20.3% R, -32.1% G, -46.9% B`) | `~-10% R, -16% G, -25% B` |
| **Vince rough neck** (`220` verts) | `0.0428 -> 1.0000` | `[0.9910, 0.9859, 0.9795]` | `[0.7900, 0.6700, 0.5200]` | **`[0.797, 0.680, 0.531]`** (`-20.3% R, -32.0% G, -46.9% B`) | `~-10% R, -16% G, -25% B` |
| **Donnie rough hands** (`1,303` verts) | `0.2598 -> 1.0000` | `[0.9376, 0.9156, 0.8974]` | `[0.7600, 0.6750, 0.6050]` | **`[0.811, 0.737, 0.674]`** (`-18.9% R, -26.3% G, -32.6% B`) | `~-9% R, -13% G, -16% B` |
| **Donnie rough neck** (`35` verts) | `0.0299 -> 1.0000` | `[0.9928, 0.9903, 0.9882]` | `[0.7600, 0.6750, 0.6050]` | **`[0.766, 0.682, 0.612]`** (`-23.5% R, -31.8% G, -38.8% B`) | `~-11% R, -16% G, -20% B` |
| **Sal rough hands / neck** | N/A | `[1.000, 1.000, 1.000]` | `[1.000, 1.000, 1.000]` | **`1.000`** (`0.0` change) | `0.0` |

---

## 3. Tests of Record Reading Those Lines & Which Would Turn Red (`MEASURED` by file)

- **Literal `MEN_HAND_SPECS` / `menHandLight` string tests**: **NONE** (`rg` across all of `tests/` returned `0` matches).
- **`tests/world.sal.bodymask.test.ts`** (B3478): **WOULD TURN RED** on the `film-lab-record.json` hash check (`lights.ts` hash mismatch) unless `node tools/record-film-lab.mjs` is rebuilt in the same commit.
- **`tests/world.body.skin.test.ts`**: reads `MEN_BODY_SKIN_MATS` / `bsSkinMask` on `vince_painted` & `donnie_painted`; **STAYS GREEN** (does not assert `menHandLight` text or live rendered pixels; its RGB checks at `l.110` read static constants).
- **`tests/world.hand.skin.seat.test.ts`** & **`tests/world.hand.skin.test.ts`**: read **player** hands (`right_hand_clay`, `left_hand_clay`), NOT `vince_painted` or `donnie_painted`; **STAY GREEN**.
- **`tests/world.hand.fan-skin.browser.test.ts`**: reads player/man card-hand vs rest-hand `restP90 > 100` & `fanP90 >= 0.78 * restP90`; **EXPOSED** if any Vince/Donnie rough hand falls below `restP90 > 100` under the `-19..-32%` linear darkening (exact live value `UNKNOWN` without a draw).
- **`tests/world.donnie.neckstep.test.ts`**: reads Donnie head/neck step; **EXPOSED** on rough if Donnie's body neck drops `-23.5% R / -31.8% G / -38.8% B` linear beneath the head collar seam (live value `UNKNOWN` without a draw).

---

## Forecast Verdicts (`MEASURED`)
1. Least change is 2 lines (`lights.ts:873, 879` -> `"bsSkinMask"`): **STOOD**.
2. Linear drop magnitude on Vince/Donnie rough hands & neck, `0.0` on Sal: **STOOD**.
3. Tests turning red: **FELL** on unit string test (`0` tests check literal `MEN_HAND_SPECS` mask text); **STOOD** on `world.sal.bodymask.test.ts` hash check and rough hand/neck exposure.
