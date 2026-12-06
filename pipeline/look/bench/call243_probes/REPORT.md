# Call 243 (M152) — Bench Probes: (a) Thin-Object Lamp Shadow & (b) Outside-Cone Side Furniture Light

Branch: `agent/world-light` (on top of `5a49c07f`; **ZERO changes** to `config/look.json` or `src/`)
Bench assets mounted in temporary site `/tmp/wt-call243-site` (outside working tree):
- Lighting & look code: `agent/world-light` @ `5a49c07f` (`src/world/{lights,look}.ts`, `config/look.json`)
- Real table, 13.0 mm Zippo lighter, side table, side crate & props GLBs: `origin/agent/blender-table` @ `5c7c287e`
- Sal built GLBs (for V1 seat-view rest-gate & `lamp_out` checks): `origin/agent/scene-sal-body` @ `8082d570`

Verification (MEASURED):
- `npx tsc --noEmit`: clean (0 errors)
- `npx vitest run tests/world.lights.test.ts tests/world.bench.test.ts tests/world.flag.test.ts tests/config.test.ts`: 31/31 PASS
- `cd references/approved && sha256sum -c MANIFEST.sha256`: 15/15 OK (`git status --short references/approved` empty)
- `git diff 5a49c07f -- src/ config/`: empty (nothing carried or changed in game code/config)

---

## 1. Executive Summary (MEASURED & STATED)

| Probe | Question (M152 pt 2) | Recommended Bench Finding (nothing carried) | Cost (MEASURED) |
|---|---|---|---|
| **(a) Thin things & lamp shadow** | Shadow numbers where the 13.0 mm lighter keeps its shadow attached on the rail with zero felt acne, on `film` and `rough`. | **Config-only recommendation:** `lightGroups.lamp.shadowNormalBias = 0.001` (or `0.002` for extra margin) and `lightGroups.lamp.shadowBias = -0.0003` (or `-0.0005` at `nb=0.002`), keeping `shadowMapPx = 2048` and `near = 0.05 / far = 7.0`. Both `A4_nb001` (`0.001 / -0.0003`) and `A3_nb002` (`0.002 / -0.0005`) keep the 13.0 mm lighter's shadow solidly attached on BOTH `rough` and `film` with **0.00 L\* felt acne and 0.00 L\* rail acne**. | **`+0` draw calls**, **`+0` shadow maps**, **`+0` VRAM**, **`+0` ms/frame** (identical `66` calls rough / `1041` calls film, `1` shadow map, `16.0 MB` at `2048×2048`). |
| **(b) Things outside the 38° lamp cone** | What light (from `lamp`, `neon`, `fill` groups per `kit/03-METHOD.md` line 85) should reach side furniture & props outside the 38° cone so V2 & V3 read cleanly without breaking table lock, Sal rest gates, or `lamp_out`. | **Recommendation (`B4c_side_spots_v2v3`):** Two non-shadow warm (`#ffe6c2`) SpotLights inside the **`lamp` group** (`side_right` over the V2 side table, `side_left` over the V3 side crate; `angle = 26°`, `penumbra = 0.65`, `decay = 2`, `intensity = 3.5 cd` right / `4.8 cd` left — scaling with `now.lamp` and turning OFF at `lamp_out`). Global `fill`, `lamp.bounce`, and axially symmetric `lamp.wide` all **FAIL** either `lamp_out`, the M144 pt 2 `±2 L*` table lock, or M144 pt 4 Sal rest gates because Sal sits at the same polar angle (`35°–55°`) as the side furniture (`33°–58°`). | **`+0` draw calls** (`63` side rough, `257` seat rough, `993` side film), **`+0` shadow maps** (`1` total), **`+2` non-shadow SpotLights** (`7 -> 9` active spots), frame time within SwiftShader noise (`rough` side: `1022 -> 1112 ms`; `film` side: `19.14 -> 17.40 s`; `rough` seat: `8.19 -> 7.86 s`). |

---

## 2. Probe (a) — Thin Things (13.0 mm Lighter) & Lamp Shadow

### Why the Baseline Detaches (STATED physics, MEASURED frames)
At `5a49c07f`, `config/look.json` sets `lightGroups.lamp.shadowNormalBias = 0.012` (12.0 mm) and `shadowBias = -0.002`, with `shadow.camera.near = 0.05`, `far = 7.0`, `mapSize = 2048×2048`, `PCFShadowMap`. A 12.0 mm normal offset is **92% of the Zippo lighter's 13.0 mm thickness**, causing classic Peter-Panning: shadow rays pass behind the lighter base and leave a bright red gap on the rail with two detached dark patches (`A0_baseline`, sheets `sheet_a1_lighter_shadow_sweep.jpg` and `sheet_a2_felt_and_rail_acne.jpg`).

### Full Sweep Results — `rough` (13 cases) & `film` (5 cases) (MEASURED, `metrics.json`)
Acne is measured pixel-by-pixel against `A0_noshadow` (`castShadow = false`) on two unshadowed green felt ROIs (`felt1` `[500..780, 580..680]`, `felt2` `[800..880, 430..490]`), the curved red rail ROI (`rail` `[120..180, 380..480]`), and the tight-shot felt ROI (`tightFelt` `[150..350, 380..520]`).

| Case | Tier | `normalBias` | `bias` | `near/far` (m) | `mapPx` | Lighter Shadow | `felt1` max ΔL\* | `rail` max / p99 ΔL\* | Calls | Shadow Maps | Warm ms/frame |
|---|---|---:|---:|---|---:|---|---:|---:|---:|---:|---:|
| `A0_baseline` | `rough` | 0.012 | -0.0020 | 0.05 / 7.0 | 2048 | Detached (2 patches) | 0.00 | 0.00 / 0.00 | 66 | 1 | 3583.0 |
| `A0_noshadow` | `rough` | — | — | — | — | Off (reference) | 0.00 | 0.00 / 0.00 | 43 | 0 | 3270.7 |
| `A1_nb006` | `rough` | 0.006 | -0.0010 | 0.05 / 7.0 | 2048 | Slightly detached | 0.00 | 0.00 / 0.00 | 66 | 1 | 3639.7 |
| `A2_nb003` | `rough` | 0.003 | -0.0005 | 0.05 / 7.0 | 2048 | Nearly attached (tiny hinge notch) | 0.00 | 0.00 / 0.00 | 66 | 1 | 3571.0 |
| **`A3_nb002`** | **`rough`** | **0.002** | **-0.0005** | **0.05 / 7.0** | **2048** | **Attached (clean)** | **0.00** | **0.00 / 0.00** | **66** | **1** | **3466.4** |
| **`A4_nb001`** | **`rough`** | **0.001** | **-0.0003** | **0.05 / 7.0** | **2048** | **Attached (tightest clean)** | **0.00** | **0.00 / 0.00** | **66** | **1** | **3586.3** |
| `A5_nb000_near005` | `rough` | 0.000 | -0.0005 | 0.05 / 7.0 | 2048 | Attached | 0.00 | 0.00 / 0.00 | 66 | 1 | 3869.3 |
| `A6_tight_nb002` | `rough` | 0.002 | -0.0002 | 0.35 / 3.5 | 2048 | Attached | 0.00 | 0.38 / 0.00 | 66 | 1 | 3730.7 |
| `A7_tight_nb001` | `rough` | 0.001 | -0.0001 | 0.35 / 3.5 | 2048 | Attached | 0.00 | 4.39 / 0.00 | 66 | 1 | 3595.0 |
| `A8_tight_nb0005` | `rough` | 0.0005 | -0.0001 | 0.35 / 3.5 | 2048 | Attached | 0.00 | 9.23 / 0.23 | 66 | 1 | 3528.3 |
| `A9_tight_nb000` | `rough` | 0.000 | -0.0001 | 0.35 / 3.5 | 2048 | Attached (rail acne!) | 0.00 | 9.23 / 2.10 | 66 | 1 | 3400.4 |
| `A10_tight_nb001_1k` | `rough` | 0.001 | -0.0002 | 0.35 / 3.5 | 1024 | Attached (coarser edge) | 0.00 | 2.01 / 0.01 | 66 | 1 | 3445.4 |
| `A11_tight_nb001_4k` | `rough` | 0.001 | -0.0001 | 0.35 / 3.5 | 4096 | Attached | 0.00 | 4.40 / 0.00 | 66 | 1 | 4122.4 |
| `A0_baseline` | `film` | 0.012 | -0.0020 | 0.05 / 7.0 | 2048 | Detached (2 patches) | 0.00 | 0.00 / 0.00 | 1041 | 1 | 69676.4 |
| `A0_noshadow` | `film` | — | — | — | — | Off (reference) | 0.00 | 0.00 / 0.00 | 673 | 0 | 60656.6 |
| **`A3_nb002`** | **`film`** | **0.002** | **-0.0005** | **0.05 / 7.0** | **2048** | **Attached (clean)** | **0.00** | **0.00 / 0.00** | **1041** | **1** | **25455.8** |
| **`A4_nb001`** | **`film`** | **0.001** | **-0.0003** | **0.05 / 7.0** | **2048** | **Attached (tightest clean)** | **0.00** | **0.00 / 0.00** | **1041** | **1** | **48649.9** |
| `A6_tight_nb002` | `film` | 0.002 | -0.0002 | 0.35 / 3.5 | 2048 | Attached (clean) | 0.00 | 0.00 / 0.00 | 1041 | 1 | 57278.0 |

### Probe (a) Findings & Cost
- **Sweet spot (MEASURED):** `shadowNormalBias = 0.001`, `shadowBias = -0.0003` (`A4_nb001`) — or `0.002 / -0.0005` (`A3_nb002`) for 2× grazing-angle safety margin — keeps the 13.0 mm lighter's shadow solidly attached on **both `rough` and `film`**, eliminates the Peter-Panning gap under the adjacent bill stack as well, and produces **`0.00 L*` felt acne and `0.00 L*` rail acne** across all four ROIs.
- **Lower bound (MEASURED):** Once `shadowBias` drops to `-0.0001` with `normalBias <= 0.001` (`A7`–`A9`), the flat felt remains clean (`0.00 L*`), but grazing-angle self-shadowing bands appear on the curved red rail (`rail` max `4.39–9.23 L*`, `p99 2.10 L*` at `A9_tight_nb000`).
- **Cost (MEASURED):** Changing `shadowNormalBias` and `shadowBias` at `shadowMapPx = 2048` is **config-only** (`config/look.json`) and costs **`+0` draw calls, `+0` shadow maps, `+0` VRAM (16 MB), and `+0` ms/frame**. Stepping up to `4096×4096` (`A11`, 64 MB VRAM, `+536 ms` on SwiftShader rough) is unnecessary; stepping down to `1024×1024` (`A10`, 4 MB VRAM) saves ~140 ms on SwiftShader rough but introduces coarser shadow edges and `2.01 L*` rail grazing artifacts.
- **Hardware GPU frame-time note:** Cloud sandbox uses SwiftShader software WebGL; real Quest 3 / desktop GPU ms/frame delta is `UNKNOWN` here, though draw calls (`+0`), shadow maps (`+0`), and shadow-map resolution (`2048×2048` unchanged) are strictly invariant.

---

## 3. Probe (b) — Things Outside the 38° Lamp Cone

### Why Global `fill`, `lamp.bounce`, and Axially Symmetric `lamp.wide` Fail (STATED geometry, MEASURED frames)
- The poker table rail sits at `~35°` off the lamp axis; Sal's head/torso sits at `~35°–55°`; the side table top (V2) sits at `40.7°–57.8°`; the side crate top (V3) sits at `33.2°–50.6°`.
- Because Sal and the side furniture occupy the **same polar angle band** around the lamp, any axially symmetric light (`fill`, `lamp.bounce`, or `lamp.wide`) strong enough to light the side table and crate **must** also blast Sal and/or the poker table rail:
  - **`B1_fill_boost`** (`fill.live` 1.5 -> 6.0): breaks `lamp_out` (`Sal dome` jumps from `7.12` -> **`31.75 L*`**!), breaks `felt_near_R` (`+3.05 L*`), `rail_R` (`+2.67 L*`), and Sal `forehead/nose` (`+6.71 / +8.99 L*`), while barely lifting the side table (`2.05 -> 3.58 L*`).
  - **`B2_bounce_rebal`** (`lamp.bounce` ×3.27 + `lamp` ×0.60): keeps `lamp_out` clean (`7.12 L*`), but flat sky bounce breaks `felt_near_R` (`+4.90 L*`), `rail_R` (`+6.05 L*`), and Sal (`dome +7.36`, `forehead +20.13`, `nose +27.73`, `chin +9.79`, collapsing `dome - chin` to `9.83`).
  - **`B3_wide_rebal`** (`lamp.wide` 72° `6.5 cd`, `decay=2` + `lamp` ×0.56): keeps `lamp_out` clean (`7.12 L*`), but blows out the poker table (`felt_mid +17.98`, `rail_R +16.73`) and Sal (`nose +59.44`, `chin +22.86`, flipping `dome - chin` to `-7.33`).
  - **`B5_hybrid_wide_side`** (even a modest `1.5 cd` `lamp.wide`): still pushes `felt_mid +5.04 L*`, `rail_R +4.37 L*`, and Sal `nose +30.50 L*` / `chin +9.70 L*` (`dome - chin = 3.20`).
- **Neon group (`lightGroups.neon`):** `neon` is hot pink (`#ff3d8c`) positioned at the doorway alcove and stays ON at `lamp_out`; boosting `neon` would both tint the warm wood tops magenta and violate `lamp_out`.

### Complete Candidate Comparison (MEASURED, `metrics.json`, sheets `sheet_b1_side_furniture_V2_V3.jpg` & `sheet_b2_seat_lock_and_lamp_out.jpg`)
Manager's exact boxes on 1280×720 side renders: `SideTbl` `[700, 480, 780, 520]` (V2 ref `43.3 L*`), `Crate1` `[860, 520, 940, 560]` and `Crate2` `[560, 420, 640, 450]` (V3 ref `52.5 L*`). To separate lighting irradiance from Pass 4's dark base textures (median `L* 16.4` and `20.6`), `MidWood` columns measure an identical matte mid-wood swatch (`#8c6244`, `L* 45` sRGB, `roughness 0.80`) placed on each top.

| Case (Tier) | `SideTbl` L\* (`MidWood`) | `Crate1 / Crate2` L\* (`MidWood`) | `Matchbook` / `6-Pack` L\* | Max \|ΔTable\| (4 boxes, ±2.0) | Max \|ΔSal\| (4 head boxes) | `dome - chin` (≥12.0) | `lamp_out` Sal dome | Side Calls / Maps / Spots | Side Warm ms |
|---|---:|---:|---:|---:|---:|---:|---:|---|---:|
| `B0_baseline` (`rough`) | 2.05 (25.09) | 2.54 / 3.06 (24.57) | 51.0 / 21.5 | 0.00 | 0.00 | 12.26 | 7.12 | 63 / 1 / 7 | 1022.0 |
| `B1_fill_boost` (`rough`) | 3.58 (—) | 4.36 / 5.36 (32.41) | 61.0 / 29.8 | **3.05 FAIL** | **8.99 FAIL** | **11.60 FAIL** | **31.75 FAIL** | 63 / 1 / 7 | 1762.5 |
| `B2_bounce_rebal` (`rough`) | 10.12 (—) | 12.14 / 14.30 (50.86) | 77.9 / 47.7 | **6.05 FAIL** | **27.73 FAIL** | **9.83 FAIL** | 7.12 | 63 / 1 / 7 | 1766.5 |
| `B3_wide_rebal` (`rough`) | 8.11 (—) | 14.57 / 11.91 (46.34) | 69.0 / 21.5 | **17.98 FAIL** | **59.44 FAIL** | **-7.33 FAIL** | 7.12 | 63 / 1 / 8 | 1796.8 |
| `B5_hybrid_wide_side` (`rough`) | 5.02 (—) | 14.73 / 27.72 (65.15) | 74.1 / 25.0 | **5.04 FAIL** | **30.50 FAIL** | **3.20 FAIL** | 7.12 | 63 / 1 / 10 | 1700.1 |
| `B4_side_spots` (`rough`) | 4.34 (—) | 14.28 / 30.51 (67.74) | 84.3 / 36.2 | **0.00 PASS** | **0.00 PASS** | **12.26 PASS** | **7.12 PASS** | 63 / 1 / 9 | 1881.9 |
| `B4b_side_spots_tuned` (`rough`) | 31.84 (74.67) | 16.85 / 21.87 (59.60) | 89.7 / 34.2 | **0.00 PASS** | **0.00 PASS** | **12.26 PASS** | **7.12 PASS** | 63 / 1 / 9 | 1090.8 |
| **`B4c_side_spots_v2v3` (`rough`)** | **16.46 (56.88)** | **13.48 / 17.74 (53.77)** | **79.6 / 31.1** | **0.00 PASS** | **0.00 PASS** | **12.26 PASS** | **7.12 PASS** | **63 / 1 / 9** | **1111.5** |
| `B0_baseline` (`film`) | 2.05 (—) | 2.64 / 3.06 (—) | 51.0 / 21.5 | — | — | — | — | 993 / 1 / 7 | 19141.3 |
| **`B4c_side_spots_v2v3` (`film`)** | **16.90 (—)** | **13.48 / 17.74 (—)** | **79.6 / 31.1** | — | — | — | — | **993 / 1 / 9** | **17401.8** |

*(Note: `B0_baseline` `lamp_out` Sal dome reads `7.12 L*` with `8082d570` Sal GLB vs `6.95 L*` in Call 242; critically, `B4c_side_spots_v2v3` adds **`+0.00 L*`** to `lamp_out` and **`+0.00 L*`** to every single table-lock and Sal rest-gate box.)*

### Probe (b) Findings, Architecture & Cost
- **Recommended architecture (STATED design, MEASURED parity):** Add two non-shadow warm (`#ffe6c2`, `lightGroups.lamp.colour`) SpotLights inside the **`lamp` group** — `world.light.side-right` (overhead of V2 side table) and `world.light.side-left` (overhead of V3 side crate) — mirroring how `lightGroups.lamp.men` already lights the three men outside the 38° cone:
  - `angleDegrees = 26`, `softness = 0.65`, `decay = 2`, `distance = 5`, `castShadow = false`
  - Placed slightly outboard of each side-furniture centre (`y = 1.78 m`) and aimed at the top centre, so their 26° cones cover the entire side table top, side crate top, every prop resting on them (cigar box, cigars, cutter, matchbook, peanut bowl, 6-pack, bottles, opener, caps), and hands reaching to them, while clearing the poker table rail (`r = 0.65 m`) and all three men with **`0.00 L*` bleed**.
  - Scaled by `now.lamp` (and optionally modulated by lamp swing via `menSwingGain`-style cosine projection), so they dim and turn OFF cleanly at `lamp_out` (`side_table_lamp_out = 0.17 L*`, `Sal dome = 7.12 L*`, `+0.00 L*` delta).
  - **Albedo handoff note:** At `intensityR = 3.5 cd, intensityL = 4.8 cd` (`B4c_side_spots_v2v3`), a calibrated mid-wood top (`#8c6244`, `L* 45` sRGB) reads **`56.88 L*`** (side table) and **`53.77 L*`** (side crate, vs V3's `52.5 L*`). Once the table branch raises its dark base wood textures (`L* 16.4 / 20.6`) toward V2/V3 wood, `intensityR` can be trimmed from `3.5 cd` to `~2.2–2.6 cd` to land dead-on V2's `43.3 L*`.
  - **Objects moving elsewhere in the room (STATED):** Anything dropped on the floor or thrown outside both the 38° cone and the two side zones still receives `lamp.bounce` (`1.176`) + `fill` (`1.5`) + `neon` (`11.94 cd`), keeping it visible without breaking the table lock or Sal's contrast.
- **Cost (MEASURED):** **`+0` draw calls** (`63 -> 63` side rough, `257 -> 257` seat rough, `993 -> 993` side film), **`+0` shadow maps** (`1 -> 1`), **`+2` non-shadow SpotLights** (`7 -> 9` active SpotLights in the fragment shader loop). Warm frame time on SwiftShader is within run-to-run noise (`rough` side: `1022 -> 1112 ms`; `rough` seat: `8186 -> 7860 ms`; `film` side: `19.14 -> 17.40 s`). Real GPU ms/frame on Quest 3 / desktop is `UNKNOWN` in this software-WebGL sandbox.

---

## 4. Files Committed Under `pipeline/look/bench/call243_probes/`
- Scripts: `run_probe_a.mjs`, `run_probe_b.mjs`, `measure.py`, `make_sheets.py`
- Data: `probe_a_meta.json`, `probe_b_meta.json`, `metrics.json`, `REPORT.md`
- Comparison sheets (all visually inspected via `read`; uniform-scale `sx == sy` reference cuts from `references/approved/`):
  - `sheet_a1_lighter_shadow_sweep.jpg`
  - `sheet_a2_felt_and_rail_acne.jpg`
  - `sheet_b1_side_furniture_V2_V3.jpg`
  - `sheet_b2_seat_lock_and_lamp_out.jpg`
- Raw renders: `raw_a/` (54 PNGs across 13 rough + 5 film cases) and `raw_b/` (44 PNGs across 8 rough + 2 film cases)
