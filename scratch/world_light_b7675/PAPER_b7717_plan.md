# B7717 Plan Paper — Item 7(i), 7(ii), and 7(iii) (Scratch Only)

- **Timestamp (MT)**: `2026-12-13 09:57 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Dry-match proof**: `node scratch/world_light_b7675/dry_check_b7713.mjs` -> `DRY_MATCH file=src/world/lights.ts oldGrade=1 (line 1638) oldBlock=1 (line 1641)` (`MEASURED`)
- **Status**: Reading & scratch runner only; nothing named, offered, or laid; no bar MET (`STATED`).

---

## Item 7(i) — B7713 6(iii) Forecasts: STOOD or FELL, and Why Right Came 4.1 High (`MEASURED` & `RECKONED`)

| B7713 6(iii) Row | Forecast (Band) | Measured (`a1f41efc`) | Miss (`meas - fcst`) | Verdict |
|---|---|---|---|---|
| `seat rough R` (`chg_nosheen`) | `[144.3, 96.8, 71.1]` (`+-2.0`) | `[148.4, 99.3, 72.4]` (`MEASURED`) | `[+4.1, +2.5, +1.3]` | **FELL** (R `+4.1` and G `+2.5` outside `+-2.0`; B `+1.3` stood) (`MEASURED`) |
| `seat rough L` (`chg_nosheen`) | `[175.6, 105.2, 74.5]` (`+-2.5`) | `[176.1, 104.3, 71.7]` (`MEASURED`) | `[+0.5, -0.9, -2.8]` | **FELL** (B `-2.8` outside `+-2.5`; R `+0.5` and G `-0.9` stood) (`MEASURED`) |

**Why `seat rough R` came `4.1` high (`RECKONED`)**:
- B7713's forecast added `~[+5.0, +3.8, +3.6]` to `v1_rough_base_nosheen` (`[139.3, 93.0, 67.5]`), averaging B7687 film (`[+4.6, +3.6, +3.6]`) and rough-with-sheen (`[+6.5, +4.5, +3.6]`).
- Part 2 (`bounceSide = ""`) adds a fixed linear **diffuse** boost (`bsBounce`) on Donnie's right hand. Removing white sheen lowers `rough_R`'s base sRGB (`[145.6, 100.5, 75.3] -> [139.3, 93.0, 67.5]`) onto a steeper portion of the sRGB/ACES curve without white sheen diluting the diffuse gain, so the same linear diffuse boost produced a larger sRGB jump (`[+9.1, +6.3, +4.9]` instead of `[+6.5, +4.5, +3.6]`) (`RECKONED`).

---

## Item 7(ii) — Fields & Values for Film's Sheen on a Scratch Copy of `donnie-body.rough.glb` (`MEASURED` by file read)

- **Source of film's hand sheen**:
  - `src/scenes/donnie/built/wear.ts:13` replaces `donnie_clay_skin` with `worldMaterial("clay", tier)`.
  - `config/look.json:247–248` sets `"sheen": 0.25`, `"sheenColour": "#ffd8c0"`.
  - `src/world/materials.ts:266–269` applies `material.sheen = 0.25`, `material.sheenColor = new THREE.Color("#ffd8c0")`, `material.sheenRoughness = 0.5`.
- **How Three.js `GLTFLoader` parses `KHR_materials_sheen`** (`node_modules/three/examples/jsm/loaders/GLTFLoader.js:1107–1122`):
  - `materialParams.sheen = 1` (`l.1109`),
  - `materialParams.sheenColor.setRGB(colorFactor[0], colorFactor[1], colorFactor[2], LinearSRGBColorSpace)` (`l.1114`),
  - `materialParams.sheenRoughness = extension.sheenRoughnessFactor` (`l.1120`).
- **Exact scratch copy values on `donnie_painted` alone** (leaving `donnie_cloth_satin_cream` and `donnie_clay_standin_head` unchanged; never touching the pack):
  - `#ffd8c0` in sRGB `[255/255, 216/255, 192/255]` -> linear sRGB `[1.000000, 0.686685, 0.527115]`.
  - Multiplying by `sheen = 0.25` (since `GLTFLoader` sets `sheen = 1`):
    - **`extensions.KHR_materials_sheen.sheenColorFactor`**: **`[0.25, 0.171671, 0.131779]`** (old: `[1, 1, 1]`),
    - **`extensions.KHR_materials_sheen.sheenRoughnessFactor`**: **`0.5`** (old: `0.28`) (`MEASURED` by file read & arithmetic).

---

## Item 7(iii) — Forecasts with Bands (Before Start): Seat Rough Rows with Film's Sheen (`RECKONED`)

V1 targets (`+-10.0 / 255`): `donnie_R_hand = [152.0, 97.4, 78.1]`, `donnie_L_hand = [185.0, 115.1, 91.9]` (`STATED`).

Film's sheen (`[0.25, 0.17, 0.13]`, roughness `0.50`) is ~4x–8x weaker than white sheen (`[1, 1, 1]`, roughness `0.28`) and broader, adding roughly `25%` of white sheen's R lift, `17%` of its G lift, and `13%` of its B lift above the measured `nosheen` rows (slightly modulated by `roughness 0.50` vs `0.28` broader lobe):
- Measured white-sheen lift on `seat base`: R `[+6.3, +7.5, +7.8]`, L `[+9.2, +13.4, +13.6]` (`MEASURED`).
- Measured white-sheen lift on `seat chg`: R `[+3.7, +5.7, +6.5]`, L `[+7.5, +11.6, +12.7]` (`MEASURED`).
- Applying `[0.25, 0.17, 0.13]` scaling (with generous `+-2.5` bands for the `0.28 -> 0.50` roughness lobe shift):

| Seat Rough Row (`donnie_painted` = film's sheen) | Measured `nosheen` | Forecast RGB (`filmsheen`) | Forecast Band | Forecast `delta_v1` | Expected Band Status |
|---|---|---|---|---|---|
| `seat rough R` as-is (`07307998`) | `[139.3, 93.0, 67.5]` | **`[140.9, 94.3, 68.5]`** | `+-2.5 / +-2.5 / +-2.5` | `[-11.1, -3.1, -9.6]` | OUT in R (`RECKONED`) |
| `seat rough L` as-is (`07307998`) | `[193.6, 112.0, 81.5]` | **`[195.9, 114.3, 83.3]`** | `+-3.0 / +-3.0 / +-3.0` | `[+10.9, -0.8, -8.6]` | OUT in R (`RECKONED`) |
| `seat rough R` with way (`blue 1.75`) | `[148.4, 99.3, 72.4]` | **`[149.3, 100.3, 73.2]`** | `+-2.5 / +-2.5 / +-2.5` | `[-2.7, +2.9, -4.9]` | IN (`RECKONED`) |
| `seat rough L` with way (`blue 1.75`) | `[176.1, 104.3, 71.7]` | **`[178.0, 106.3, 73.4]`** | `+-3.0 / +-3.0 / +-3.0` | `[-7.0, -8.8, -18.5]` | OUT in B (`RECKONED`) |

Runner (`scratch/world_light_b7675/run_b7717.mjs`): 4 rough stills (`v1_rough_base_filmsheen`, `over_rough_base_filmsheen`, `v1_rough_chg_filmsheen`, `over_rough_chg_filmsheen`), bound `240 s` (reckoned `~105 s`, `~135 s` under bound), Gate (i) `>= 5,600 MB`, `3,000 MB` floor before `ctx.close()`, restores `lights.ts` to `07307998` and removes `/tmp/donnie-body.rough.filmsheen.glb` in `finally` (`STATED`).
