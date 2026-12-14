# B7825 Item 2(ii) Paper — Strengths of Donnie's `fill` & `top` Spots for `0.938x` Front Cheek (A Reading, Not a Change)

- **Timestamp (MT)**: `2026-12-14 11:57 MST` (`RECKONED` from `PAPER_b7819_item2_i.md` `c8544415b5` linear irradiance sum)
- **Status**: **A reading, not a change; no setting is chosen.** Pushed via GitHub Contents API per B7825 Item 2.
- **Carried target (`STATED` by Donnie's head's builder, `16ed115e0`)**: cheek-box light sum must fall to **`0.938x`** for `0` burnt px across all 4 of his stills (**`0.971x`** for film rest alone). Whether his cheek box equals our front-cheek point `(0.72, 1.18, 0.05)` is **`UNKNOWN`**.

---

## Pre-Read Forecast (cast before solving the B7819 2(i) linear equations)

1. `fill` alone (`top = 1.0`) for `0.938x`: `fill ≈ 0.65–0.75x` (`1.2–1.4`).
2. `top` alone (`fill = 1.0`) for `0.938x`: `top ≈ 0.85–0.92x` (`5.3–5.7`).
3. Together (equal scale `f = t`) for `0.938x`: `0.90–0.93x` (`fill 1.70–1.75`, `top 5.6–5.8`).
4. Effects: `fill` alone leaves both hands `1.000x` untouched while trimming neck/throat; `top` alone dims both hands while barely touching neck/throat.

---

## 1. Exact Strengths & Per-Region Ratios for `0.938x` Front Cheek (`1.955 -> 1.834`, drop `0.1212`)

Baseline strengths (`config/look.json`): `man-fill-donnie = 1.880`, `man-top-donnie = 6.200`.
Linear locus of all `(f, t)` multipliers giving `0.938x` at front cheek: **`0.489 * f + 0.788 * t = 1.1558`**.

| Case | `fill` × (str) | `top` × (str) | Front cheek | Ear | Cheek/Ear fall | Neck | Throat | Eye whites (geom only) | R hand (pre-cap) | L hand (pre-lift) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Baseline | `1.0000` (`1.880`) | `1.0000` (`6.200`) | `1.955` (`1.000x`) | `0.699` (`1.000x`) | `2.80x` | `2.105` (`1.000x`) | `2.437` (`1.000x`) | `0.667` (`1.000x`) | `5.457` (`1.000x`) | `5.533` (`1.000x`) |
| **Fill alone** (`top = 1`) | **`0.7521` (`1.414`)** | `1.0000` (`6.200`) | `1.834` (`0.938x`) | `0.696` (`0.995x`) | `2.64x` | `1.788` (`0.849x`) | `2.074` (`0.851x`) | `0.666` (`0.998x`) | `5.457` (`1.000x`, `fill` **NOT SUMMED**) | `5.533` (`1.000x`, `fill` **NOT SUMMED**) |
| **Top alone** (`fill = 1`) | `1.0000` (`1.880`) | **`0.8462` (`5.246`)** | `1.834` (`0.938x`) | `0.688` (`0.984x`) | `2.67x` | `2.069` (`0.983x`) | `2.381` (`0.977x`) | `0.657` (`0.984x`) | `5.082` (`0.931x`) | `4.962` (`0.897x`) |
| **Together (`f = t`)** | **`0.9051` (`1.702`)** | **`0.9051` (`5.612`)** | `1.834` (`0.938x`) | `0.691` (`0.988x`) | `2.66x` | `1.962` (`0.932x`) | `2.264` (`0.929x`) | `0.660` (`0.990x`) | `5.226` (`0.958x`) | `5.181` (`0.936x`) |
| **Together (50/50 drop)** | **`0.8761` (`1.647`)** | **`0.9231` (`5.723`)** | `1.834` (`0.938x`) | `0.692` (`0.989x`) | `2.65x` | `1.929` (`0.916x`) | `2.228` (`0.914x`) | `0.661` (`0.991x`) | `5.270` (`0.966x`) | `5.248` (`0.948x`) |

---

## 2. Reference Table for `0.971x` Front Cheek (Film Rest Alone, `1.955 -> 1.898`, drop `0.0567`)

| Case | `fill` × (str) | `top` × (str) | Front cheek | Ear | Cheek/Ear fall | Neck | Throat | Eye whites (geom only) | R hand (pre-cap) | L hand (pre-lift) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Fill alone** | **`0.8841` (`1.662`)** | `1.0000` (`6.200`) | `1.898` (`0.971x`) | `0.697` (`0.998x`) | `2.72x` | `1.957` (`0.930x`) | `2.267` (`0.930x`) | `0.666` (`0.999x`) | `5.457` (`1.000x`, `fill` **NOT SUMMED**) | `5.533` (`1.000x`, `fill` **NOT SUMMED**) |
| **Top alone** | `1.0000` (`1.880`) | **`0.9281` (`5.754`)** | `1.898` (`0.971x`) | `0.694` (`0.992x`) | `2.74x` | `2.088` (`0.992x`) | `2.411` (`0.989x`) | `0.662` (`0.993x`) | `5.282` (`0.968x`) | `5.266` (`0.952x`) |
| **Together (`f = t`)** | **`0.9556` (`1.797`)** | **`0.9556` (`5.925`)** | `1.898` (`0.971x`) | `0.695` (`0.994x`) | `2.73x` | `2.038` (`0.968x`) | `2.356` (`0.967x`) | `0.664` (`0.995x`) | `5.349` (`0.980x`) | `5.368` (`0.970x`) |

---

## 3. Where Our Sum Does Not Reach (`NOT SUMMED`)
- **Hands (`fill` reach)**: `man-fill-donnie` (`14°` cone) misses both hands (`17.1°` R, `15.9°` L) -> **`NOT SUMMED`** for `fill` (exact `0` contribution).
- **Nonlinear / custom shader terms (`NOT SUMMED`)**: `capStart/capKnee` on R hand (`lights.ts:1653–1656`), `bsDonnieLScale` on L hand (`lights.ts:1659`), `headSkinGrade` & `dnNeckMask` on neck/throat (`lights.ts:1466–1472`), `DONNIE_EYE_SCLERA_FILL` & `eyesPoint` catchlight on eye whites (`lights.ts:364`), shadow-map occlusion (film `512` shadow on `man-top-donnie`), ACES tone curve, and laugh-pose head rotation.

---

## Forecast Verdicts (`RECKONED`)
1. `fill` alone `0.65–0.75x`: **FELL** by `0.0021x` (`0.7521x`, strength `1.414`).
2. `top` alone `0.85–0.92x`: **FELL** by `0.0038x` (`0.8462x`, strength `5.246`).
3. Together `f = t` `0.90–0.93x`: **STOOD** (`0.9051x`, `fill 1.702`, `top 5.612`).
4. Cross-region reach/effects (`fill` leaves hands untouched while trimming neck/throat ~15%; `top` dims hands while leaving neck/throat within ~2%): **STOOD**.
