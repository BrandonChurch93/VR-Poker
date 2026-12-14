# B7819 Item 2(ii) Paper — Line Keeping Donnie's Right Hand Out on Film & Least Change to Take It In on Both (Not Typed)

- **Timestamp (MT)**: `2026-12-14 11:42 MST` (`MEASURED` by file read)
- **Status**: **On paper only; NOT TYPED.**

---

## Pre-Read Forecast (cast before inspecting `lights.ts:1630–1670` and the two GLBs)

1. `bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt` combined with `bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask` keeps Donnie's right hand out on film (`z <= 0.04`).
2. `donnie-body.rough.glb` vs `donnie-body.film.glb` geometry difference causes the outer wrist in `[835, 445, 895, 470]` to cross `z > 0.04` on rough but not on film.
3. Least change is 1 line on `bsDonnieL` (leaving `bsUp` and the `capStart/capKnee` cap untouched).

---

## 1. Exact Lines Keeping Donnie's Right Hand Out on Film (`MEASURED`)

In `src/world/lights.ts` (`HEAD` `c8544415b5`; subtract `7` lines for `07307998`):
- **`l.1650`** (`upExpr`):
  ```glsl
  float bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt;
  ```
- **`l.1659`** (`donnieHandLift`):
  ```glsl
  float bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask;
  ```
- **Why rough had `[835, 445, 895, 470]` IN (`[-14.1, +3.3, -3.2]`, B7800) while film had it OUT (`[0.0, 0.0, 0.0]`, B7815)**:
  - `public/assets/men/donnie-body.film.glb` separates `donnie_skin` (`donnie_clay_skin`, local `x ∈ [-0.2700, +0.2700]`), so every vertex of Donnie's right hand/wrist at rest sits at `vBodySkinWorldPos.z <= 0.0047 < 0.04` -> `bsUp = 1.0`, `1.0 - bsUp = 0.0`, **`bsDonnieL = 0.0`** (all `6,803` changed film pixels in B7815 lie at `x >= 904`).
  - `public/assets/men/donnie-body.rough.glb` is a single unified `donnie_body` (`donnie_painted`, local `x ∈ [-0.3695, +0.3695]`, `~10 cm` wider), whose outer wrist/sleeve-adjacent skin pixels in `[835, 445, 895, 470]` cross `vBodySkinWorldPos.z > 0.04`, giving `bsUp < 1.0` and `bsDonnieL > 0`.

---

## 2. Least Change to Take Donnie's Right Hand In on Both Rough and Film (`NOT TYPED`)

- **1 line (`src/world/lights.ts:1659`, NOT TYPED)**:
  - Replace:
    ```glsl
    float bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask;
    ```
  - With:
    ```glsl
    float bsDonnieL = bsNearFelt * bsSkinMask;
    ```
- **Why `l.1659` alone (and NOT `l.1650`) is the least change**:
  - Dropping `(1.0 - bsUp)` on `l.1659` takes Donnie's entire right hand AND left hand (`y < 0.94`, skin-masked) into `vec3(1.46)` on both rough and film in **1 line**, while leaving `bsUp` (`l.1650`), `bounceSide` (`l.1651`), and the `capStart = 0.04 / capKnee = 0.068` right-hand luminance cap (`l.1653–1656`) completely untouched.
  - *(Note: because `l.1653–1656` runs right before `l.1659` inside `world.lights:menBodySkinLight`, applying `vec3(1.46)` to `hand_R` after the cap will lift `hand_R` by `1.46x` linear (`~1.19x` sRGB) on top of the capped value.)*

---

## Forecast Verdicts (`MEASURED`)
1. `bsUp` (`l.1650`) + `bsDonnieL` (`l.1659`) keep `hand_R` out on film: **STOOD**.
2. `donnie-body.rough.glb` (`±0.3695`) vs `donnie-body.film.glb` (`±0.2700`) explains the `z > 0.04` difference: **STOOD**.
3. Least change is 1 line on `l.1659` (`bsDonnieL = bsNearFelt * bsSkinMask;`), leaving `bsUp` and the cap untouched: **STOOD**.
