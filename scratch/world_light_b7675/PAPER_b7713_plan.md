# B7713 Plan Paper — Item 6(i), 6(ii), and 6(iii) (Scratch Only)

- **Timestamp (MT)**: `2026-12-13 09:49 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Status**: Reading & scratch runner only; nothing named, offered, or laid; no bar MET (`STATED`).

---

## Item 6(i) — Dry Match Proof (No Page, No Browser) (`MEASURED`)

Script: `scratch/world_light_b7675/dry_check_b7713.mjs` (imported directly by `run_b7713.mjs` so the tested strings and the runner strings are identical).

Exact command & output:
```text
$ node /dev/shm/work_bfa3d3fa/scratch/world_light_b7675/dry_check_b7713.mjs
DRY_MATCH file=src/world/lights.ts oldGrade=1 (line 1638) oldBlock=1 (line 1641)
```
Both `OLD_GRADE` (`l.1638`) and `OLD_BLOCK` (`l.1641`) match **exactly once** in `src/world/lights.ts` (`MEASURED`).

---

## Item 6(ii) — Why Film `donnie_clay_skin` (GLB Sheen `0.50`) Shows No Stripes and Matches Rough Without Sheen (`MEASURED` by file read)

- **On FILM (`donnie-body.film.glb`)**:
  - The GLB's `donnie_clay_skin` carries `KHR_materials_sheen: { sheenColorFactor: [1, 1, 1], sheenRoughnessFactor: 0.50 }` (`MEASURED` in B7711).
  - **The page DROPS and REPLACES it** when loading Donnie: `src/scenes/donnie/built/wear.ts:10–14` (`WORN: { donnie_clay_skin: "clay" }`) and `l.63–80` (`wearWorld`) replace `donnie_clay_skin` with `worldMaterial("clay", tier)` (`MEASURED` by file read).
  - `src/world/materials.ts:266–269` builds `worldMaterial("clay")` from `config/look.json:234–248`, which sets **`sheen: 0.25`** (4x weaker than `1.0`), **`sheenColour: "#ffd8c0"`** (warm peach tint `[1.0, 0.85, 0.75]`, not white `[1, 1, 1]`), **`sheenRoughness: 0.50`** (broad, not sharp grazing `0.28`), and matte clay **`roughness: [0.74, 0.86]`** (`MEASURED` by file read).
- **On ROUGH (`donnie-body.rough.glb`)**:
  - `src/scenes/donnie/built/wear.ts:37` lists `"donnie_painted"` in `KEPT`, and `l.72–74` (`if (how.as === "KEPT") return m;`) **KEEPS** the GLB material as-is: full-strength chalky white **`sheen = 1.0`**, **`sheenColorFactor = [1, 1, 1]`**, sharp grazing **`sheenRoughnessFactor = 0.28`**, and **`roughness = 0.40`** (`MEASURED` by file read).
- **Result**: Film hands never wear the GLB's white `1.0` sheen — they wear `worldMaterial("clay")`'s weak, warm, broad sheen (`0.25`, `#ffd8c0`, `0.50`). Rough hands keep the GLB's full white sharp sheen (`1.0`, `[1, 1, 1]`, `0.28`), which produces the white knuckle stripes and pale ridge; zeroing `donnie_painted` sheen removes that white grazing layer and brings rough within `1.5–2.5 / 255` of film (`MEASURED`).

---

## Item 6(iii) — Forecasts with Bands (Before Start): Two Un-Drawn Stills (`blue 1.75` + `donnie_painted` Sheen=0 Alone) (`RECKONED`)

V1 targets (`+-10.0 / 255`): `donnie_R_hand = [152.0, 97.4, 78.1]`, `donnie_L_hand = [185.0, 115.1, 91.9]` (`STATED`).
Note: Part 1 (`src/world/lights.ts:1638-1640`, `blue 1.75`) is film-only (`!isDonniePainted`), so on rough tier only Part 2 (`l.1641-1653`) acts. Reckoning from measured `v1_rough_base_nosheen` (`R [139.3, 93.0, 67.5]`, `L [193.6, 112.0, 81.5]`) plus Part 2's measured delta on sheen-free film (`B7687`: `R [+4.6, +3.6, +3.6]`, `L [-17.1, -6.2, -6.5]`) and on rough (`R [+6.5, +4.5, +3.6]`, `L [-19.2, -9.5, -10.7]`):

| Row (`v1_rough_chg_nosheen`, `blue 1.75`) | Measured `base_nosheen` (`07307998`) | Forecast RGB (`chg_nosheen`) | Forecast Band | Forecast `delta_v1` | Expected Band Status |
|---|---|---|---|---|---|
| `seat rough R` | `[139.3, 93.0, 67.5]` | **`[144.3, 96.8, 71.1]`** | `+-2.0 / +-2.0 / +-2.0` | `[-7.7, -0.6, -7.0]` | IN (`maxAbs ~ 7.7`) (`RECKONED`) |
| `seat rough L` | `[193.6, 112.0, 81.5]` | **`[175.6, 105.2, 74.5]`** | `+-2.5 / +-2.5 / +-2.5` | `[-9.4, -9.9, -17.4]` | **OUT in B** (`~-17.4`, matching B7687 film `-19.4`) (`RECKONED`) |

Runner (`scratch/world_light_b7675/run_b7713.mjs`): draws ONLY the two un-drawn stills (`v1_rough_chg_nosheen` and `over_rough_chg_nosheen`), bound `150 s`, reckoned elapsed `~52 s` (`~98 s` under bound), Gate (i) `>= 5,600 MB`, `3,000 MB` floor before `ctx.close()`, restores `src/world/lights.ts` to `07307998` and removes `/tmp/donnie-body.rough.painted_nosheen.glb` in `finally` (`STATED`).
