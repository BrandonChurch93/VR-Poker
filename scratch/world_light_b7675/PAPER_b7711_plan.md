# B7711 Plan Paper — Item 5(i), 5(ii), and 5(iii) (Scratch Only)

- **Timestamp (MT)**: `2026-12-13 09:42 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Reading & scratch runner only; nothing named, offered, or laid; no bar MET (`STATED`).

---

## Item 5(i) — `KHR_materials_sheen` Audit Across All Six Body GLBs (`MEASURED` by file read, files not ours)

Inspected `public/assets/men/{vince,donnie,sal}-body.{rough,film}.glb` (read-only):

| Body GLB | Materials with `KHR_materials_sheen` | `sheenColorFactor` | `sheenRoughnessFactor` | Meshes | Lies on Hands? |
|---|---|---|---|---|---|
| `vince-body.rough.glb` | *(none)* (`vince_painted` has no sheen) | — | — | — | **No** (`MEASURED`) |
| `vince-body.film.glb` | `vince_knit_turtleneck` (`vince_clay_skin` has no sheen) | `[1, 1, 1]` | `0.50` | `vince_turtleneck` | **No** (`MEASURED`) |
| `sal-body.rough.glb` | *(none)* (`sal_clay_skin` has no sheen) | — | — | — | **No** (`MEASURED`) |
| `sal-body.film.glb` | *(none)* (`sal_clay_skin` has no sheen) | — | — | — | **No** (`MEASURED`) |
| `donnie-body.rough.glb` | `donnie_clay_standin_head` | `[1, 1, 1]` | `0.50` | `donnie_standin_head` | No (`MEASURED`) |
| `donnie-body.rough.glb` | `donnie_cloth_satin_cream` | `[1, 1, 1]` | `0.32` | `donnie_sleeves` | No (`MEASURED`) |
| `donnie-body.rough.glb` | **`donnie_painted`** | **`[1, 1, 1]`** | **`0.28`** | **`donnie_body`** | **YES** (`MEASURED`) |
| `donnie-body.film.glb` | `donnie_clay_standin_head` | `[1, 1, 1]` | `0.50` | `donnie_standin_head` | No (`MEASURED`) |
| `donnie-body.film.glb` | `donnie_cloth_satin_black` | `[1, 1, 1]` | `0.28` | `donnie_jacket_body`, `donnie_sleeve_stripes` | No (`MEASURED`) |
| `donnie-body.film.glb` | `donnie_cloth_rib_black` | `[1, 1, 1]` | `0.50` | `donnie_jacket_rib` | No (`MEASURED`) |
| `donnie-body.film.glb` | `donnie_cloth_denim` | `[1, 1, 1]` | `0.50` | `donnie_jeans` | No (`MEASURED`) |
| `donnie-body.film.glb` | `donnie_thread_denim` | `[1, 1, 1]` | `0.50` | `donnie_jeans_stitch` | No (`MEASURED`) |
| `donnie-body.film.glb` | `donnie_cloth_satin_cream` | `[1, 1, 1]` | `0.32` | `donnie_pockets`, `donnie_sleeves` | No (`MEASURED`) |
| `donnie-body.film.glb` | `donnie_leather_sneaker` | `[1, 1, 1]` | `0.50` | `donnie_shoes` | No (`MEASURED`) |
| `donnie-body.film.glb` | **`donnie_clay_skin`** | **`[1, 1, 1]`** | **`0.50`** | **`donnie_skin`** | **YES** (`MEASURED`) |
| `donnie-body.film.glb` | `donnie_cloth_tee` | `[1, 1, 1]` | `0.50` | `donnie_tee` | No (`MEASURED`) |

**Key finding**: Donnie is the only man whose hand material carries `KHR_materials_sheen` — sharp grazing `0.28` on rough (`donnie_painted`), and broader `0.50` on film (`donnie_clay_skin`) (`MEASURED`).

---

## Item 5(ii) — Forecasts with `donnie_painted` Sheen = `[0, 0, 0]` ALONE (Satin Kept) (`RECKONED`)

V1 targets (`+-10.0 / 255`): `donnie_R_hand = [152.0, 97.4, 78.1]`, `donnie_L_hand = [185.0, 115.1, 91.9]` (`STATED`).
Note: Part 1 (`src/world/lights.ts:1638-1640`, `blue 1.75`) is film-only, so on rough tier `blue 1.75` applies Part 2 (`l.1641-1653`) identically. Removing `[1, 1, 1]` sheen at roughness `0.28` from `donnie_painted` alone removes achromatic grazing highlight (largest on G & B, measured as `[-1.8, -17.2, -20.1]` on `over_rough` L-box and `[+0.1, -0.2, -0.2]` on `over_rough` R-box in B7708).

| Rough Hand Row (`donnie_painted` sheen `[0,0,0]` alone) | With-Sheen Baseline (`MEASURED`) | Forecast RGB (`nosheen`) | Forecast Band | Forecast `delta_v1` | Expected Band Status |
|---|---|---|---|---|---|
| `seat rough R` as-is (`07307998`) | `[145.6, 100.5, 75.3]` | `[143.5, 95.5, 69.5]` | `+-3.0 / +-4.0 / +-4.0` | `[-8.5, -1.9, -8.6]` | IN (`RECKONED`) |
| `seat rough L` as-is (`07307998`) | `[202.8, 125.4, 95.1]` | `[199.5, 115.5, 83.0]` | `+-4.0 / +-5.0 / +-5.0` | `[+14.5, +0.4, -8.9]` | OUT in R (`RECKONED`) |
| `seat rough R` with way (`blue 1.75`) | `[152.1, 105.0, 78.9]` | `[150.0, 100.0, 73.0]` | `+-3.0 / +-4.0 / +-4.0` | `[-2.0, +2.6, -5.1]` | IN (`RECKONED`) |
| `seat rough L` with way (`blue 1.75`) | `[183.6, 115.9, 84.4]` | `[181.5, 108.0, 74.5]` | `+-4.0 / +-5.0 / +-5.0` | `[-3.5, -7.1, -17.4]` | **OUT in B** (`RECKONED`) |

Overhead `over_rough` forecasts (`donnie_painted` sheen `[0, 0, 0]` alone):
- `over_rough_base_nosheen`: `R = [149.0, 81.3, 53.7]` (`+-0.5`), `L = [237.3, 137.1, 104.7]` (`+-0.5`), `L/R = [2.83, 3.05, 3.90]` (matching B7708's `L_box`/`R_box` since `donnie_cloth_satin_cream` is on `donnie_sleeves`, not hands) (`RECKONED`).
- `over_rough_chg_nosheen`: `R = [151.5, 83.1, 55.0]` (`+-1.0`), `L = [188.0, 112.0, 80.0]` (`+-4.0`), pale ridge & knuckle stripes gone (`RECKONED`).

### Expected Part 1 Number Needed If `donnie_painted` Sheen Is Removed (`RECKONED`)
- Film is unchanged by `donnie_painted` (`donnie_clay_skin` is separate), so film Part 1 remains `vec3(1.16, 1.10, 1.75)` (unless film's own `donnie_clay_skin` sheen `0.50` is also altered, or R/G is nudged to address the lead's mauve eye-read on film).
- On rough, removing `donnie_painted` sheen is forecast to drop `seat rough L` Blue from `84.4` (`-7.5`) down toward `~74.5` (`~-17.4`), matching film's pre-Part-1 Blue (`72.5`, `-19.4`). If rough `donnie_painted` loses its sheen, rough would then need a Blue multiplier on `bsGrade` of `~1.60–1.75` (nearly unifying rough and film into one shared hand grade) (`RECKONED`).

---

## Item 5(iii) — Runner (`scratch/world_light_b7675/run_b7711.mjs`)

- **Scratch copy**: `/tmp/donnie-body.rough.painted_nosheen.glb`, modifying ONLY `mat.name === "donnie_painted"` (`sheenColorFactor = [0, 0, 0]`, keeping `donnie_cloth_satin_cream` and `donnie_clay_standin_head` sheen intact), served via Playwright `page.route`; never touches the pack or any committed GLB; removed in `finally` (`STATED`).
- **Stills drawn (4 rough stills)**:
  - No kept still holds a `donnie_painted`-alone nosheen cell (B7708's `over_rough_nosheen.png` zeroed all 3 sheen materials including `donnie_cloth_satin_cream`), so all 4 rough cells are drawn:
    1. `v1_rough_base_nosheen` (`07307998`),
    2. `over_rough_base_nosheen` (`07307998`),
    3. `v1_rough_chg_nosheen` (`lights.ts:1638-1653`, `blue 1.75`),
    4. `over_rough_chg_nosheen` (`lights.ts:1638-1653`, `blue 1.75`).
- **Gates, floors, and timing**:
  - 15-file gate (`MANIFEST 15 OK`), Gate (i) `MemAvailable >= 5,600 MB` (read up to 10x, 2 min apart), `3,000 MB` memory floor checked before `ctx.close()`, `/` `>= 1,000 MB`, bound `600 s`, no retry, `src/world/lights.ts` restored to `07307998` and `/tmp/donnie-body.rough.painted_nosheen.glb` removed in `finally` (`STATED`).
  - Reckoned elapsed: `~105 s` (`20 + 28 + 20 + 28 s` + Vite boots; `~495 s` under `600 s` bound); lowest `MemAvailable` reckoned `~4,550 MB` (`+1,550 MB` above `3,000 MB` floor) (`RECKONED`).
