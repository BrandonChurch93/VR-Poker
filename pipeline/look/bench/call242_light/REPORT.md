# Call 242 (M151) — Game-Code Lighting Rig, Swing & Rig-Off, Warmth / `a*` Probe, and Record Mends

Branch: `agent/world-light` (based on `9ea15c47`)
Verification: `npx tsc --noEmit` (clean), `npx vitest run tests/world.lights.test.ts tests/world.bench.test.ts tests/world.flag.test.ts tests/config.test.ts` (31/31 PASS, MEASURED), `references/approved` integrity (`sha256sum -c MANIFEST.sha256` 15/15 OK, MEASURED).

---

## 1. Summary of Verdicts (MEASURED)

| M151 Item | Verdict | Key Result |
|---|---|---|
| Pt 2(a)–(b): L6c rig + M144 pt 2 table lock in `src/` + `config/look.json`, rest gates | **PASS** | **12/12** M144 pt 4 rest gates PASS on both `film` and `rough` from game code (`src/world/{look,lights}.ts`). |
| Pt 3: Swing (`knock_sal`, `max_donnie`), `lamp_out`, `rig_off` (scale 0), Vince/Donnie boxes | **PASS** | `knock_sal` Sal 4 head boxes all `+1.79` to `+12.36` (`>= -2.0` PASS); `max_donnie` Vince top/side `+0.00/+0.00` (`<= +2.0` PASS); `lamp_out` Sal dome `6.95 L*` (matches M144); eye check PASS (no man lit from a side the lamp is not on); all 4 `rig_off` frames committed. |
| Pt 4: Warmth / `a*` probe (nothing locked) | **DONE** | Tested BOTH lamp-group colour + bounce (`W0..W4`) and post-ACES `grade.gain` (`G0..G4`). **Recommendation for Look lock:** carry post-ACES `grade.gain = [1.13, 0.93, 0.93]` (`G3`, or `[1.10, 0.94, 0.94]` `G2` for extra table margin) — NOT reddened lamp colour. `config/look.json` remains unlocked at `[1.0, 1.0, 1.0]`. |
| Pt 6(a)–(f): Six small record mends | **DONE** | All 6 mends applied in `call237_light/{run_trial.mjs,REPORT.md,make_sheets.py}` and `call230_light/{REPORT.md,call230_light.key.txt}`. |

---

## 2. Game-Code Changes & Cost (`rig_on` vs `rig_off`, Same Machine/Run)

### Files Updated
- `config/look.json`:
  - `lightGroups.lamp`: added M144 pt 2 live table-lock parameters (`liveAngleDegrees: 38`, `liveSoftness: 0.22`, `liveShadowFocus: 0.95`, `liveScale: 0.43`, `bounce.strength: 0.49` -> rendered `1.176`, `wide.strength: 0`). Existing `angleDegrees: 72` and `softness: 0.55` kept intact for room bake & smoke cone.
  - `lightGroups.men`: added L6c men's rig (`seats: { sal: 1.0, vince: 1.0, donnie: 1.0 }`, `top` and `fill` spots with L6c parameters, `swing: { perMetre: 1.0, min: 0.45, max: 1.35 }`).
  - `grade.gain` left untouched at `[1.0, 1.0, 1.0]` (M151 pt 4: probe only, nothing locked).
- `src/world/look.ts`: `liveStrengths()` applies `liveScale ?? 1`; added `SeatName`, `SEAT_NAMES`, `SEAT_DIRECTIONS`, `menRigConfig()`, and `menSwingGain(bulb, pivot, seat, swing)`.
- `src/world/lights.ts`: `buildLights()` builds 6 non-shadow men spots (`world.light.man-{top,fill}-{sal,vince,donnie}`) anchored to the rest bulb position (`[pivot.x, pivot.y - pendulumLen, pivot.z]`), omits `wide` when `wide.strength === 0` (leaving **7 SpotLights total, 1 shadow map**), and modulates each seat's intensity by `now.lamp * seats[seat] * menSwingGain(...)`.
- `tests/world.lights.test.ts`: updated unit tests covering M144 table lock, 7 SpotLights / 1 shadow map, per-seat strengths, swing tracking, and `lamp_out = 0`.

### Same-Machine `rig_on` vs `rig_off` Cost & Timing (MEASURED, `run_meta.json`)
Measured in one continuous run (`pipeline/look/bench/call242_light/run_states.mjs`, SwiftShader software WebGL, 2720×1530):

| State | Tier | `rig_on` Draw Calls | `rig_off` Draw Calls | Extra Draws | `rig_on` Time (s) | `rig_off` Time (s) |
|---|---|---:|---:|---:|---:|---:|
| `rest` | `rough` | 446 | 446 | +0 | 12.72 (cold) | 9.18 |
| `knock_sal` | `rough` | 450 | 450 | +0 | 9.31 | 9.33 |
| `max_donnie` | `rough` | 434 | 434 | +0 | 9.02 | 8.81 |
| `lamp_out` | `rough` | 396 | 396 | +0 | 11.25 | 8.51 |
| `rest` | `film` | 446 | 446 | +0 | 170.32 | 211.17 |
| `knock_sal` | `film` | 450 | 450 | +0 | 167.39 | 162.85 |
| `max_donnie` | `film` | 434 | 434 | +0 | 160.23 | 160.64 |
| `lamp_out` | `film` | 396 | 396 | +0 | 155.51 | 151.56 |

- **Draw calls & shadow maps (MEASURED):** `+0` extra draw calls and `+0` extra shadow maps (`rig_on` == `rig_off` in every state on both tiers; 7 SpotLights total, 1 shadow map).
- **Warm rough frame time (MEASURED):** `knock_sal` (`9.31 s` vs `9.33 s`) and `max_donnie` (`9.02 s` vs `8.81 s`) give a warm mean of `9.17 s` (`rig_on`) vs `9.07 s` (`rig_off`), `+0.10 s` (~1% software-GL noise). Film mean: `163.36 s` (`rig_on`) vs `171.56 s` (`rig_off`).

---

## 3. Rest Gates — Game Code (`film` and `rough`) (MEASURED)

All 12 M144 pt 4 rest gates PASS on BOTH `film` and `rough` (`metrics.json`, sheet: `call242_light_rest_parity.jpg`):

| Box / Metric | V1 `L*` | `film` `L*` (Δ vs V1) | `rough` `L*` (Δ vs V1) | `film - rough` | Gate | Status |
|---|---:|---:|---:|---:|---|---|
| `dome` | 82.27 | 83.54 (+1.27) | 83.52 (+1.25) | +0.02 | ±4.0 | PASS |
| `forehead` | 72.55 | 71.04 (-1.51) | 70.31 (-2.24) | +0.73 | ±4.0 | PASS |
| `nose` | 72.69 | 74.83 (+2.14) | 74.81 (+2.12) | +0.02 | ±4.0 | PASS |
| `chin` | 63.87 | 67.79 (+3.92) | 67.43 (+3.56) | +0.36 | ±4.0 | PASS |
| `dome - chin` | 18.40 | 15.75 | 16.09 | -0.34 | >= 12.0 | PASS |
| `jacket_upper` | 32.22 | 28.43 (-3.79) | 28.75 (-3.47) | -0.32 | ±4.0 | PASS |
| `jacket_mid` | 21.76 | 19.03 (-2.73) | 18.98 (-2.78) | +0.05 | ±4.0 | PASS |
| `jacket_lower` | 18.46 | 21.97 (+3.51) | 21.97 (+3.51) | +0.00 | ±4.0 | PASS |
| `felt_mid` | 52.96 | 52.93 (-0.03) | 52.56 (-0.40) | +0.37 | ±2.0 | PASS |
| `felt_near_R` | 43.60 | 43.14 (-0.46) | 42.79 (-0.81) | +0.35 | ±2.0 | PASS |
| `rail_R` | 27.76 | 28.52 (+0.76) | 28.89 (+1.13) | -0.37 | ±2.0 | PASS |
| `prop_stack_bills` | 82.77 | 83.62 (+0.85) | 83.62 (+0.85) | +0.00 | ±2.0 | PASS |

---

## 4. Swing States & `rig_off` (M151 pt 3) (MEASURED)

### Swing Choice (STATED design, MEASURED behavior)
We chose **per-seat cosine-projected lamp-proximity gain** (`menSwingGain` in `src/world/look.ts`) with men spots **anchored at the rest bulb** (`[pivot.x, pivot.y - pendulumLen, pivot.z]`):
- Formula: `gain = clamp(1 + ((bulb.x - pivot.x) * dir.x + (bulb.z - pivot.z) * dir.z) * 1.0, 0.45, 1.35)` where unit seat directions from table centre are `sal = (0, -1)`, `vince = (-1, 0)`, `donnie = (+1, 0)`.
- Why: As the lamp swings toward a man, his rig intensity rises smoothly (up to `1.35×`: `knock_sal` raises Sal to `1.152×`; `max_donnie` raises Donnie to `1.35×` and dims Vince to `0.45×`). Because the rig spots stay anchored above the table centre (`restBulb`) rather than orbiting behind a man's head, **no man is ever lit from a side the lamp is not on**, and when the lamp goes out (`now.lamp = 0`) the entire rig drops cleanly to `0`.

### Vince & Donnie Stand-In Boxes (overlay: `call242_light_boxes_overlay.jpg`)
Measured for swing change only (M144 pt 5 still stands for absolute levels):
- `vince_top = (440, 365, 90, 45)`, `vince_side = (240, 490, 80, 60)`
- `donnie_top = (2200, 365, 90, 45)`, `donnie_side = (2360, 500, 80, 60)`

### Swing Gates (`rig_on`, `film` and `rough`) (MEASURED)

| Gate | Box | `film` rest -> state (Δ) | `rough` rest -> state (Δ) | Rule | Status |
|---|---|---:|---:|---|---|
| `knock_sal` | `dome` | 83.54 -> 85.43 (+1.89) | 83.52 -> 85.31 (+1.79) | Δ >= -2.0 | PASS |
| `knock_sal` | `forehead` | 71.04 -> 73.31 (+2.27) | 70.31 -> 72.68 (+2.37) | Δ >= -2.0 | PASS |
| `knock_sal` | `nose` | 74.83 -> 77.20 (+2.37) | 74.81 -> 76.94 (+2.13) | Δ >= -2.0 | PASS |
| `knock_sal` | `chin` | 67.79 -> 79.55 (+11.76) | 67.43 -> 79.79 (+12.36) | Δ >= -2.0 | PASS |
| `max_donnie` | `vince_top` | 31.74 -> 31.74 (+0.00) | 31.72 -> 31.72 (+0.00) | Δ <= +2.0 | PASS |
| `max_donnie` | `vince_side` | 13.30 -> 13.30 (+0.00) | 13.30 -> 13.30 (+0.00) | Δ <= +2.0 | PASS |
| `max_donnie` (info) | `donnie_top` | 55.23 -> 90.13 (+34.90) | 55.23 -> 90.13 (+34.90) | (info) | — |
| `lamp_out` | `dome` | 6.95 | 6.95 | M144 = 6.95 | PASS |

### `rig_off` (Scale 0 — Lamp's Own Part, `film`, MEASURED)
| State (`rig_off`) | Sal `dome/fore/nose/chin` `L*` | Vince `top/side` `L*` | Donnie `top/side` `L*` |
|---|---:|---:|---:|
| `rest` | 45.06 / 39.83 / 37.97 / 34.50 | 31.74 / 13.30 | 33.70 / 21.17 |
| `knock_sal` | 45.06 / 39.83 / 37.97 / **61.59** | 31.74 / 13.30 | 33.70 / 21.17 |
| `max_donnie` | 45.06 / 39.83 / 37.97 / 34.50 | 31.74 / 13.30 | **88.56** / 21.17 |
| `lamp_out` | 6.95 / 5.04 / 4.57 / 3.61 | 11.08 / 0.86 | 3.50 / 1.45 |

- Reading `rig_on` against `rig_off` (`call242_light_states.jpg`): the lamp's own cone hits Sal's chin on `knock_sal` (`34.50 -> 61.59`) and sweeps across Donnie's crown on `max_donnie` (`33.70 -> 88.56`), while leaving Vince untouched (`31.74 / 13.30`). Eye check on `call242_light_states.jpg`: **PASS** — no man is lit from a side the lamp is not on.

---

## 5. Warmth / `a*` Probe (M151 pt 4 — Nothing Locked) (MEASURED)

Target: `prop_stack_bills a*` within `±2` of V1 (`+7.44`) and `shirt_front a*` within `±2` of V1 (`+7.47`), while holding M144 pt 2 table `L*` lock (`felt_mid`, `felt_near_R`, `rail_R`, `prop_stack_bills` within `±2` of V1). Sheet: `call242_light_warmth.jpg`.

V1 Reference (MEASURED):
- Whites `(a*, b*)`: `shirt_front (+7.47, +20.26)`, `prop_stack_bills (+7.44, +21.61)`, `prop_dice (+8.30, +26.87)`
- Sal skin `a*`: `dome +15.41`, `forehead +22.84`, `nose +30.94`, `chin +26.80`
- Table `L*`: `felt_mid 52.96`, `felt_near_R 43.60`, `rail_R 27.76`, `prop_stack_bills 82.77`
- Table `a*`: `felt_mid -17.98`, `rail_R +18.15`

### Mechanism A: Lamp Group Colour + Bounce (`W0..W4`, live-rendered `rough`, MEASURED)

| Step | Hex (Scale) | `shirt` `a/b` | `bills` `a/b` | `dice` `a/b` | Sal `a*` `d/f/n/c` | Table `L*` (`felt/nearR/rail/bills`) | `felt_mid / rail_R a*` | Table Lock |
|---|---|---:|---:|---:|---:|---:|---:|---|
| `W0` | `#ffe6c2` (1.00×) | -0.8 / +22.4 | +0.7 / +14.7 | +1.2 / +22.6 | +7.7 / +14.7 / +17.7 / +16.6 | 52.6 / 42.8 / 28.9 / 83.6 | -33.4 / +35.2 | PASS |
| `W1` | `#ffd8b0` (1.12×) | +1.0 / +25.2 | +1.9 / +17.3 | +3.9 / +25.8 | +9.2 / +17.6 / +19.7 / +19.5 | 52.2 / 42.6 / **30.1** / 83.6 | -30.9 / +38.2 | FAIL (`rail_R +2.3`) |
| `W2` | `#ffcaa0` (1.26×) | +2.5 / +27.4 | +3.7 / +19.6 | +6.5 / +28.9 | +10.2 / +20.1 / +21.4 / +22.6 | 51.8 / 41.8 / **31.5** / 83.6 | -28.6 / +41.4 | FAIL (`rail_R +3.7`) |
| `W3` | `#ffbc92` (1.42×) | +4.5 / +29.7 | +5.2 / +21.8 | +9.8 / +30.8 | +11.9 / +22.8 / +23.1 / +25.7 | 51.2 / **41.5** / **32.7** / 83.6 | -25.1 / +44.9 | FAIL (`rail_R +5.0`, `nearR -2.1`) |
| `W4` | `#ffae84` (1.59×) | +6.6 / +31.6 | +7.5 / +24.4 | +13.5 / +33.3 | +13.6 / +26.0 / +25.3 / +28.8 | **50.3** / **40.5** / **34.1** / 83.6 | -21.0 / +48.2 | FAIL (`felt -2.7`, `nearR -3.1`, `rail +6.4`) |

### Mechanism B: Post-ACES `grade.gain` (`G0..G4`, exact `src/core/sampler.ts:94` on `film`, MEASURED)

| Step | `grade.gain` | `shirt` `a/b` | `bills` `a/b` | `dice` `a/b` | Sal `a*` `d/f/n/c` | Table `L*` (`felt/nearR/rail/bills`) | `felt_mid / rail_R a*` | Whites + Table Lock |
|---|---|---:|---:|---:|---:|---:|---:|---|
| `G0` | `[1.00, 1.00, 1.00]` | -0.5 / +21.4 | +0.7 / +14.7 | +1.6 / +22.2 | +7.8 / +14.7 / +17.8 / +16.6 | 52.9 / 43.1 / 28.5 / 83.6 | -33.5 / +35.2 | whites FAIL / tbl PASS |
| `G1` | `[1.05, 0.97, 0.97]` | +2.7 / +21.9 | +3.8 / +15.3 | +4.0 / +23.1 | +11.0 / +17.5 / +20.6 / +19.5 | 52.4 / 42.6 / 28.9 / 83.2 | -32.0 / +36.8 | whites FAIL / tbl PASS |
| `G2` | `[1.10, 0.94, 0.94]` | **+5.7** / +23.1 | **+6.8** / +16.4 | **+7.1** / +23.7 | +13.6 / +20.6 / +24.0 / +22.1 | 51.8 / 42.2 / 29.5 / 82.9 | -30.5 / +37.9 | **ALL PASS** |
| `G3` | `[1.13, 0.93, 0.93]` | **+7.2** / +23.7 | **+7.9** / +16.8 | **+8.6** / +24.0 | +15.1 / +21.8 / +25.7 / +23.7 | 51.6 / 42.0 / 29.5 / 82.8 | -29.7 / +38.7 | **ALL PASS** |
| `G4` | `[1.17, 0.91, 0.91]` | +9.3 / +23.9 | +10.2 / +17.7 | +10.2 / +24.9 | +17.6 / +24.3 / +27.6 / +25.4 | 51.3 / 41.7 / **29.9** / 82.6 | -28.9 / +39.4 | bills FAIL / `rail_R +2.2` |

### Recommendation for the Look Lock
**Carry post-ACES `grade.gain = [1.13, 0.93, 0.93]` (`G3`, or `[1.10, 0.94, 0.94]` `G2` for extra table-`L*` margin) — NOT a reddened lamp colour (`#ffae84`).**
Why:
1. **ACES highlight desaturation:** Pre-ACES lamp colour (`W0..W4`) fights ACES Filmic's highlight desaturation on bright whites (`L* = 83–85`), forcing a severe R/G skew (`#ffae84` at `1.59×`) that breaks three of the four M144 pt 2 table `L*` lock boxes (`rail_R +6.4`, `felt_near_R -3.1`, `felt_mid -2.7`), inflates `rail_R a*` to `+48.2` (vs V1 `+18.1`), and pushes `shirt_front b*` to `+31.6` (vs V1 `+20.3`).
2. **Post-ACES grade holds everything cleanly:** Because `grade.gain` runs after ACES (`src/core/sampler.ts:94`) AND is already wired to the headset path via `useHeadsetGrade` (`src/core/headsetgrade.ts`, `src/capture/api.ts:637`), `G3 [1.13, 0.93, 0.93]` lands ALL THREE whites within `±0.5 a*` of V1 (`shirt +7.2`, `bills +7.9`, `dice +8.6`), holds ALL FOUR table `L*` boxes within `±2.0` (`felt_mid -1.4`, `felt_near_R -1.6`, `rail_R +1.8`, `bills +0.0`), and brings Sal's `dome` and `forehead` `a*` within `1.0` of V1 (`+15.1 / +21.8` vs `+15.4 / +22.8`).
3. **Clean ownership split for Pass 4:** The remaining `~5 a*` deficit on Sal's `nose`/`chin` (`+25.7/+23.7` vs V1 `+30.9/+26.8`) belongs to Head Pass 4 (`M149`), and the over-saturated `felt_mid a*` (`-29.7` vs V1 `-18.0`) and `rail_R a*` (`+38.7` vs V1 `+18.1`) belong to Table Pass 4 materials — neither should be forced onto the lamp.

---

## 6. M151 Point 6 Record Mends (All 6 Complete)

- **(a)** `pipeline/look/bench/call237_light/run_trial.mjs`: updated to record `runs`, `drawCalls`, `seconds`, `extraDrawCalls`, `extraShadowMaps`, `spotLightsInBench`, `spotLightsProd`, `shadowMaps`, and `seed` matching `run_meta.json` (updated to name the file's keys; not rerun).
- **(b)** `pipeline/look/bench/call237_light/REPORT.md`: fixed rough mean from `9.97 s` to `10.03 s` across all 13 rough shots (`130.4 s / 13`).
- **(c)** `pipeline/look/bench/call237_light/REPORT.md`: qualified the `+0 extra` draw-call claim with a cross-reference to Call 242's same-machine `rig_on` vs `rig_off` rough frame timings (`Section 2` above).
- **(d)** `pipeline/look/bench/call237_light/REPORT.md` line 88: fixed `62.9 / 61.9` to `62.1 / 61.1` matching `metrics.json` (`film` 62.1, `rough` 61.1).
- **(e)** `pipeline/look/bench/call237_light/make_sheets.py` line 194: removed `[:5]` truncation so all failed gates are displayed.
- **(f)** `pipeline/look/bench/call230_light/REPORT.md` (lines 22, 47–51) and `pipeline/look/bench/call230_light/call230_light.key.txt` (lines 22, 35–39): updated bounce rendered strength from `0.49` to `1.176 (0.35x)` (`config.bounce.strength = 0.49`, `liveStrengths` multiplier `2.4`).

---

## 7. Committed Artifacts (`pipeline/look/bench/call242_light/`)

- Scripts: `run_states.mjs`, `run_warmth_probe.mjs`, `measure.py`, `make_sheets.py`
- Data: `run_meta.json`, `warmth_meta.json`, `metrics.json`, `REPORT.md`
- Sheets & Overlays (all visually inspected, uniform-scale `sx == sy` reference cuts):
  - `call242_light_boxes_overlay.jpg`
  - `call242_light_rest_parity.jpg`
  - `call242_light_states.jpg`
  - `call242_light_warmth.jpg`
- Raws (`raw/`):
  - `{rest,knock_sal,max_donnie,lamp_out}.{rig_on,rig_off}.{film,rough}.png` (16 frames)
  - `warmth.W{0..4}.rough.png` (5 live-rendered lamp-colour frames)
  - `warmth.G{0..4}.film.png` (5 post-ACES `grade.gain` frames)
