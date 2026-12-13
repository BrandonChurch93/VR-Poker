# B7656 Pre-Launch Paper: Cap Audit (4(i)-(iv)), Cheek Bounce Ground (6), and 3-Still Cap-Sweep Forecast (5)

- Branch: `agent/world-light-b7623-paper`, base `07307998cb2eca1b0b812caa47e09c7a6c1c002a`.
- Guard check on B7656 (STATED): all hashes (`2eecbf5c`), ratios (`1.700, 2.577, 3.543` -> `0.862, 0.806, 0.836`), percentiles (`148/149/159`, `243/246/247`, `147..227`), line numbers (`lights.ts:1052`), and seconds (`58.13 s`) in B7656 match our pushed papers.

## Item 3 — Check on the lead's reading of the boxes

- **Confirmed (MEASURED)**: the lead's reading is right. With the cap ON (`over_changed`), `over_R` is flat at `R p10/p50/p90 = 148 / 149 / 159` (spread `11`). With the cap OFF (`over_nocap`), `over_R` is even flatter near white at `R p10/p50/p90 = 243 / 246 / 247` (spread `4`). Because the back of Donnie's right hand in `over_R` is a broad, nearly planar upward-facing surface directly under the overhead lamp, removing the cap trades a flat mid-brown plateau for a flat near-white plateau.

## Item 4(i) — The cap by file and line

- **Ruling that laid it (STATED from `src/world/lights.ts:189`)**: **`B1332 (3)`** ("carries the men's skin grade to their hands and necks on both tiers"), pinned by `tests/world.body.skin.test.ts:1-4`.
- **What it guards**: prevents upward-facing hand surfaces directly under the overhead lamp cone from blowing out above the `room.v1` V1 skin targets (`tests/world.body.skin.test.ts:13-21`) on both rough and film tiers.
- **Materials it runs on (`src/world/lights.ts:226-234`, `MEN_BODY_SKIN_MATS`)**:
  - `sal_clay_skin` (`sal`: `capStart = 0, capKnee = 0` — cap **OFF**, `lights.ts:200-201`).
  - `vince_clay_skin`, `vince.built.clay`, `vince_painted` (`vince`: `capStart = 0.120, capKnee = 0.055`, asymptotic ceiling `0.175`, `lights.ts:210-211`).
  - `donnie_clay_skin`, `donnie.built.clay`, `donnie_painted` (`donnie`: `capStart = 0.04, capKnee = 0.068`, asymptotic ceiling `0.108`, `lights.ts:220-221`).
  - Injection & formula (`src/world/lights.ts:1644, 1646-1649`): when `spec.capKnee > 0`, `bsY = dot(directDiffuse + indirectDiffuse, vec3(0.2126, 0.7152, 0.0722))`; if `bsUp > 0.001 && bsY > capStart`, `bsNew = capStart + ((bsY - capStart) * capKnee) / (capKnee + (bsY - capStart))` and both diffuse terms scale by `mix(1.0, bsNew / max(bsY, 0.0001), bsUp * bsSkinMask)`.
- **Where `capStart` and `capKnee` sit beside Donnie's uncapped right-hand level (MEASURED + RECKONED)**:
  - On `over_nocap` (uncapped), `over_R` reads `lin_px = (0.9140, 0.4440, 0.2593)` -> post-tonemap linear luminance `~0.530` (pre-tonemap `bsY` is even higher, well above `0.5`).
  - Donnie's `capStart = 0.04` sits **more than 10x below** the uncapped right-hand luminance, and `capStart + capKnee = 0.108` hard-clips the entire flat top of the hand near its asymptote (`bsNew ≈ 0.099–0.101`, which maps to flat `R = 148–149`).

## Item 4(ii) — Why the left hand keeps a spread of `147` to `227` under the same cap

- **Shader math (STATED from `src/world/lights.ts:1629, 1644, 1648`)**: the cap is blended by `bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt`.
- Inside `over_R (1080,300)-(1380,560)`, the flat back of Donnie's right hand has `vBodySkinWorldNY >= 0.72` across almost all `78,000 px`, so `bsUp ≈ 1.0` everywhere and every pixel is crushed to `R ≈ 148–159`.
- Inside `over_L (2360,330)-(2600,450)`, Donnie's tilted left-hand/finger facets span `vBodySkinWorldNY` across the full `0.32..0.72` transition: flat-upward facets (`NY >= 0.72`) have `bsUp = 1.0` (`R p10 = 147`, matching `over_R`), mid-sloped facets have `0 < bsUp < 1` (`R p50 = 194`), and steeper tilted facets (`NY <= 0.32`) have `bsUp = 0` (`R p90 = 227`, uncapped), producing the `80`-count spread (`147..227`).

## Item 4(iii) — Candidate ways forward (worded, NONE chosen)

1. **A softer knee (`capStart` + `capKnee` raised moderately, e.g. `0.12 / 0.22`)**:
   - *What a watcher sees*: right hand lifts from flat brown (`149`) into mid-bright skin without hitting white (`246`), reducing the L/R gap while keeping a highlight roll-off.
   - *What it could break*: if the right-hand mesh plane itself has uniform `N.y` and uniform lamp incidence, the box can still look relatively flat (just at a higher brightness); could push `room.v1` `donnie_R_hand` above its V1 target `(152, 97, 78)`.
2. **The cap begun higher with a wider knee (e.g. `capStart 0.18, capKnee 0.36`)**:
   - *What a watcher sees*: both hands stay close in brightness and midtones are untouched; only the hottest overhead specular/diffuse peaks compress gently below white.
   - *What it could break*: may leave `over_R` close to `215–235` (bright under the lamp) and drift `room.v1` `donnie_R_hand` above `(152, 97, 78)` if `v1` relies on the low `0.04` knee.
3. **Less of the lamp on hands near the table's middle** (e.g. attenuating `MEN_BODY_SKIN_GRADE.donnie.grade` or narrowing/attenuating `world.light.lamp` / `men.donnie.top` spill near felt):
   - *What a watcher sees*: lower raw incidence on both hands without needing a harsh cap, keeping natural shading slope across curved knuckles and fingers.
   - *What it could break*: changing `world.light.lamp` or `men.donnie.top` affects the table, cards, cash, or Donnie's face/torso; lowering `donnie.grade` also darkens Donnie's neck (`donnie_neck` in `room.v1`) unless gated by `bsNearFelt`.
4. **Normal-independent soft knee across the hand (`bsUp = bsNearFelt`, removing the `0.32..0.72` normal cliff) paired with a higher `capStart` / wider `capKnee`**:
   - *What a watcher sees*: eliminates the artificial dark-vs-bright seam between flat-upward facets (`NY >= 0.72`) and tilted facets (`NY < 0.72`) visible on `over_changed`, giving both hands one smooth roll-off.
   - *What it could break*: applies mild compression to bright tilted facets on `over_L` too, requiring a `room.v1` check on both `donnie_R_hand` and `donnie_L_hand`.

## Item 4(iv) — `p10, p50, p90` on a man's hand under the lamp in a COPY of the nearest approved picture

- **Approved picture chosen**: `VR Poker - R5 H5 - 2720x1530.png` (close-up man's right hand resting on the green felt directly under the overhead lamp pushing a cash stack, same `2720 x 1530` framing/scale as Donnie's over view), copied first to `/dev/shm/b7656_ref_copy/R5_H5.png` (nothing written inside `references/approved/`).
- **Measured on `/dev/shm/b7656_ref_copy/R5_H5.png` (`non_skin = 0`, 100% skin on the top/back of the hand, visually checked via `/dev/shm/b7656_ref_copy/h5_hand_check.jpg`)**:
  - Box `(1680, 1190, 1940, 1300)` (`28,600 px`, `non_skin = 0`):
    - Mean RGB: `(214.50, 153.28, 128.19)`
    - **`R p10 / p50 / p90 = 139 / 230 / 245`** (spread **`106`**)
    - `G p10 / p50 / p90 = 73 / 170 / 188`
    - `B p10 / p50 / p90 = 57 / 144 / 160`
- **Additional reference (copied to `/dev/shm/b7656_ref_copy/R4_V1.png`, `VR Poker - R4 V1 - 2720x1530.png`, Donnie's hands at scaled `v1Box`)**:
  - `donnie_R` `(1912, 947, 1980, 994)` (`3,196 px`): mean `(150.53, 96.61, 77.51)`, `R p10/p50/p90 = 72 / 112 / 254` (spread `182`).
  - `donnie_L` `(2095, 960, 2184, 1015)` (`4,895 px`): mean `(184.30, 114.73, 91.87)`, `R p10/p50/p90 = 86 / 203 / 239` (spread `153`).

## Item 6 — Ground colour of the lamp's bounce and its reckoned share on Donnie's cheek

- **File & line (STATED)**:
  1. `config/look.json:25-29` (`lightGroups.lamp.bounce`, instantiated at `src/world/lights.ts:969-970` as `world.light.lamp-bounce`, a `THREE.HemisphereLight`):
     - `sky`: `#ffe6c2` (warm lamp colour)
     - **`ground`: `#000000` (pure black)**
     - `strength`: `0.49` (live intensity `= live.lamp * 2.4 * 0.49 = 1.176`, `lights.ts:1092`).
  2. `config/look.json:112-117` (`lightGroups.fill`, instantiated at `src/world/lights.ts:967-968` as `world.light.fill`, a `THREE.HemisphereLight`):
     - `sky`: `#6a5a4a`, **`ground`: `#120c08`** (very dark warm brown, linear `(0.0060, 0.0037, 0.0024)`), `strength: 0.5, baked: 1.0, live: 1.5`.
  3. Per-man head felt-bounce shader term (`src/world/lights.ts:160-166, 1504`, `HEAD_SKIN_GRADE.donnie`):
     - `feltStrength: 0.14`, added as `diffuseColor.rgb * (uHeadFeltLamp * 0.140) * (hfShadow * hfFelt * hfDownCap * hfPitchCap * hfMouthOut)` — **scalar neutral white** multiplying the skin's own `diffuseColor.rgb`, NOT green-tinted.
- **Is it the felt's own colour?**: **No** (STATED). The felt is deep green (`config/look.json:205`, "a deep green felt with pale cards and bills on it"; compare green `enamel` `#1d5a37 / #174a2d`). Neither `lamp.bounce.ground` (`#000000`), nor `fill.ground` (`#120c08`), nor `HEAD_SKIN_GRADE.donnie` (`0.140` scalar) carries green felt colour.
- **Share of the light in a box on Donnie's cheek (RECKONED)**:
  - **`lamp.bounce.ground` (`#000000`)**: **`0%` (`0.000`)** — black ground emits zero light on every normal. (Its sky `#ffe6c2` is warm lamp-coloured, with `R/B ≈ 1.85` linear, contributing roughly `15–25%` of total cheek diffuse on a side-facing cheek where `0.5 * N.y + 0.5 ≈ 0.5`, `RECKONED`.)
  - **`fill.ground` (`#120c08`)**: **`< 1%` (`~0.3–0.8%`)** on a side-facing cheek (`N.y ≈ 0`, `0.5 - 0.5*N.y = 0.5`), rising to `< 2%` on a downward-facing lower cheek (`N.y ≈ -0.5`), `RECKONED` — far too small to shift cheek R/B from `1.8` to `2.6` by itself.
  - **`HEAD_SKIN_GRADE.donnie` felt bounce (`0.140` scalar)**: **`~0–10%`** depending on `hfShadow` (active only where direct diffuse is below `0.24`), and because it multiplies `diffuseColor.rgb` by a neutral scalar rather than green, it preserves whatever R/B redness is already in Donnie's skin albedo (`RECKONED`).

## Item 5 — Pre-launch served-text pattern counts, 3 stills, Outcomes A-D & forecast

- **Five pattern counts of record in Vite-served `/src/world/lights.ts`** (verified against `/dev/shm/b7648_out/served_lights_miss.js`):
  - `OLD_UP`: served `count = 1` (served line `1353`, file line `1643`)
  - `OLD_BOUNCE`: served `count = 1` (served line `1354`, file line `1645`)
  - `OLD_DONNIE_L`: served `count = 1` (served line `1356`, file line `1652`)
  - `OLD_CAP_START` (`capStart: .04,`): served `count = 1` (served line `224`, file line `220`)
  - `OLD_CAP_KNEE` (`capKnee: .068,`): served `count = 1` (served line `225`, file line `221`)
- **Three fresh-load stills** (`2720 x 1530`, rough, `night.first`, seed `1987`, tick `38,936`, all with `l.1641-1653` served by route):
  1. `over_cap_asis`: `capStart = 0.04, capKnee = 0.068` (as it stands)
  2. `over_cap_soft1`: `capStart = 0.12, capKnee = 0.22` (ceiling `0.34`)
  3. `over_cap_soft2`: `capStart = 0.18, capKnee = 0.36` (ceiling `0.54`)
- **Outcomes (written before start)**:
  - **Outcome D (checked first)**: `over_R` darker on `soft1` or `soft2` than on `over_cap_asis`, or black/broken px in any box.
  - **Outcome A**: at least one of `soft1` or `soft2` brings L/R (`lin_px`) into `<= (1.25, 1.35, 1.45)` while keeping `over_R` `p50 <= 230` (below `over_nocap`'s `246` plateau).
  - **Outcome B**: both `soft1` and `soft2` either keep L/R `> (1.25, 1.35, 1.45)` OR push `over_R` `p50 > 230` with `p90 - p10 <= 12`.
  - **Outcome C**: `over_cap_asis` differs from `over_changed` by `> 1/255` in any channel (runner drift).
- **Forecast**:
  - Seconds: `80 s` low / `91 s` high (hard bound `94 s`).
  - Memory low: `~4,300 MB` (`4,100–4,550 MB`, rough stop floor `1,600 MB`).
  - Root `/` free low: `>= 1,860 MB` (stop floor `1,000 MB`).
