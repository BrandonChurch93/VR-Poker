# Paper: B7943 Review — F3 Root Cause, Forecast Method, Commit Verdict, and F5 Correction

## Misses First
1. **F5 FELL by its own words (`3/6 STOOD`, `3/6 FELL` on B7941, not `4/6 STOOD`)**: `f1014a0060` stated `F5 (collateral): 0 diff px on Vince, player hands, table, all 3 heads, Sal in b570dea921, and Donnie in afe4d92eb1.` Our `table_felt` box `[380, 430, 880, 580]` held `104` changed px at `x = 875..879` in `b570dea921`, so F5 fell regardless of those pixels lying on Donnie's left fingertip.
2. **B7941 3(c) staging path**: our home repo working tree `/home/user/workspace/VR-Poker` stayed untouched (`git status --short` empty, `MANIFEST 15 OK`), and PNGs were written only to `/dev/shm/b7938_rough_out/`, but helper scripts and the temporary sheet JPG were staged in `/tmp/` before pushing to `scratch/world_light_b7675/`. From B7943 onward, all temporary files stay strictly inside `/dev/shm/`.

## (a) Why F3 Fell, by Line of `src/world/lights.ts` at `b570dea921`
- Line `1641` (`const upExpr = "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;"`) replaced `2bfb9f199c` line `1643` (`smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt`).
- At line `1645` (`capSnippet`: `if (bsUp > 0.001 && bsY > 0.0400)`), moving `bsUp` from a Z-gate to an `NY`-gate split `donnie_hand_L [885, 465, 935, 505]` (`2,000` px) into two opposing sets (`MEASURED` from kept `/dev/shm` PNGs):
  - **`322` px darkened** (`mean dR = -49.4`, `min -101` sRGB): upward-facing top pixels (`NY > 0.32`) newly caught by the `0.04 / 0.068` soft-knee cap.
  - **`1,110` px brightened** (`mean dR = +37.8`, `max +115` sRGB): side-facing pixels (`NY < 0.72`) previously crushed by the old Z-gated `0.04 / 0.068` cap, now released from the cap while line `1649` (`bsDonnieL = smoothstep(0.04, 0.24, vBodySkinWorldPos.z)` with `vec3(1.35, 1.55, 1.55)`) lifts them.
  - Net mean R delta: `(+37.8 * 1110 - 49.4 * 322) / 2000 = +13.0` sRGB (`171.2 -> 184.3`), above our `140–165` forecast.
- **File vs start**: `src/world/lights.ts` shows the exact gate formulas, cap knee (`0.04 / 0.068`), and lift multipliers; only a rendered start shows the per-pixel `(NY, z, bsY)` joint distribution in `donnie_hand_L` (`1,110` released vs `322` newly capped px).

## (b) Forecast Method for an R Mean Under a Moving Cap Gate
- **Sum**: convert each base pixel sRGB to linear `L_0`, compute `Y_0 = dot(L_0, [0.2126, 0.7152, 0.0722])`, apply `Y_1 = capStart + (Y_0 - capStart) * capKnee / (capKnee + Y_0 - capStart)` where `Y_0 > capStart`, and scale `L_1 = L_0 * (Y_1 / Y_0)` back to sRGB. When a cap's gate switches axes (Z -> NY) without a normal buffer, bracket both extremes (`bsUp = 0` uncapped vs `bsUp = 1` capped).
- **Error bar**: `+/- 6 sRGB` on a new cap over a fixed gate (ACES filmic rolloff + partial `bsUp` in `0.32..0.72`); `+/- 20 sRGB` when a cap gate changes axis.
- **What it gives on F4 and F3**:
  - F4 (`afe4d92eb1`): `sal_hand_R_full` predicts `R = 143.1 +/- 6` (actual `148.5`, error `-5.4`); `sal_hand_R_tight` predicts `127.6 +/- 6` (actual `131.5`, error `-4.0`) — both inside `+/- 6`.
  - F3 (`b570dea921`): bracketing uncapped release (`~188`) vs full cap (`~155`) gives `155–190` (actual `184.3`, inside bracket).

## (c) Keep as Scratch or Drop (Nothing Offered)
- **`afe4d92eb1` (Sal two cap lines)**: **KEEP AS SCRATCH** — drops Sal's right hand from `26.64%` (`373/1,400`) to `0.00%` (`0/1,400`) burnt across all three boxes with `0` collateral px; next form needs no line change unless a film read shows `sal_hand_R` (`8.45%` burnt on film base) needs line `200` `capStart` lowered from `0.30` to `0.26`.
- **`b570dea921` (Donnie near-hand form)**: **KEEP AS SCRATCH** — removes the flat coral blow-out on Donnie's near hand (`1/2,000 = 0.05%` burnt, `0` diff px on neck/throat/far hand); next form (if `184.3` R is too bright or `1/2,000` burnt px must reach `0`) would trim line `1649` lift from `vec3(1.35, 1.55, 1.55)` to `vec3(1.22, 1.45, 1.45)`.

## (d) The 104 px Inside `table_felt [380, 430, 880, 580]`
- **Exact quote of `f1014a0060`**: `F5 (collateral): 0 diff px on Vince, player hands, table, all 3 heads, Sal in b570dea921, and Donnie in afe4d92eb1.` (No other line in `f1014a0060` names `table_felt`.)
- **Verdict**: **F5 FELL by its own words** (`104 != 0` inside `table_felt [380, 430, 880, 580]`).
- **Reworded rule (checkable from print alone)**: `Collateral diff px = 0 everywhere outside the declared target bounding box (Donnie left hand: [865, 430, 1030, 550]; Sal right hand: [530, 355, 625, 420]); table_felt box defined as [380, 430, 864, 580] so it does not overlap Donnie's left fingertip.`
