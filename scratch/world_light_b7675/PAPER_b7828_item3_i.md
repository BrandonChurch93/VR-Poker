# B7828 Item 3(i) Paper — `menHandLight` Post-Grade Mask Collapse Across All Three Men's Rough Bodies

- **Timestamp (MT)**: `2026-12-14 12:05 MST` (`MEASURED` from `src/world/lights.ts:193–234, 868–881, 1757–1764` and `public/assets/men/{vince,sal,donnie}-body.rough.glb`)
- **Status**: **On paper only; no start.** Pushed via GitHub Contents API per B7828 Item 3.

---

## Pre-Read Forecast (cast before inspecting `MEN_BODY_SKIN_GRADE` and `vince`/`sal` rough GLBs)

1. **Sal**: `sal_clay_skin` has no entry in `MEN_HAND_SPECS` (`lights.ts:868–881`) -> loses `0.0` (`N/A`).
2. **Vince**: if `vince` grade is `< 1.0`, Vince loses a smaller share than Donnie's `73.8%` because Vince's blue ramp (`0.10..0.16`) is lower than Donnie's (`0.16..0.22`).

---

## Three-Man Rough Body Summary (`MEASURED` on `COLOR_0` skin vertices `bsSkinMask > 0.5`)

| Man & Material | Region | Skin Verts | Rough `bsGrade` | Raw `COLOR_0` Mean | Post-`bsGrade` Mean | `menHandLight` Mask (RAW) | `menHandLight` Mask (LIVE Post-Grade) | Relative Mask Loss | Share `< 0.5` (Live) |
|---|---|---:|---|---|---|---:|---:|---:|---:|
| **Vince** (`vince_painted`) | **Hands** (`y < 0.94`) | `1,564` | `[0.7384, 0.7584, 0.9450]` | `[0.6614, 0.3489, 0.2499]` | `[0.4884, 0.2646, 0.2362]` (`r-b=0.2522`) | **`1.0000`** | **`0.0417`** | **`-95.8%`** | **`100.0%`** |
| **Vince** (`vince_painted`) | **Neck** (`y >= 0.94`) | `220` | `[0.7384, 0.7584, 0.9450]` | `[0.6603, 0.3484, 0.2489]` | `[0.4876, 0.2642, 0.2352]` (`r-b=0.2524`) | **`1.0000`** | **`0.0428`** | **`-95.7%`** | **`100.0%`** |
| **Donnie** (`donnie_painted`) | **Hands** (`y < 0.94`) | `1,303` | `[0.7540, 0.7344, 0.7752]` | `[0.6505, 0.3300, 0.2277]` | `[0.4905, 0.2424, 0.1766]` (`b=0.1766`) | **`0.9551`** | **`0.2598`** | **`-72.8%`** | **`73.8%`** |
| **Donnie** (`donnie_painted`) | **Neck** (`y >= 0.94`) | `35` | `[0.5720, 0.6192, 0.6232]` | `[0.6800, 0.3950, 0.2750]` | `[0.3890, 0.2446, 0.1714]` (`r-b=0.2176`, `b=0.1714`) | **`1.0000`** | **`0.0299`** | **`-97.0%`** | **`100.0%`** |
| **Sal** (`sal_clay_skin`) | **Hands** (`y < 0.94`) / **Neck** (`y >= 0.94`) | `850` / `0` | `[1.5800, 2.1696, 2.3750]` | `[0.3648, 0.0958, 0.0757]` (hands) | — | **N/A** (not in `MEN_HAND_SPECS`) | **N/A** | **`0.0`** | **N/A** |

### Which men lose `menHandLight` to `bsGrade`
- **2 of 3 men lose it**: **Vince** loses **`95.8%`** on rough hands (`1.0000 -> 0.0417`) and **`95.7%`** on rough neck (`1.0000 -> 0.0428`) because `[0.7384, 0.7584, 0.9450]` crushes `r - b` from `0.4115` down to `0.2522` against `smoothstep(0.24, 0.34, r - b)`. **Donnie** loses **`72.8%`** on rough hands (`0.9551 -> 0.2598`) and **`97.0%`** on rough neck (`1.0000 -> 0.0299`). **Sal** is not in `MEN_HAND_SPECS` and loses **`0.0` (`N/A`)**.

---

## Forecast Verdicts (`MEASURED`)
1. Sal has no `MEN_HAND_SPECS` entry (`0.0` loss / N/A): **STOOD**.
2. Vince loses less than Donnie's `73.8%`: **FELL** — Vince loses **more** (`95.8%` on hands, `100.0% < 0.5`; `95.7%` on neck).
