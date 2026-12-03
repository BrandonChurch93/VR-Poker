# Call 237 (M144) — Trial L6: Men's Light (Overhead Crown + Back-Set Chest Fill)

Bench-only trial on `agent/world-light`. Nothing enters `config/look.json`, `src/`, or `references/approved/` (M144 pt 2).

## What was built

### Table lock (carried forward unchanged from L5c, M144 pt 2)
- Main shadowed spot (`world.light.lamp`): `38 deg`, softness `0.22`, `shadowFocus 0.95`, scale `0.43x` (`4.107 cd = 0.43 * 9.552`).
- Old `89 deg` wide light: `0.000` (OFF; omitted from production spot count).
- Warm overhead hemisphere bounce: scale `0.35x` -> rendered intensity **`1.176`** (`1.0 * baked 2.4 * strength 1.4 * 0.35`, per `src/world/look.ts:60`; see Point 6(c) note below).

### Men's light rig (M144 pt 4 & pt 5)
Two non-shadow-casting `SpotLight`s per seat (6 total across Sal, Vince, Donnie), driven by **one shared strength multiplier (`menScale`) across all three seats** (`L6a = 0.55x`, `L6b = 0.78x`, `L6c = 1.00x`, `L6d = 1.30x`):
1. **Steep overhead crown spot (`man-top-{sal,vince,donnie}`)**: positioned at `lamp.position + (dy = +0.90, dr = +0.76 toward seat)`, aimed steeply downward at the seat (`ty = 1.03, r = 0.88`), `angle = 16 deg`, `penumbra = 0.35`, `decay = 0`, `castShadow = false`, base strength `6.20` (at `1.00x`). Produces the top-down crown highlight, dome-to-chin falloff, and shade under the brows, nose, and lower lip without spilling onto the tabletop at rest.
2. **Soft back-set chest/chin fill (`man-fill-{sal,vince,donnie}`)**: positioned at `lamp.position + (dy = -0.34, dr = -0.25 back-set behind lamp)`, aimed at the upper chest (`ty = 0.950, r = 0.82`), `angle = 14.0 deg`, `penumbra = 0.45`, `decay = 0`, `castShadow = false`, base strength `1.88` (at `1.00x`). Back-setting `dr = -0.25` keeps the chest illumination smooth from shoulder to waist with no hard edge across the chest while keeping chin `L*` and lower-jacket `L*` within V1's ±4 gate.
3. **Lamp coupling (M144 pt 4e)**: both lights per seat follow `lamp.position` on every swing pose (`knock_sal`, `max_donnie`) and scale by `menScale * lampLevel`, extinguishing cleanly to `0.000` at `lamp_out`.

### Rough-tier cost (M144 pt 4)
Measured directly from `run_trial.mjs` on `rough` (`2720x1530`, SwiftShader WebGL):
- **Draw calls**: `446` at `rest` (`+0` extra vs baseline; verified directly against same-machine `rig_off` frames in Call 242 `pipeline/look/bench/call242_light/REPORT.md`), `450` at `knock_sal`, `434` at `max_donnie`, `446` at `lamp_out`.
- **Shadow maps**: `1` total (`+0` extra; only `world.light.lamp` casts shadows; all 6 men spots have `castShadow = false`).
- **SpotLight count**: `7` in production (`1` shadowed table lamp + `6` non-shadow men spots); `8` in the bench scene graph because the legacy `89 deg` wide spot remains instantiated at intensity `0.000`.
- **Frame time (rough tier, SwiftShader)**: `9.1–9.7 s` steady-state (`13.8 s` cold first frame, `12.8 s` `lamp_out`; `10.03 s` mean across all 13 rough shots, `130.4 s / 13`). *(Mended per M151 pt 6(b)-(c); same-machine `rig_on` vs `rig_off` rough frame times are recorded in Call 242.)*

---

## Gate results at rest (`L6c`, `1.00x`, `seed = 1987`)

All 12 rest gates pass on **both `film` and `rough`**, and `lamp_out` matches V1/M144 (`6.9`) exactly on both tiers.

| Metric | V1 target | Gate | L6c (`film`) | Δ (`film`) | L6c (`rough`) | Δ (`rough`) | Status |
|---|---:|---|---:|---:|---:|---:|---|
| Sal dome `L*` | 82.3 | ±4.0 | 83.5 | +1.2 | 83.5 | +1.2 | PASS |
| Sal forehead `L*` | 72.6 | ±4.0 | 71.0 | -1.6 | 70.3 | -2.3 | PASS |
| Sal nose `L*` | 72.7 | ±4.0 | 74.8 | +2.1 | 74.8 | +2.1 | PASS |
| Sal chin `L*` | 63.9 | ±4.0 | 67.8 | +3.9 | 67.4 | +3.5 | PASS |
| `dome - chin` | 18.4 | [14, 22] | 15.7 | — | 16.1 | — | PASS |
| Jacket upper `L*` | 32.2 | ±4.0 | 28.6 | -3.6 | 28.7 | -3.5 | PASS |
| Jacket mid `L*` | 21.8 | ±4.0 | 19.2 | -2.6 | 19.0 | -2.8 | PASS |
| Jacket lower `L*` | 18.5 | ±4.0 | 22.1 | +3.6 | 22.0 | +3.5 | PASS |
| `felt_mid` `L*` | 53.0 | ±2.0 | 52.9 | -0.1 | 52.6 | -0.4 | PASS |
| `felt_near_R` `L*` | 43.6 | ±2.0 | 43.1 | -0.5 | 42.8 | -0.8 | PASS |
| `rail_R` `L*` | 27.8 | ±2.0 | 28.5 | +0.7 | 28.9 | +1.1 | PASS |
| `prop_stack_bills` `L*` | 82.8 | ±2.0 | 83.6 | +0.8 | 83.6 | +0.8 | PASS |
| `lamp_out` Sal dome `L*` | 6.9 | ref | 6.9 | 0.0 | 6.9 | 0.0 | PASS |

### Visual checks (M144 pt 4a, 4b)
- **Jacket continuity**: smooth vertical falloff across Sal's pinstripe jacket from shoulder to cuff with no hard beam edge across the chest (verified on `call237_light_film.jpg`, `call237_light_rough.jpg`, and raw `rest.L6c.film.png`).
- **Facial shade**: the `1:1` face detail row on both bracket sheets shows the overhead brow shade, eye-socket occlusion, under-nose shadow, and under-lower-lip shade produced on the current E1 head (`b1867823`), ready for final judgment once the M143 head forms are mounted.

---

## Bracket progression at rest (`film` / `rough`)

| Box | V1 | L6a (`0.55x`) | L6b (`0.78x`) | **L6c (`1.00x`)** | L6d (`1.30x`) |
|---|---:|---:|---:|---:|---:|
| dome `L*` | 82.3 | 75.0 / 75.0 | 80.1 / 80.1 | **83.5 / 83.5** | 86.7 / 86.7 |
| forehead `L*` | 72.6 | 61.5 / 60.8 | 67.1 / 66.3 | **71.0 / 70.3** | 75.3 / 74.7 |
| nose `L*` | 72.7 | 65.0 / 64.9 | 70.7 / 70.7 | **74.8 / 74.8** | 79.1 / 78.8 |
| chin `L*` | 63.9 | 57.6 / 57.3 | 63.3 / 63.1 | **67.8 / 67.4** | 72.4 / 72.1 |
| `dome - chin` | 18.4 | 17.4 / 17.7 | 16.8 / 17.0 | **15.7 / 16.1** | 14.3 / 14.6 |
| jacket upper `L*` | 32.2 | 19.3 / 19.4 | 24.3 / 24.5 | **28.6 / 28.7** | 33.8 / 33.9 |
| jacket mid `L*` | 21.8 | 12.5 / 12.0 | 16.0 / 15.8 | **19.2 / 19.0** | 23.1 / 22.7 |
| jacket lower `L*` | 18.5 | 14.4 / 14.5 | 18.5 / 18.5 | **22.1 / 22.0** | 26.5 / 26.5 |

The bracket straddles both (a) head and (b) jacket cleanly on both sides (`L6a`/`L6b` below V1; `L6d` above V1), while the table lock stays completely invariant (`felt_mid = 52.9` film / `52.6` rough across all four trials).

---

## Sal's `a*` vs V1 — diagnosis for Look-lock (M144 pt 4d)

| Box | V1 `a*` | L6a (`0.55x`) | L6b (`0.78x`) | L6c (`1.00x`) | L6d (`1.30x`) |
|---|---:|---:|---:|---:|---:|
| dome `a*` | +15.4 | +13.0 / +13.0 | +9.9 / +9.9 | **+7.8 / +7.7** | +6.4 / +6.4 |
| forehead `a*` | +22.8 | +18.6 / +19.1 | +16.7 / +16.8 | **+14.7 / +14.7** | +12.6 / +12.9 |
| nose `a*` | +30.9 | +24.2 / +23.7 | +20.6 / +20.5 | **+17.8 / +17.7** | +14.5 / +14.9 |
| chin `a*` | +26.8 | +20.0 / +20.5 | +18.3 / +18.9 | **+16.6 / +16.6** | +14.2 / +14.6 |

**Conclusion (goes to Look-lock):** The cure is in **the skin's colour/albedo, not in the light**. Even at `L6a (0.55x)` — where Sal's head is 7–12 `L*` darker than V1 — all four boxes (`+13.0 / +18.6 / +24.2 / +20.0`) are already well below V1 (`+15.4 / +22.8 / +30.9 / +26.8`). Bringing `L*` up to V1 at `L6c (1.00x)` pushes highlights further up the ACES Filmic shoulder, which desaturates `a*` to `+7.8 / +14.7 / +17.8 / +16.6`. Reaching V1's `a*` at V1's `L*` requires richer red-orange skin albedo / warm subsurface tint on the head material rather than shifting the shared lamp colour (which would tint the neutral bills, white shirt, and green felt).

---

## Lamp states (`L6c`, `film` / `rough`, M144 pt 4e & 4f)

| State | Sal dome `L*` | Sal fore `L*` | Sal nose `L*` | Sal chin `L*` | Jacket u/m/l `L*` | `felt_mid` `L*` |
|---|---:|---:|---:|---:|---|---:|
| `rest` (`0 deg`) | 83.5 / 83.5 | 71.0 / 70.3 | 74.8 / 74.8 | 67.8 / 67.4 | 28.6/19.2/22.1 (rough 28.7/19.0/22.0) | 52.9 / 52.6 |
| `knock_sal` (`-8.82 deg`) | 81.6 / 81.6 | 62.1 / 61.1 | 71.0 / 70.6 | 77.3 / 77.3 | 40.4/39.3/36.7 (rough 40.5/39.2/36.5) | 50.0 / 49.9 |
| `max_donnie` (`+34.38 deg`) | 82.0 / 81.7 | 69.1 / 69.1 | 72.7 / 72.6 | 64.8 / 64.8 | 21.4/14.7/17.9 (rough 20.3/14.7/19.9) | 14.9 / 14.9 |
| `lamp_out` (`0.00`) | 6.9 / 6.9 | 5.0 / 5.0 | 4.6 / 4.6 | 3.6 / 3.6 | 0.1/0.1/0.1 (rough 0.1/0.1/0.1) | 1.1 / 1.1 |

In `max_donnie` (`+34.38 deg` swing toward Donnie), the main lamp pool shifts off the center felt (`felt_mid` drops to `14.9`) and light spills onto Vince's stand-in block body and the wall behind him, consistent with the mended Call 230 note (Point 6d).

---

## Point 5 & Point 6 reconciliation

- **Point 5 (Vince & Donnie)**: One shared strength multiplier (`menScale`) is kept across all three seats; **zero measurements** are taken or reported from Vince's or Donnie's stand-in eggs or block bodies.
- **Point 6(a)**: All 20 raw `2720x1530` PNG renders (`13` rough + `7` film) and `run_meta.json` are committed under `pipeline/look/bench/call237_light/`.
- **Point 6(b)**: Every tile on `call237_light_film.jpg`, `call237_light_rough.jpg`, and `call237_light_states.jpg` is a plain uniform-scale cut (`sx == sy`, asserted to `< 0.5%` in `make_sheets.py`): Full `0.188x` (`16:9`), Sal Head+Chest `0.733x` (`4:5` / `1:1`), Sal Face `1.000x` (`4:3`), Tabletop `0.328x` (`2:1`, zero sideways squeeze).
- **Point 6(c)**: `src/world/look.ts:60` computes `bounce.intensity = level * baked * bounce.strength = 1.0 * 2.4 * 1.4 = 3.36` at `1.0x`, so at `0.35x` the rendered bounce intensity is **`1.176`** (not `0.49`, which was `0.35 * 1.4` omitting the `baked = 2.4` factor). Both Call 230's `L5c` and Call 237's `L6` rendered at `1.176`, and all Call 237 labels and `run_meta.json` now report `1.176 (0.35x of 3.36)`.
- **Point 6(d)**: Mended `pipeline/look/bench/call230_light/REPORT.md` line 30 to state that isolation holds at rest, while in `max_donnie` light lies across Vince's body and the wall behind him and the felt before him rises `2.6`.
- **Point 6(e)**: Mended `pipeline/look/bench/call215_light/REPORT.md` and `call215_light.key.txt` so all rows use the script's `9.552` base (`2.4 * 3.98`) consistently instead of `9.5493`.
