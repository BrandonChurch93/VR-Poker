# B7671 Paper — Point 4 Confirmation, F2/F3/F4 Root Causes, Lay Scope for `l.1641-1653`, Pale Ridge Audit, and Item 6

**Time**: 2026-12-13, Mountain Time (`America/Boise`)
**Branch**: `agent/world-light-b7623-paper` (base `07307998cb2eca1b0b812caa47e09c7a6c1c002a`)
**Status**: Paper-only reading, NO start. Nothing edited under `src/`, `config/`, `tests/`, or `references/approved/`. No bar MET.

## Guard Check on B7671 (STATED)

All numbers, ratios, spreads, targets, Working Look `1288`, and box ownership (`YOUR boxes` under `B7648 (3)`) in B7671 match our pushed papers (`PAPER_b7642`, `PAPER_b7665_prelaunch`, `PAPER_b7665_result`).

## 5(i). Point 4 Confirmed (MEASURED + STATED)

The lead's reading of our three measured states on `07307998` is **confirmed**:

| State | `room.v1` `donnie_R_hand` (`YOUR box`, target `(152.0, 97.4, 78.1) ± 10`) | `room.v1` `donnie_L_hand` (`YOUR box`, target `(185.0, 115.1, 91.9) ± 10`) | `over` L/R (`lin_px`, R / G / B) | Both rows within `±10`? |
| --- | --- | --- | --- | --- |
| As it stands (`v1_base` / `over_base`) | `(145.65, 100.54, 75.26)` (`-6.35, +3.14, -2.84`, IN) | `(202.81, 125.36, 95.10)` (`+17.81, +10.26, +3.20`, **OUT** in R & G) | `2.884 / 3.997 / 5.882` | **No** (L off its row today) |
| Earlier change (`l.1641-1653`, `v1_changed` / `over_changed`) | `(152.12, 105.00, 78.86)` (`+0.12, +7.60, +0.76`, IN) | `(183.58, 115.91, 84.44)` (`-1.42, +0.81, -7.46`, IN) | `1.700 / 2.577 / 3.544` | **Yes** (`maxAbs 7.60` R, `7.46` L) |
| Way 4 (`bsUp = bsNearFelt`, `0.055/0.090`, `v1_way4` / `over_way4`) | `(148.31, 102.04, 76.41)` (`-3.69, +4.64, -1.69`, IN) | `(170.82, 104.43, 74.87)` (`-14.18, -10.67, -17.03`, **OUT** all 3) | `1.218 / 1.755 / 2.438` | **No** (L under its row) |

The earlier change (`l.1641-1653`) is the one measured state that holds both rows within `±10/255`, and as it stands today Donnie's left hand is off its row by `+17.8` R and `+10.3` G.

## 5(ii). Why F2, F3, and F4 Fell — Omitted / Wrong Terms by File and Line (STATED + MEASURED)

1. **Why F2 (`donnie_R_hand` forecast `R 158..161, G 109..116, B 83..89` vs measured `(148.31, 102.04, 76.41)`) fell high**:
   - **Term left out**: `src/world/lights.ts:1644` (`float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;`) vs Way 4's `bsUp = bsNearFelt`.
   - Our reckoning assumed `donnie_R_hand` on `room.v1` already had `bsUp ≈ 1.0` and scaled `v1_changed` `(152.12, 105.00, 78.86)` upward by the `0.04/0.068 -> 0.055/0.090` ceiling lift (`src/world/lights.ts:220-221`). In fact, from the seat view Donnie's right hand includes tilted knuckle/side facets (`vBodySkinWorldNY < 0.72`) that were uncapped under `l.1644`; setting `bsUp = bsNearFelt` capped those tilted facets and offset the higher ceiling, landing slightly *below* `v1_changed` at `(148.31, 102.04, 76.41)`.
2. **Why F3 (`donnie_L_hand` forecast `R 175..182, G 111..118, B 82..88` vs measured `(170.82, 104.43, 74.87)`) fell high (Outcome C)**:
   - **Term underestimated**: the same `bsUp` normal-gate removal (`src/world/lights.ts:1643-1644`) feeding `capSnippet` (`src/world/lights.ts:1648`).
   - Donnie's tilted left hand had a much larger share of `vBodySkinWorldNY < 0.72` facets than his right hand; forcing `bsUp = bsNearFelt` (`= 1.0`) pulled those tilted facets down to the `0.145` cap ceiling (`l.220-221`), dropping `donnie_L_hand` by `(-12.76, -11.48, -9.57)` from `v1_changed` and pushing all three channels under the `±10` V1 band.
3. **Why F4 (`over_way4` L/R forecast `<= (1.20, 1.30, 1.40)` vs measured `(1.2182, 1.7552, 2.4376)`) fell**:
   - **Terms left out**: `src/world/lights.ts:1634` (`maskExpr`: `float bsMask = smoothstep(0.54, 0.60, diffuseColor.r) * smoothstep(0.20, 0.25, diffuseColor.r - diffuseColor.g) * smoothstep(0.30, 0.36, diffuseColor.r - diffuseColor.b);`), `src/world/lights.ts:1677` (`roughnessFactor = mix(..., max(..., 0.94), bsSkinMask)`), and `src/world/lights.ts:1648` (`capSnippet` scales only `directDiffuse` and `indirectDiffuse`, never `directSpecular` / `indirectSpecular`).
   - On `over_way4`, the flat skin of `over_L` (`82.9%` of the box) actually dropped *below* `over_R` (`(163.3, 88.1, 58.5)` vs `(168.9, 95.5, 63.9)`). The entire remaining L/R ratio (`1.218 / 1.755 / 2.438`, largest in blue) came from the pale knuckle ridge (`17.1%` of `over_L`, `(224.4, 181.4, 158.3)`), where `bsSkinMask` drops toward `0` so the ridge escapes `bsGrade`, `roughMin`, and `capSnippet`.

## 5(iii). What a Lay of the Earlier Change (`l.1641-1653`) Would Take (Worded, Not Typed)

- **Code edit (`src/world/lights.ts`, lines `1641-1653`)**:
  - Lines `1641-1644`: replace the Donnie-only `z`-split `upExpr` (`smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt`) so Donnie uses the shared `smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt` expression already used by Sal and Vince.
  - Line `1645`: remove the Donnie-only `bounceSide` gate (`" * (1.0 - bsUp)"` -> `""`).
  - Lines `1650-1653`: remove the 4-line `bsDonnieL` / `bsDonnieLScale` (`vec3(2.08, 1.26, 1.58)`) lift on Donnie's left hand, while **keeping** the 2-line `bsDonnieNeck` fill (`smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask`, `DONNIE_NECK_FILL_STRENGTH`) intact.
- **Effect on the four other hands and Donnie's neck (MEASURED from kept `v1_base.png` vs `v1_changed.png`, tick `4416`)**:
  - **`0.0 / 255`** max pixel difference across all five: `vince_R_hand`, `vince_L_hand`, `sal_R_hand`, `sal_L_hand`, and `donnie_neck`.
- **Files and written triples needing rebuild / re-measurement (STATED, under B3478)**:
  - **`pipeline/look/film-lab-record.json`**: rebuild via `node tools/record-film-lab.mjs` in the same commit (`src/world/lights.ts` is read by it) and run `tests/world.hand.skin.seat.test.ts` and `tests/world.sal.bodymask.test.ts`.
  - **`tests/world.body.skin.test.ts` lines `30-31` (rough) and `39-40` (film)** and **`pipeline/look/bench/b1332_men_hands_necks/b1332_men_hands_necks_film_pair.record.json` lines `181-220`**: the four Donnie hand triples (`rough.donnie_R_hand`, `rough.donnie_L_hand`, `film.donnie_R_hand`, `film.donnie_L_hand`) would need re-measuring on rough and film tiers (`vince_R/L`, `sal_R/L`, and `donnie_neck` are `0/255` untouched by this change).

## 5(iv). The Pale Ridge on the Far Hand — Light or Form (MEASURED from Kept Stills)

Measuring the pale ridge pixels inside `over_L [2360, 330, 2600, 450]` across all six kept `over` stills (`ridge`: `R >= 210` in `over_way4`, `4,929 px` / `17.1%`; `peak`: `B > 180` in `over_way4`, `945 px` / `3.3%`):

| Kept still | `over_R` mean | `over_L_flat` mean | `over_L_ridge` (`17.1%`) | `over_L_peak` (`3.3%`) |
| --- | --- | --- | --- | --- |
| `over_base` (as-is, `bsDonnieLScale` ON, cap OFF on L) | `(148.9, 81.5, 53.8)` | `(239.7, 140.6, 108.2)` | `(242.4, 190.5, 169.0)` | `(249.3, 212.9, 198.4)` |
| `over_nocap` (cap OFF, `bsDonnieLScale` OFF) | `(245.1, 177.8, 139.2)` | `(225.6, 145.9, 106.2)` | `(240.0, 193.6, 170.5)` | `(248.5, 214.0, 199.1)` |
| `over_changed` (`l.1641-1653`, `0.04/0.068`) | `(151.4, 83.3, 55.1)` | `(177.7, 101.3, 69.1)` | `(225.0, 182.1, 159.1)` | `(241.3, 209.4, 194.0)` |
| `over_way4` (`bsUp = bsNearFelt`, `0.055/0.090`) | `(168.9, 95.5, 63.9)` | `(163.3, 88.1, 58.5)` | `(224.4, 181.4, 158.3)` | `(242.8, 210.3, 195.0)` |

- **Finding (MEASURED)**: **Form + surface paint on the mesh, exposed by the `bsMask` / specular boundary in `lights.ts`**. On the `945` peak ridge pixels, turning `bsDonnieLScale` (`2.08x R`) off (`over_base -> over_nocap`) moves the peak by at most **`3.0 / 255`**, and turning the full Way 4 cap on (`over_nocap -> over_way4`) moves it by at most **`9.0 / 255`** (compared to **`-62.3 / 255`** on adjacent `over_L_flat` skin). That proves the pale ridge sits on pale-painted knuckle-ridge geometry whose low `(r - g)` / `(r - b)` chroma drops `bsMask` (`src/world/lights.ts:1634`) toward `0`, bypassing `bsGrade`, `roughMin = 0.94`, and `capSnippet` (`l.1648`, which also never caps specular).

## 6. Candidate Start Assessment — **NONE**

- **Answer**: **None.** Our paper shows **no** lighting-only setting in `src/world/lights.ts` that reliably keeps both `room.v1` Donnie hand rows of Point 4 within `±10` while cutting the `over` L/R gap meaningfully below `l.1641-1653`'s `(1.700, 2.577, 3.544)`:
  1. At `l.1641-1653`, `room.v1` headroom is already only **`2.4` counts** in green on `donnie_R_hand` (`105.00` vs `107.4`) and **`2.5` counts** in blue on `donnie_L_hand` (`84.44` vs `81.9`).
  2. Lifting the cap threatens `donnie_R_hand` green (and leaves `over_R` flat at `spread 2`), while widening `bsUp` drops `donnie_L_hand` blue out of its `±10` band (Outcome C) without removing the pale knuckle ridge on `over_L` (`bsMask -> 0`, `l.1634`).
  3. Because the near hand's planar mesh form is already with the men's builder (since 6:27 AM) and the far hand's pale ridge is mesh/paint form, no further cap-tuning start is named. The choice stays the lead's.
