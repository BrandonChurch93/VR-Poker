# B7727 Result Paper — Item 5 & Item 6 (Rough Blue `1.30` on Weight-Meant Copy `w028`)

- **Timestamp (MT)**: `2026-12-13 10:25 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Plan paper commit**: `db5f796520` (`MEASURED`)
- **Dry-match proof before start**: `DRY_MATCH file=src/world/lights.ts oldGrade=1 (line 1638) oldBlock=1 (line 1641)` (`MEASURED`)
- **Run summary**: ONE start (`timeout 240s node scratch/world_light_b7675/run_b7727.mjs`), **4 rough stills** (`v1_rough_base_w028`, `over_rough_base_w028`, `v1_rough_chg_w028_b130`, `over_rough_chg_w028_b130`), `exit 0` in **`100.22 s`** (`139.78 s` under `240 s` bound). Gate (i) `5,978 MB` (`>= 5,600 MB`), `memLeast 4,415 MB` (`>= 3,000 MB`), `rootLeast 1,865 MB`, `shmLeast 2,823 MB`. `src/world/lights.ts` restored to `07307998` and `/tmp/donnie-body.rough.w028.glb` removed in `finally` (`MEASURED`).
- **Status**: Reading & scratch result only; nothing named, offered, or laid; no bar MET (`STATED`).

---

## 1. Item 4(i) & 4(ii) Forecasts — STOOD or FELL (`MEASURED`)

V1 targets (`+-10.0 / 255`): `donnie_R_hand = [152.0, 97.4, 78.1]`, `donnie_L_hand = [185.0, 115.1, 91.9]` (`STATED`).

| Target Row (`w028`, rough grade `vec3(1.16, 1.02, 1.30)`) | Forecast (Band) | Measured RGB | Miss (`meas - fcst`) | Verdict | `delta_v1` | Test Level (`+-10`) |
|---|---|---|---|---|---|---|
| `seat_rough_R` (with grade `1.30`) | `[150.1, 101.9, 82.8]` (`+-2.5/2.5/3.0`) | **`[149.2, 100.2, 74.7]`** | `[-0.9, -1.7, -8.1]` | **FELL** (B `-8.1` outside `+-3.0`; R & G stood) | `[-2.8, +2.8, -3.4]` | `maxAbs 3.4` (**IN**) (`MEASURED`) |
| `seat_rough_L` (with grade `1.30`) | `[179.9, 109.6, 84.5]` (`+-2.5/2.5/3.0`) | **`[177.3, 102.0, 76.4]`** | `[-2.6, -7.6, -8.1]` | **FELL** (all 3 channels outside band) | `[-7.7, -13.1, -15.5]` | `maxAbs 15.5` (**OUT** in G & B) (`MEASURED`) |
| `over_rough_L` `[2360,330,2600,450]` (`1.30`) | `[177.5, 105.7, 80.5]` (`+-3.0/3.0/3.5`) | **`[176.5, 98.9, 75.1]`** | `[-1.0, -6.8, -5.4]` | **FELL** (G `-6.8`, B `-5.4` outside band; R stood) | — | (`MEASURED`) |
| `donnie_neck` bare `[1090,315,1126,328]` (`1.30`) | `[176.7, 113.9, 83.5]` (`+-0.5`) | **`[176.7, 113.9, 83.5]`** | `[0.0, 0.0, 0.0]` | **STOOD** | `[+41.6, +39.7, +38.5]` | `maxAbs 41.6` (**OUT**) (`MEASURED`) |

- As-is `w028` rows (unchanged from B7722): `seat_rough_R_base_w028 [142.2, 96.4, 70.8]` (`maxAbs 9.8`, **IN**); `seat_rough_L_base_w028 [198.4, 118.3, 87.4]` (`maxAbs 13.4`, **OUT** in R) (`MEASURED`).

---

## 2. Why `1.02 -> 1.30` Dropped Green and Canceled Blue (`MEASURED` by file read)

- Found in **`src/world/lights.ts:877–880`**: a second shader pass (`MEN_HAND_SPECS.donnie_painted`) runs on `donnie_painted` with:
  - `scale: "vec3(0.760, 0.675, 0.605)"`,
  - `mask: "smoothstep(0.18, 0.28, diffuseColor.r - diffuseColor.b) * smoothstep(0.16, 0.22, diffuseColor.b)"`.
- `donnie_painted`'s vertex `COLOR_0` skin blue is `0.211`. `menBodySkinColor` (`lights.ts:1669`) multiplies `diffuseColor.b` by `0.76 * B_mult`:
  - At `B_mult = 1.02`: `diffuseColor.b = 0.211 * 0.76 * 1.02 = 0.1636` -> `smoothstep(0.16, 0.22, 0.1636) = 0.011` (`MEN_HAND_SPECS` was `< 1%` active — dormant!).
  - At `B_mult = 1.30`: `diffuseColor.b = 0.211 * 0.76 * 1.30 = 0.2085` -> `smoothstep(0.16, 0.22, 0.2085) = 0.90`! That **turned on** `MEN_HAND_SPECS`'s `vec3(0.760, 0.675, 0.605)` darkening pass, multiplying B by `0.605` (canceling the `1.30` lift) and G by `0.675` (dropping left-hand green by `-7.6` in `seat` and `-6.8` in `over`) (`MEASURED` by file read & render).

---

## 3. Neck and Cuff Boxes Under Grade `1.30` (`MEASURED`)

All four boxes are **identical (`0.0` diff)** between `as-is` (`07307998`), `way (1.02)`, and `way (1.30)` on `w028`:
- `donnie_neck` (`b1332` box `[1078,327,1114,335]`): **`[232.1, 180.8, 154.2]`** (`maxAbs 109.2`, OUT; clips white tee).
- `donnie_neck` bare skin `[1090,315,1126,328]`: **`[176.7, 113.9, 83.5]`** (`maxAbs 41.6`, OUT).
- `R_cuff` (`n=509`): **`[122.8, 101.6, 86.3]`**.
- `L_cuff/lapel` (`n=3,434`): **`[76.2, 59.2, 45.9]`**.

---

## 4. Item 6 Kept Sheet (`MEASURED`)

- File: `scratch/world_light_b7675/b7727_kept_sheet.jpg` (`1848x684`, built from kept files; visually inspected; all 6 cells named in picture).
- Columns: `AS-IS (07307998) | WEIGHT 0.28` | `WAY (rough blue 1.02) | WEIGHT 0.28` | `WAY (rough blue 1.30) | WEIGHT 0.28`.
- Rows: `SEAT` and `OVER`.
- Key logged in `/tmp/world_light_sheet_keys.txt` (never pushed to git) (`STATED`).
