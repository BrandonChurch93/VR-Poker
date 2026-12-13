# B7642 World-Light Paper (No Start) + Working Look Sheet

- Base commit: `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`agent/world-light-b7623-paper`).
- Prior run cited: START 4 (`db75edc2e1` / pre-launch `6263073cf8`).
- Guard check on B7642: STATED — all hashes (`6263073cf8`, `db75edc2e1`, `07307998`), counts (`8 of 14` forecasts fell: 1 on `over`, 6 on `v1 gameBox`, 0 on seconds, 1 on least memory), and names in B7642 match our pushed papers.
- No browser, Vite, build, film, or edit under `src/`, `config/`, `tests/`, or `references/approved/`.

## 5(i). What each of the three changed lines in `src/world/lights.ts:1641-1653` does, and which carries most of the change

1. `upExpr` (`src/world/lights.ts:1641-1644`):
   - **Before** (STATED from `07307998`): `float bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt;` — keyed by world `z` (`z < 0.04` = right hand gets `bsUp = 1`; `z > 0.24` = left hand gets `bsUp = 0`).
   - **After**: `float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;` — keyed by world-space normal `y` (`vBodySkinWorldNY` from `lights.ts:1629`), so `capSnippet` (`lights.ts:1646-1649`, `capStart = 0.04, capKnee = 0.068` at `lights.ts:220-221`) caps only upward-facing facets (`NY > 0.32`, full cap at `NY >= 0.72`) on both hands instead of capping the whole right hand and none of the left hand.
2. `bounceSide` (`src/world/lights.ts:1645`):
   - **Before**: `entry.man === "donnie" ? " * (1.0 - bsUp)" : ""` — multiplied Donnie's `shadowBounce` (`[0.45, 0.30, 0.36]`, `lights.ts:217`) by `(1.0 - bsUp)`, giving shadow bounce only to the `z > 0.24` (left) hand and zero to the `z < 0.04` (right) hand.
   - **After**: `""` — both hands receive the same `shadowBounce` gated only by `bsShadow * bsNearFelt * bsSkinMask` (`lights.ts:1683`).
3. `donnieHandLift` (`src/world/lights.ts:1650-1653`):
   - **Before**: computed `float bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask;` and multiplied `reflectedLight.directDiffuse *= mix(vec3(1.0), vec3(2.08, 1.26, 1.58), bsDonnieL);` on the left hand only, alongside `bsDonnieNeck`.
   - **After**: removed `bsDonnieL` and its `vec3(2.08, 1.26, 1.58)` direct-diffuse multiplier; kept `bsDonnieNeck` unchanged.

**Which carries most of the change (RECKONED from shader math + MEASURED Start 4 numbers):**
- `donnieHandLift` (`l.1650-1653`) carries **most of the change** on Donnie's left hand. In `over_base`, `over_L` was `(239.14, 154.33, 124.82)` (`lin_px (0.8655, 0.3331, 0.2158)`); in `over_changed`, `over_L` fell to `(189.84, 124.19, 94.32)` (`lin_px (0.5311, 0.2253, 0.1365)`), a linear drop of `1.63x` in R, `1.48x` in G, and `1.58x` in B — closely tracking the removal of `vec3(2.08, 1.26, 1.58)` on `directDiffuse` (plus the partial upward-normal capping from `upExpr` on the top facets of L). By contrast, `bounceSide` (`l.1645`) is gated by `bsShadow = smoothstep(0.28, 0.01, bsDirectY)` (`lights.ts:218-219, 1683`), so on the brightly lit top of `over_R` (`bsDirectY` well above `0.28`), `bsShadow ≈ 0` and removing `bounceSide` barely moved `over_R` (`+2.55/+1.79/+1.29` sRGB, mostly from `upExpr` releasing the slightly tilted edges of `over_R` from the `z`-cap).

## 5(ii). What still makes the left hand 1.700 / 2.577 / 3.544 times the right in `over_changed`

- **Primary cause (MEASURED from `over_changed.png` pixel distribution + Working Look JPG + `src/world/lights.ts`)**: **another term still gated by `bsUp` — specifically `capSnippet` (`src/world/lights.ts:1646-1649`) reading `MEN_BODY_SKIN_GRADE.donnie.capStart = 0.04, capKnee = 0.068` (`src/world/lights.ts:220-221`) together with `upExpr = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt` (`src/world/lights.ts:1644`) and `vBodySkinWorldNY` (`src/world/lights.ts:1629`).**
  - MEASURED on `over_changed.png`:
    - `over_R (1080,300)-(1380,560)`: 100.0% skin (`78,000/78,000` px), `R` percentiles `p10/p50/p90 = 148 / 149 / 159`. The flat-upward back of Donnie's right hand has `vBodySkinWorldNY >= 0.72`, so `bsUp ≈ 1.0` and `capSnippet` hard-compresses its linear luminance to `< 0.04 + 0.068 = 0.108` (`R ≈ 149`).
    - `over_L (2360,330)-(2600,450)`: 100.0% skin (`28,800/28,800` px), `R` percentiles `p10/p50/p90 = 147 / 194 / 227`. Its bottom 10% (`p10 = 147`, the flat-upward facet) matches `over_R` (`148/149`), while its tilted facets (`vBodySkinWorldNY < 0.72`, down to `< 0.32`) have `bsUp -> 0`, escaping `capSnippet` and rising to `R = 227`.
    - Visually confirmed in `b7642_donnie_over_pair.jpg`: on `over_changed`, the sloped lower knuckles of Donnie's **right** hand (`y ≈ 600..900`, where `NY < 0.32`) escape `capSnippet` and match the bright peach facets of his left hand, while the flat top of his right hand (`over_R`) stays crushed to flat brown.
- **Secondary possibilities to rule out in the next start (UNKNOWN until measured)**: real lamp/shadow asymmetry from `world.light.lamp` (`src/world/lights.ts:906-915`, `castShadow = true`, `config/look.json` `lightGroups.lamp`) and `world.light.man-top-donnie` / `world.light.man-fill-donnie` (`src/world/lights.ts:957-960`, `977-990`), plus `world.light.neon` (`src/world/lights.ts:962-964`).

## 5(iii). Why the Start 4 forecast fell high

1. **`over_changed` L/R forecast (`(1.00-1.25, 1.00-1.25, 1.00-1.25)` vs measured `(1.700, 2.577, 3.544)`)**: we assumed that replacing `z`-based `bsUp` with `vBodySkinWorldNY`-based `bsUp` would treat `over_R` and `over_L` symmetrically. In fact, at tick `38,936`, `over_R` lies on a flat upward-facing back-of-hand plane (`NY >= 0.72`, fully compressed by `capStart = 0.04, capKnee = 0.068` to `R ≈ 149`), whereas `over_L` spans tilted facets (`NY < 0.72`) that escape the cap up to `R = 227`.
2. **`room.v1` `gameBox` forecast (6 of 6 fell)**: we forecast `gameBox` numbers using the Dec 6 tick-`33` V1 targets (`(152, 97, 78)` R / `(185, 115, 92)` L), without checking whether `gameBox R [852, 446, 878, 465]` still landed on Donnie's right hand at tick `4416`. MEASURED on `v1_base.png` / `v1_changed.png`: only `27 / 494` pixels (`5.5%`) in `gameBox R [852, 446, 878, 465]` even touch Donnie's right hand (`x >= 875`); `94.5%` are off-hand background/rail/felt, dragging `gameBox R` down to `(123.27, 90.14, 71.50)`. On `YOUR boxes` (which sit on Donnie's hands), `v1_changed` landed at R `(152.12, 105.00, 78.86)` and L `(183.58, 115.91, 84.44)` — within `7.6 / 255` of the V1 reference.
3. **Least-memory forecast (`>= 5,500 MB` vs measured `5,152 MB`)**: we underestimated Chromium + SwiftShader + Vite peak working set on two `2720x1530` draws (`~1,200 MB` drop from `6,348 MB` start to `5,152 MB` low, still `2,152 MB` above the `3,000 MB` floor).

## 5(iv). Which file holds the game's box for Donnie's right hand, whether a test of record reads it, and what it then measures

- **File and lines (STATED from `07307998`)**: `pipeline/look/bench/b1332_men_hands_necks/b1332_men_hands_necks_film_pair.record.json`, lines `188-193`: `"donnie_R_hand": { ..., "gameBox": [852, 446, 878, 465], ... }` (recorded Dec 6, 2026 on `room.v1`, `1280x720`, `hand.before-draw`, seed `1987`, tick `33`).
- **Does a test of record read it?**: **No** (STATED from `07307998` + `rg "b1332_men_hands_necks|gameBox" tests/` -> zero hits). The only body-skin test of record, `tests/world.body.skin.test.ts` (lines `13-43, 105-114`), hardcodes the `V1_BOXES` and `MEASURED` RGB triples from that Dec 6 tick-`33` record and checks `|MEASURED[tier][name][c] - V1_BOXES[name][c]| <= 10`; it never reads `b1332_men_hands_necks_film_pair.record.json` or any pixel box coordinates.
- **What `[852, 446, 878, 465]` measures on `07307998` `room.v1` at tick `4416` (MEASURED from `v1_base.png` / `v1_changed.png`)**: `467 / 494` pixels (`94.5%`) are **off Donnie's right hand** (warm brown rail/table/background to the left of the hand, which starts at `x = 875`), and only `27 / 494` pixels (`5.5%`) lie on Donnie's right hand, yielding `(123.27, 90.14, 71.50)` on `v1_base` and `(124.45, 90.88, 72.15)` on `v1_changed`. Nothing changed.

## 5(v). The ONE start named next (not launched)

- **Scope**: ONE rough-tier start (1 Vite + 1 Chromium, `2720x1530`, `night.first`, seed `1987`, tick `38,936`, 2 fresh-load `over` stills only — no `room.v1`, no `src/` edit, route-served `src/world/lights.ts` on `/dev/shm/b7623_tree`):
  1. **`over_nocap`**: same 3 changes as `over_changed` (`l.1641-1653`), PLUS `MEN_BODY_SKIN_GRADE.donnie.capStart = 0, capKnee = 0` (`lights.ts:220-221`) so `capSnippet` is disabled on Donnie's hands.
  2. **`over_nocap_noshadow`**: same as `over_nocap`, PLUS `lamp.castShadow = false` (`lights.ts:908`) to separate any real overhead lamp shadow on Donnie's right hand from `capSnippet`.
- **Written outcomes before launch**:
  - **Outcome A (`capSnippet` is the dominant cause)**: on `over_nocap`, `over_R` jumps from `(151, 83, 55)` into `(185-230, 115-150, 80-115)`, `over_L` rises modestly (`p10` lifts off `147`), and linear L/R drops from `(1.700, 2.577, 3.544)` to `<= (1.25, 1.35, 1.45)` in all three channels, with `over_nocap_noshadow` moving L/R by `< 0.15`.
  - **Outcome B (overhead lamp shadow is a major cause alongside `capSnippet`)**: `over_nocap` leaves L/R `> 1.35` in at least one channel, and `over_nocap_noshadow` drops L/R by `>= 0.25` into `<= (1.25, 1.25, 1.25)`.
  - **Outcome C (neither — another lamp/material term drives it)**: `over_nocap_noshadow` still leaves L/R `> 1.35` in any channel; next inspection shifts to `men.donnie.top/fill` cone aim (`lights.ts:987-990`) and `donnie-body.rough.glb` vertex colors.
- **Seconds (low / high)**: `48 s` low / `75 s` high (2 fresh `2720x1530` stills at `~25-30 s` each, vs `92.97 s` for 4 stills in Start 4).
- **Lows of memory and root**: memory low `>= 4,900 MB` (well above the `3,000 MB` floor); root `/` free low `>= 1,800 MB` (scratch output stays on `/dev/shm`, well above the `1,000 MB` floor).

## 6. Working Look JPG sheet

- Path on `agent/world-light-b7623-paper`: `scratch/world_light_b7623/b7642_donnie_over_pair.jpg`
- Generator (no page started): `scratch/world_light_b7623/make_sheet_b7642.py`
- Size & dims (MEASURED): `529,988` bytes (`517.6 KB`, `< 1 MB`), `3756 x 1076` (`1870 x 1000` 1:1 drawn-size crop `[850, 180, 2720, 1180]` of `over_base` left and `over_changed` right, `16 px` gap, `76 px` header bar).
- SHA-256 (MEASURED): `49fe37c766d7d7c3c7d4cce0842e44fe29b6cdaf89918edeb87e6a067fcc68b6`
- Visually inspected before push; hand pixels unaltered.
