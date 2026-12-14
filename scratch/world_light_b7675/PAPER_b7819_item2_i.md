# B7819 Item 2(i) Paper — Donnie `man-fill-donnie` × `man-top-donnie` Irradiance Table (A Reading, Not a Change)

- **Timestamp (MT)**: `2026-12-14 11:41 MST` (`RECKONED` from `MEASURED` coordinates in `src/world/lights.ts`, `src/world/look.ts`, `config/look.json`, `src/scenes/room/layout.ts`)
- **Status**: **A reading, not a change; no setting is chosen.**

---

## Pre-Read Forecast (cast before running the sweep)

1. `fill` alone (`top = 1.0`): `fill = 0` -> cheek `~1.466`, ear `~0.685`, fall `~2.14x`; `fill = 1.5` -> cheek `~2.200`, ear `~0.706`, fall `~3.12x`.
2. `top` alone (`fill = 1.0`): `top = 0.5` -> cheek `~1.561`, ear `~0.662`, fall `~2.36x`.
3. Together (`fill = 0, top = 0.5`): cheek `~1.072`, ear `~0.648`, fall `~1.65x`.
4. Reach: neck and throat reached by both spots; eye whites reached by `top` (custom sclera/catchlight shader `NOT SUMMED`); two hands missed by `top` (`16°`).

---

## 1. Per-Point Reach at Baseline (`fill = 1.0`, `top = 1.0`, `lamp = 1.0`)

| Point (rest coords, normal) | `lamp` (`38°`) | `man-top-donnie` (`16°`) | `man-fill-donnie` (`14°`) | `lamp-bounce` + `fill` hemi | Sum | Notes (`NOT SUMMED` parts) |
|---|---:|---:|---:|---:|---:|---|
| **Front cheek** `(0.72, 1.18, 0.05)`, `(-0.82, 0.20, 0.54)` | `0.000` (`59.2°`) | `0.788` (`6.7°`, `c=1.00`) | `0.489` (`11.7°`, `c=0.39`) | `0.678` | **`1.955`** | Reached by `top` + `fill` |
| **Ear** `(0.80, 1.18, 0.095)`, `(-0.15, 0.08, 0.98)` | `0.000` (`61.9°`) | `0.074` (`5.0°`, `c=1.00`) | `0.014` (`12.8°`, `c=0.14`) | `0.611` | **`0.699`** | Reached by `top` + `fill` |
| **Neck** `(0.77, 1.05, 0.03)`, `(-0.85, 0.05, 0.52)` | `0.000` (`54.0°`) | `0.231` (`4.4°`, `c=1.00`) | `1.280` (`4.8°`, `c=1.00`) | `0.594` | **`2.104`** | Reached by both (`fill` = `61%`); `headSkinGrade` / `dnNeckMask` shader `NOT SUMMED` |
| **Throat** `(0.75, 1.03, 0.015)`, `(-0.96, 0.08, 0.27)` | `0.000` (`52.3°`) | `0.361` (`5.1°`, `c=1.00`) | `1.465` (`3.3°`, `c=1.00`) | `0.611` | **`2.436`** | Reached by both (`fill` = `60%`); `dnNeckMask` shader `NOT SUMMED` |
| **Eye whites** `(0.72, 1.22, 0.032)`, `(-0.96, 0.05, 0.28)` | `0.000` (`61.6°`) | `0.068` (`6.6°`, `c=1.00`) | `0.005` (`13.8°`, `c=0.004`) | `0.594` | **`0.667`** | `fill` practically `0` (edge of `14°` cone); sclera fill & `eyesPoint` catchlight shader (`lights.ts:364`) **`NOT SUMMED`** |
| **R hand** `(0.52, 0.80, -0.14)`, `(-0.20, 0.95, 0.24)` | `1.920` (`33.6°`, `c=0.58`) | `2.437` (`13.4°`, `c=0.51`) | `0.000` (`17.1°`, `c=0.00`) | `1.100` | **`5.457`** | `fill` does NOT reach (`NOT SUMMED` for `fill`); `capStart/capKnee` nonlinear shader (`lights.ts:1646`) **`NOT SUMMED`** |
| **L hand** `(0.56, 0.80, +0.14)`, `(-0.20, 0.95, 0.24)` | `0.722` (`35.5°`, `c=0.25`) | `3.711` (`12.2°`, `c=0.81`) | `0.000` (`15.9°`, `c=0.00`) | `1.100` | **`5.533`** | `fill` does NOT reach (`NOT SUMMED` for `fill`); `bsDonnieLScale` shader (`lights.ts:1659`) **`NOT SUMMED`** |

---

## 2. Sweep Table — `man-fill-donnie` (`0, 0.5, 1, 1.5`) × `man-top-donnie` (`0.5, 0.75, 1`) Alone & Together

### A. `man-fill-donnie` alone (`top = 1.0`)
| `fill` × | `top` × | Front cheek | Ear | Cheek / Ear fall | Neck | Throat | Eye whites (geom only) | R hand (pre-cap; `fill` NOT SUMMED) | L hand (pre-lift; `fill` NOT SUMMED) |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `0.0` | `1.00` | `1.466` | `0.685` | `2.14x` | `0.824` | `0.971` | `0.661` | `5.457` | `5.533` |
| `0.5` | `1.00` | `1.710` | `0.692` | `2.47x` | `1.464` | `1.703` | `0.664` | `5.457` | `5.533` |
| `1.0` | `1.00` | `1.955` | `0.699` | `2.80x` | `2.104` | `2.436` | `0.667` | `5.457` | `5.533` |
| `1.5` | `1.00` | `2.199` | `0.706` | `3.11x` | `2.744` | `3.168` | `0.669` | `5.457` | `5.533` |

### B. `man-top-donnie` alone (`fill = 1.0`)
| `fill` × | `top` × | Front cheek | Ear | Cheek / Ear fall | Neck | Throat | Eye whites (geom only) | R hand (pre-cap) | L hand (pre-lift) |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `1.0` | `0.50` | `1.561` | `0.662` | `2.36x` | `1.989` | `2.256` | `0.633` | `4.239` | `3.678` |
| `1.0` | `0.75` | `1.758` | `0.681` | `2.58x` | `2.046` | `2.346` | `0.650` | `4.848` | `4.605` |
| `1.0` | `1.00` | `1.955` | `0.699` | `2.80x` | `2.104` | `2.436` | `0.667` | `5.457` | `5.533` |

### C. Together (all 12 combinations)
| `fill` × | `top` × | Front cheek | Ear | Cheek / Ear fall | Neck | Throat | Eye whites (geom only) | R hand (pre-cap) | L hand (pre-lift) |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `0.0` | `0.50` | `1.072` | `0.648` | `1.65x` | `0.709` | `0.791` | `0.627` | `4.239` | `3.678` |
| `0.0` | `0.75` | `1.269` | `0.666` | `1.90x` | `0.767` | `0.881` | `0.644` | `4.848` | `4.605` |
| `0.0` | `1.00` | `1.466` | `0.685` | `2.14x` | `0.824` | `0.971` | `0.661` | `5.457` | `5.533` |
| `0.5` | `0.50` | `1.316` | `0.655` | `2.01x` | `1.349` | `1.523` | `0.630` | `4.239` | `3.678` |
| `0.5` | `0.75` | `1.513` | `0.674` | `2.25x` | `1.407` | `1.613` | `0.647` | `4.848` | `4.605` |
| `0.5` | `1.00` | `1.710` | `0.692` | `2.47x` | `1.464` | `1.703` | `0.664` | `5.457` | `5.533` |
| `1.0` | `0.50` | `1.561` | `0.662` | `2.36x` | `1.989` | `2.256` | `0.633` | `4.239` | `3.678` |
| `1.0` | `0.75` | `1.758` | `0.681` | `2.58x` | `2.046` | `2.346` | `0.650` | `4.848` | `4.605` |
| `1.0` | `1.00` | `1.955` | `0.699` | `2.80x` | `2.104` | `2.436` | `0.667` | `5.457` | `5.533` |
| `1.5` | `0.50` | `1.805` | `0.669` | `2.70x` | `2.629` | `2.988` | `0.635` | `4.239` | `3.678` |
| `1.5` | `0.75` | `2.002` | `0.688` | `2.91x` | `2.686` | `3.078` | `0.652` | `4.848` | `4.605` |
| `1.5` | `1.00` | `2.199` | `0.706` | `3.11x` | `2.744` | `3.168` | `0.669` | `5.457` | `5.533` |

---

## Forecast Verdicts (`RECKONED`)
1. `fill` alone cheek/ear/fall (`2.14x` at `0`, `3.12x` at `1.5`): **STOOD** (`2.14x`, `3.11x`).
2. `top` alone (`2.36x` at `0.5`): **STOOD** (`2.36x`).
3. Together (`1.65x` at `0, 0.5`): **STOOD** (`1.65x`).
4. Reach (`top` misses hands): **FELL** — `man-top-donnie` (`16°` cone) DOES reach both hands (`13.4°` R, `12.2°` L), while `man-fill-donnie` (`14°` cone) misses both hands (`17.1°` R, `15.9°` L).
