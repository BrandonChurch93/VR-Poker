# B7722 Plan Paper — Item 7(i)–(v) (Scratch Only)

- **Timestamp (MT)**: `2026-12-13 10:07 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Dry-match proof**: `node scratch/world_light_b7675/dry_check_b7713.mjs` -> `DRY_MATCH file=src/world/lights.ts oldGrade=1 (line 1638) oldBlock=1 (line 1641)` (`MEASURED`)
- **Status**: Reading & scratch runner only; nothing named, offered, or laid; no bar MET (`STATED`).

---

## Item 7(i) — Why Both Left Forecasts of B7717 Fell About 3 High (`RECKONED`)

- B7717's left-hand forecasts scaled the white-sheen (`[1, 1, 1]`, `roughness 0.28`) sRGB lift linearly by `[0.25, 0.17, 0.13]`, giving `+2.3/+2.3/+1.8` (base) and `+1.9/+2.0/+1.7` (chg), while measured film-sheen lifts over `nosheen` were `+5.4/+6.0/+4.5` (base) and `+5.1/+5.5/+4.5` (chg) (`MEASURED`).
- Two nonlinear effects pushed the measured lift `~3 / 255` higher (`RECKONED`):
  1. **Broader Charlie sheen lobe (`sheenRoughness 0.50` vs `0.28`)**: raising roughness from `0.28` to `0.50` spreads sheen energy away from strict grazing edges onto the broad curved back of Donnie's left hand, increasing the mean over the `3,745`-px left-hand mask.
  2. **Concave sRGB/ACES curve**: adding `~25%` of linear sheen energy on top of the darker `nosheen` base sits on a steeper slope of the tone/sRGB curve, producing more than `25%` of the full white-sheen sRGB delta.

---

## Item 7(ii) — Donnie's Neck & Cuff from Kept Stills (`MEASURED`)

- **Test level of record for `donnie_neck`**: `tests/world.body.skin.test.ts:20` sets `V1_BOXES.donnie_neck = [135.1, 74.2, 45.0]` (`+-10.0 / 255`).
- Note on the Dec 6 `b1332` `donnie_neck` `gameBox [1078, 327, 1114, 335]`: in current renders (`07307998`), its left edge overlaps Donnie's white tee shirt (`x=1078..1090`), so both the recorded box and a clean neck-skin box `[1090, 315, 1126, 328]` are reported below.
- **Cuff masks** (seat crop `[750, 385, 1070, 545]`, black cuff pixels where `base_no < 45` and `base_wh - base_no > 20`): `R_cuff` (`n=509`, bbox `[895, 408, 954, 470]`) and `L_cuff/lapel` (`n=3,434`, bbox `[965, 385, 1069, 544]`).
- As-is (`07307998`) and with the way (`blue 1.75`) are **identical (`0.0` diff)** on both neck boxes and both cuff masks across all three sheens (`MEASURED`).

| Region (Seat, as-is = with way) | White Sheen (`1.0, #fff, 0.28`) | No Sheen (`0`) | Film Sheen (`0.25, #ffd8c0, 0.50`) | vs V1 `[135.1, 74.2, 45.0]` |
|---|---|---|---|---|
| `donnie_neck` (`b1332` box `[1078,327,1114,335]`) | `[232.7, 181.6, 155.3]` | `[231.7, 180.2, 153.4]` | `[232.2, 180.5, 153.6]` | `max 108.4–110.3` (OUT; box clips white tee) |
| `donnie_neck` clean skin `[1090,315,1126,328]` | `[177.7, 114.9, 84.8]` | `[175.1, 112.3, 82.1]` | `[176.6, 113.4, 82.9]` | `max 40.0–42.6` (OUT) |
| `R_cuff` (`n=509`) mean / p95 | `[174.6, 151.5, 137.7]` / `[255, 236, 231]` | `[21.3, 14.7, 10.9]` / `[41, 30, 24]` | `[119.0, 79.0, 54.5]` / `[187, 132, 96]` | — |
| `L_cuff/lapel` (`n=3434`) mean / p95 | `[142.1, 117.7, 99.6]` / `[235, 207, 192]` | `[10.8, 6.4, 4.2]` / `[28.4, 16.0, 9.0]` | `[66.2, 40.1, 25.3]` / `[122, 78, 51]` | — |

---

## Item 7(iii) — By File: What Else Differs at Donnie's Left Hand Between Tiers, and What Holds Blue 7.5 Lower (`MEASURED` by file read)

1. **Shader grade multiplier (`src/world/lights.ts:1638–1640`, `dry_check_b7713.mjs`) — primary cause of `-7.5` blue (`MEASURED` by file read)**:
   - On **film** (`!isDonniePainted`), Part 1 of the way (`NEW_GRADE`) multiplies Donnie's hand grade (`y < 0.94`) by **`vec3(1.16, 1.10, 1.75)`** (`blue = 1.75`).
   - On **rough** (`isDonniePainted`), `lights.ts:1639` was left unchanged at **`vec3(1.16, 1.02, 1.02)`** (`blue = 1.02`).
   - Film's left hand therefore receives **`1.75 / 1.02 = 1.716x`** more linear blue grade than rough's left hand under the way.
2. **Base albedo (`pipeline/blender/donnie/rough_pack.json` vs `config/look.json:235–236`) — secondary cause (`MEASURED` by file read)**:
   - **Rough** (`rough_pack.json` `paint.donnie_skin`): flat vertex `COLOR_0` **`[0.640, 0.307, 0.211]`** (linear; `B/R = 0.330`).
   - **Film** (`wear.ts:13` -> `worldMaterial("clay")`): procedural clay texture blending `colourA = "#d9a08e"` (linear `[0.694, 0.352, 0.270]`, `B/R = 0.389`) and `colourB = "#a8604c"` (linear `[0.392, 0.117, 0.072]`) with `cavity: 0.34`, `stain: 0.08`. Rough's linear blue (`0.211`) is `22%` lower than `clay` `colourA` (`0.270`).
3. **Roughness, maps, and geometry**:
   - **Rough**: flat `roughness = 0.40` (clamped by `roughMin: 0.94` on `bsSkinMask`), no normal/bump/roughness maps, `donnie_skin` thinned to `1,032` triangles (`rough_pack.json`).
   - **Film**: textured `roughness = [0.74, 0.86]`, procedural bump (`depthM: 0.0009`), full unthinned mesh.

---

## Item 7(iv) — By File: Weight `build_body.py` Means for His Painted Material (`MEASURED` by file read)

- `pipeline/blender/donnie/build_body.py:1290–1296` reads `B["materials"][slot]` from `pipeline/blender/donnie/body.json`:
  - `l.1290–1291`: `bsdf.inputs["Sheen Weight"].default_value = float(spec.get("sheen", 0.0))`
  - `l.1292–1296`: `Sheen Roughness = 0.28` for `donnie_cloth_satin_black`, `0.32` for `donnie_cloth_satin_cream`.
- In `pipeline/blender/donnie/body.json`:
  - **`donnie_cloth_satin_black`** has **`"sheen": 0.28`** (and `build_body.py:1294` gives it `Sheen Roughness = 0.28` — the exact `0.28` roughness `rough_pack.json` put on `donnie_painted`).
  - (For completeness, `donnie_clay_skin`, `donnie_cloth_rib_black`, and `donnie_cloth_denim` have `"sheen": 0.2`, `donnie_cloth_tee` `0.18`, `donnie_cloth_satin_cream` `0.52`.)
- Because Three.js `GLTFLoader` sets `material.sheen = 1` and multiplies by `sheenColorFactor`, the white-tint scratch copy for `donnie_painted` carries **`sheenColorFactor: [0.28, 0.28, 0.28]`** at the file's own **`sheenRoughnessFactor: 0.28`** (`MEASURED` by file read).

---

## Item 7(v) — Forecasts with Bands (Before Start): Seat Rough Rows with `[0.28, 0.28, 0.28]` at `0.28` (`RECKONED`)

Same roughness (`0.28`) as white sheen `[1, 1, 1]`, so the lobe shape is unchanged and linear sheen scales by `0.28x` (~`0.38x` of the measured `white - nosheen` sRGB delta on the concave tone curve):

| Seat Rough Row (`donnie_painted` = `[0.28, 0.28, 0.28]`, `0.28`) | Measured `nosheen` | Forecast RGB (`w028`) | Forecast Band | Forecast `delta_v1` | Expected Test Level |
|---|---|---|---|---|---|
| `seat_rough_R` as-is (`07307998`) | `[139.3, 93.0, 67.5]` | **`[141.7, 95.9, 70.5]`** | `+-2.5 / +-2.5 / +-2.5` | `[-10.3, -1.5, -7.6]` | Borderline OUT in R (`RECKONED`) |
| `seat_rough_L` as-is (`07307998`) | `[193.6, 112.0, 81.5]` | **`[197.1, 117.1, 86.7]`** | `+-3.0 / +-3.0 / +-3.0` | `[+12.1, +2.0, -5.2]` | OUT in R (`RECKONED`) |
| `seat_rough_R` with way (`blue 1.75`) | `[148.4, 99.3, 72.4]` | **`[149.8, 101.5, 74.9]`** | `+-2.5 / +-2.5 / +-2.5` | `[-2.2, +4.1, -3.2]` | IN (`RECKONED`) |
| `seat_rough_L` with way (`blue 1.75`) | `[176.1, 104.3, 71.7]` | **`[179.0, 108.7, 76.5]`** | `+-3.0 / +-3.0 / +-3.0` | `[-6.0, -6.4, -15.4]` | OUT in B (`RECKONED`) |

Runner (`scratch/world_light_b7675/run_b7722.mjs`): 4 rough stills (`v1_rough_base_w028`, `over_rough_base_w028`, `v1_rough_chg_w028`, `over_rough_chg_w028`), bound `240 s` (reckoned `~100 s`), Gate (i) `>= 5,600 MB`, floor `3,000 MB`, restores `lights.ts` to `07307998` and removes `/tmp/donnie-body.rough.w028.glb` in `finally` (`STATED`).
