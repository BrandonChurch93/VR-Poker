# Call 248 (M157) — Real Game-Pipeline G3 Grade (`[1.13, 0.93, 0.93]`), `max_sal` Stop, Redrawn Vince Boxes & Record Mends

Branch: `agent/world-light` (on top of `bfb69abd` / `5a49c07f`)
Machine: `Linux 6.1.155 x86_64 (4x Intel(R) Xeon(R) Processor @ 2.90GHz)`
Renderer: `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`
Verification: `npx tsc --noEmit` (clean), `npx vitest run tests/world.lights.test.ts tests/world.bench.test.ts tests/world.flag.test.ts tests/config.test.ts` (31/31 PASS, MEASURED), `references/approved` integrity (`sha256sum -c MANIFEST.sha256` 15/15 OK, MEASURED).

---

## 1. Config & Code Changes

- `config/look.json`: set `grade.gain` to `[1.13, 0.93, 0.93]` (G3), leaving `lift: [0, 0, 0]` and `saturation: 1` unchanged (M157 pt 3(a)). Call 243 bench probes (`bfb69abd`) are NOT carried into `config/look.json` or `src/`.
- `src/world/README.md` line 252: mended to state that `useHeadsetGrade` (`src/core/headsetgrade.ts`, called at `src/capture/api.ts:637`, reading `gradeNumbers()`) applies gain, lift and saturation on the headset path, proven on the page and in the headset emulator only; a real headset check stays open for the Look lock (M157 pt 3(e)).
- `src/world/look.ts` lines 68–72: documented `SEAT_DIRECTIONS` as fixed unit compass axes from the table centre to the three seats' room-layout positions (room geometry, not look numbers) (M157 pt 5).
- `pipeline/look/bench/call242_light/measure.py` line 153: changed `dome_minus_chin` gate from `>= 12.0` to `14.0 <= val <= 22.0` (M144 4(a), M157 pt 5).
- `pipeline/look/bench/call242_light/REPORT.md` lines 148–151: mended descriptions (b) (`130.4 s / 13 = 10.03 s`), (c) (`+0 extra` draw-call claim), (d) (`62.9 / 61.9` -> `62.1 / 61.1`), and noted in (a) that `run_trial.mjs` was updated to name the file's keys and not rerun (M157 pt 5).
- `pipeline/look/bench/call242_light/run_meta.json`: added `machine` and `renderer` fields (M157 pt 5).

---

## 2. Real Game-Pipeline G3 Rest Gates & Rendered vs Recoloured Deltas (M157 pt 3(a))

All 20 raws (`rest`, `knock_sal`, `max_sal`, `max_donnie`, `lamp_out` × `rig_on`/`rig_off` × `film`/`rough`) were rendered directly through `src/` (`src/core/sampler.ts:94` reading `config/look.json` `grade.gain = [1.13, 0.93, 0.93]`) with zero script-side grade or light overrides (`rig_on`), mounting the exact same Sal D3+E1 (`cfda21a5`) and table (`36e13bb4`) GLBs as Call 242.

### Rest Gates (`rest.rig_on`, MEASURED, `metrics.json`)

| Box / Metric | V1 `L*` | `film` `L*` (Δ vs V1) | `rough` `L*` (Δ vs V1) | Gate | `film` / `rough` |
|---|---:|---:|---:|---|---|
| `dome` | 82.27 | 83.19 (+0.92) | 82.95 (+0.68) | ±4.0 | PASS / PASS |
| `forehead` | 72.55 | 71.08 (-1.47) | 70.12 (-2.43) | ±4.0 | PASS / PASS |
| `nose` | 72.69 | 75.01 (+2.32) | 74.77 (+2.08) | ±4.0 | PASS / PASS |
| `chin` | 63.87 | 67.84 (+3.97) | 67.54 (+3.67) | ±4.0 | PASS / PASS |
| `dome - chin` | 18.40 | 15.35 | 15.41 | 14.0–22.0 | PASS / PASS |
| `jacket_upper` | 32.20 | 28.60 (-3.60) | 29.02 (-3.18) | ±4.0 | PASS / PASS |
| `jacket_mid` | 21.75 | 19.45 (-2.30) | 19.03 (-2.72) | ±4.0 | PASS / PASS |
| `jacket_lower` | 18.50 | 22.13 (+3.63) | 22.13 (+3.63) | ±4.0 | PASS / PASS |
| `felt_mid` | 52.96 | 51.56 (-1.40) | 51.51 (-1.45) | ±2.0 | PASS / PASS |
| `felt_near_R` | 43.60 | 41.97 (-1.63) | 41.90 (-1.70) | ±2.0 | PASS / PASS |
| `rail_R` | 27.76 | 29.70 (+1.94) | 30.06 (+2.30) | ±2.0 | PASS / FAIL |
| `prop_stack_bills` | 82.77 | 83.02 (+0.25) | 83.02 (+0.25) | ±2.0 | PASS / PASS |

- `film`: **12/12 PASS** (including `chin +3.97` and `rail_R +1.94`).
- `rough`: **11/12** (`rail_R +2.30`, expected per M157 pt 3(b) — not chased with the light).
- Whites `a*` (`film` / `rough` vs V1): `shirt_front` `+7.24 / +7.03` (V1 `+7.47`), `prop_stack_bills` `+7.37 / +7.37` (V1 `+7.44`), `prop_dice` `+8.08 / +7.98` (V1 `+8.30`).
- Wall right of door `(2020, 210, 80×80)`: V1 `(55.9, +8.0, +23.3)` vs G3 `film` `(53.89, +18.17, +27.64)`.

### Boxes Differing by > 0.5: Rendered G3 vs Call 242 Post-Recoloured G3 (M157 pt 3(a), MEASURED)

All deltas are ±1 LSB 8-bit sRGB rounding differences from applying `grade.gain` in floating-point inside `Sampler`'s fragment shader (`src/core/sampler.ts:94`) prior to the single 8-bit sRGB quantization, versus post-recolouring an already 8-bit-quantized PNG. Max `|delta|` across all 20 boxes: `0.61` (`film`), `0.83` (`rough`). Zero `L*` deltas exceed `0.5` on either tier (max `|dL|` is `0.42` on `film` and `0.32` on `rough`).

Boxes with `max(|dL|, |da|, |db|) > 0.5` on **`film`** (5 boxes):

| Box | Rendered G3 `(L*, a*, b*)` | Recoloured G3 `(L*, a*, b*)` | Delta `(dL, da, db)` |
|---|---:|---:|---:|
| `nose` | `(75.01, +25.17, +30.46)` | `(74.79, +25.70, +30.16)` | `(+0.22, -0.53, +0.30)` |
| `jacket_mid` | `(19.45, +15.28, +8.09)` | `(19.03, +15.47, +7.48)` | `(+0.42, -0.19, +0.61)` |
| `prop_stack_bills` | `(83.02, +7.37, +17.17)` | `(82.77, +7.89, +16.82)` | `(+0.25, -0.52, +0.35)` |
| `prop_dice` | `(71.79, +8.08, +24.37)` | `(71.54, +8.62, +24.03)` | `(+0.25, -0.54, +0.34)` |
| `donnie_side` | `(21.74, +19.88, +20.18)` | `(21.51, +20.48, +19.90)` | `(+0.23, -0.60, +0.28)` |

Boxes with `max(|dL|, |da|, |db|) > 0.5` on **`rough`** (7 boxes):

| Box | Rendered G3 `(L*, a*, b*)` | Recoloured G3 `(L*, a*, b*)` | Delta `(dL, da, db)` |
|---|---:|---:|---:|
| `dome` | `(82.95, +15.64, +22.62)` | `(83.19, +15.12, +22.95)` | `(-0.24, +0.52, -0.33)` |
| `forehead` | `(70.12, +22.36, +30.08)` | `(70.36, +21.83, +30.39)` | `(-0.24, +0.53, -0.31)` |
| `shirt_front` | `(83.46, +7.03, +24.71)` | `(83.39, +6.77, +24.07)` | `(+0.07, +0.26, +0.64)` |
| `jacket_mid` | `(19.03, +15.47, +7.48)` | `(19.00, +15.34, +8.14)` | `(+0.03, +0.13, -0.66)` |
| `felt_near_R` | `(41.90, -28.64, +28.28)` | `(41.62, -27.81, +27.95)` | `(+0.28, -0.83, +0.33)` |
| `prop_stack_bills` | `(83.02, +7.37, +17.17)` | `(82.77, +7.89, +16.82)` | `(+0.25, -0.52, +0.35)` |
| `vince_top` | `(49.14, +29.84, +30.22)` | `(49.36, +29.30, +30.50)` | `(-0.22, +0.54, -0.28)` |

---

## 3. Redrawn Vince Boxes (M157 pt 2(b)) & `lamp_out`

Overlay committed: `call248_g3_boxes_overlay.jpg`.
Redrawn to match M151's boxes on the rig-lit part of Vince (`vince_top = (360, 260, 80, 60)`, `vince_side = (300, 520, 60, 50)`):

- `film`: `vince_top` `49.12` at rest (`35.30` `rig_off`) -> `42.27` at `max_donnie` (**`-6.85 L*`**, gate `<= +2.0` PASS); `vince_side` `10.56` throughout (`+0.00`).
- `rough`: `vince_top` `49.14` at rest (`35.14` `rig_off`) -> `42.27` at `max_donnie` (**`-6.87 L*`**, gate `<= +2.0` PASS); `vince_side` `10.56` throughout (`+0.00`).
- `lamp_out`: `rig_on` and `rig_off` PNGs are **byte-identical** on both `film` and `rough`; Sal `dome` reads `7.22 L*` under G3 (was `6.95` at G0).

---

## 4. Lamp at the Stop Toward Sal (`max_sal`, M157 pt 2(e))

The game's lamp **can** reach `swingZ = -maxSwing = -0.60 rad` (`-34.38 deg` toward Sal): `src/scenes/room/room.ts` lines 317 & 322 clamp `l.swingZ` symmetrically to `±T.maxSwing` (`0.60` in `src/scenes/room/layout.ts:426`), and `run_states.mjs` sets `r.lamp.swingZ = -0.60` directly.

| Box (`film` `L*`) | `rest` `rig_on` | `max_sal` `rig_on` (Δ) | `rest` `rig_off` | `max_sal` `rig_off` (Δ) |
|---|---:|---:|---:|---:|
| `dome` | 83.19 | 95.24 (+12.05) | 45.59 | 94.36 (+48.77) |
| `forehead` | 71.08 | 92.67 (+21.59) | 40.27 | 91.27 (+51.00) |
| `nose` | 75.01 | 90.98 (+15.97) | 38.82 | 87.70 (+48.88) |
| `chin` | 67.84 | 78.68 (+10.84) | 34.84 | 42.75 (+7.91) |
| `shirt_front` | 84.21 | 87.60 (+3.39) | 46.93 | 46.93 (+0.00) |
| `jacket_upper` | 28.60 | 46.97 (+18.37) | 3.93 | 27.46 (+23.53) |
| `felt_mid` | 51.56 | 14.26 (-37.30) | 51.56 | 14.26 (-37.30) |

Clipping (`>= 250/255` pixel % on `film` / `rough`, `max_val = 255` in red channel under G3):
- Sal head `(1240, 400, 260×240)`: `rest.rig_on` `4.63% / 4.55%`, `knock_sal.rig_on` `7.19% / 6.95%`, `max_sal.rig_on` **`20.04% / 19.67%`**, `max_sal.rig_off` **`15.82% / 15.89%`**.
- Sal torso `(1180, 640, 300×260)`: `rest.rig_on` `5.89% / 6.25%`, `knock_sal.rig_on` `18.96% / 19.17%`, `max_sal.rig_on` `4.80% / 5.48%`, `max_sal.rig_off` `0.01% / 0.05%`.

Just as on Donnie's stand-in at `max_donnie`, the blown highlight on Sal's head at `max_sal` is primarily the lamp's own cone (`15.82%` `>= 250` with `rig_off`, `dome` `94.36`), and the men's rig adds `+4.22 pp` (`20.04%`, `dome` `95.24`), staying on the Look lock list (M124 pt 2(a)).

---

## 5. Committed Artifacts (`pipeline/look/bench/call248_g3/`)

- Scripts: `run_states.mjs`, `measure.py`, `make_sheets.py`
- Data: `run_meta.json`, `metrics.json`, `REPORT.md`
- Sheets & Overlay (visually inspected):
  - `call248_g3_boxes_overlay.jpg`
  - `call248_g3_comparison.jpg`
  - `call248_g3_states.jpg`
- Raws (`raw/`, 20 frames):
  - `{rest,knock_sal,max_sal,max_donnie,lamp_out}.{rig_on,rig_off}.{film,rough}.png`
