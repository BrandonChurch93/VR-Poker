# B7744 Item 5 Result Paper — Seat Stills (Donnie Film + Vince & Sal Rough) (Scratch Only)

- **Timestamp (MT)**: `2026-12-13 11:12 AM MST` (`MEASURED`)
- **Branch**: `agent/world-light-b7675-scratch` off `07307998cb2eca1b0b812caa47e09c7a6c1c002a` (`STATED`)
- **Plan & runner hash**: `a6ecaaedbd` (`PAPER_b7744_plan.md` + `run_b7744.mjs`) (`MEASURED`)
- **Run summary**: ONE start (`timeout 300s node scratch/world_light_b7675/run_b7744.mjs`), **4 seat stills** (`v1_film_base`, `v1_rough_base_w028`, `v1_film_chg_b7744`, `v1_rough_chg_b7744`, covering Donnie film base+chg, Vince rough base+chg, and Sal rough base+chg), **`exit 0` in `213.10 s`** (`86.90 s` under `300 s` bound; reckoned `~212 s`). Gate (i) `5,727 MB` (`>= 5,600 MB`), `memLeast 3,117 MB` (`>= 3,000 MB`), `rootLeast 1,861 MB`, `shmLeast 2,772 MB`. `src/world/lights.ts` restored to `07307998` (`DIFF_LEN=0`), `/tmp/donnie-body.rough.w028.glb` removed (`NO`), `PGREP_AFTER=0` (`MEASURED`).
- **Status**: Reading & scratch runner only; nothing named, offered, or laid; no bar MET (`STATED`).

---

## Forecasts (`STOOD` / `FELL`) & Hand Status (`IN` / `OUT`) (`MEASURED`)

All **8 of 8** forecasts **STOOD** with **`0.0` miss** across every channel.

| Box | Forecast (`a6ecaaedbd`) | Band | Measured | Miss | Verdict | `delta_v1` | `maxAbs` | Status |
|---|---|---|---|---|---|---|---|---|
| `seat_film_R_base` | `[140.8, 94.5, 68.3]` | `+-0.5` | `[140.8, 94.5, 68.3]` | `[0.0, 0.0, 0.0]` | **STOOD** | `[-11.2, -2.9, -9.8]` | `11.2` | **OUT** in R (`MEASURED`) |
| `seat_film_L_base` | `[191.2, 111.7, 79.0]` | `+-0.5` | `[191.2, 111.7, 79.0]` | `[0.0, 0.0, 0.0]` | **STOOD** | `[+6.2, -3.4, -12.9]` | `12.9` | **OUT** in B (`MEASURED`) |
| `seat_film_R_chg` | `[147.9, 98.8, 74.5]` | `+-1.0` | **`[147.9, 98.8, 74.5]`** | `[0.0, 0.0, 0.0]` | **STOOD** | `[-4.1, +1.4, -3.6]` | **`4.1`** | **IN** (`MEASURED`) |
| `seat_film_L_chg` | `[178.0, 106.9, 87.8]` | `+-1.0` | **`[178.0, 106.9, 87.8]`** | `[0.0, 0.0, 0.0]` | **STOOD** | `[-7.0, -8.2, -4.1]` | **`8.2`** | **IN** (`MEASURED`) |
| `vince_R_hand` rough (`[312,518,375,545]`) | `[192.0, 138.8, 108.0]` (`delta 0.0`) | `+-0.5` | `[192.0, 138.8, 108.0]` (`max_px_diff 0.0`) | `[0.0, 0.0, 0.0]` | **STOOD** | — | `0.0` diff | Untouched (`MEASURED`) |
| `vince_L_hand` rough (`[415,420,445,444]`) | `[99.6, 60.0, 42.6]` (`delta 0.0`) | `+-0.5` | `[99.6, 60.0, 42.6]` (`max_px_diff 0.0`) | `[0.0, 0.0, 0.0]` | **STOOD** | — | `0.0` diff | Untouched (`MEASURED`) |
| `sal_R_hand` rough (`[556,368,594,384]`) | `[190.2, 117.5, 96.0]` (`delta 0.0`) | `+-0.5` | `[190.2, 117.5, 96.0]` (`max_px_diff 0.0`) | `[0.0, 0.0, 0.0]` | **STOOD** | — | `0.0` diff | Untouched (`MEASURED`) |
| `sal_L_hand` rough (`[734,392,760,408]`) | `[99.1, 33.6, 42.0]` (`delta 0.0`) | `+-0.5` | `[99.1, 33.6, 42.0]` (`max_px_diff 0.0`) | `[0.0, 0.0, 0.0]` | **STOOD** | — | `0.0` diff | Untouched (`MEASURED`) |

- **Additional readings (`MEASURED`)**:
  - `film_bare_neck [1090,315,1126,328]`: `[175.3, 114.9, 85.5]` base & chg (`0.0` change).
  - Total changed pixels across `1280x720` frame: `film_diff_px = 8,842`, `rough_diff_px = 8,683` (Donnie's hands only).

---

## Sheet (`MEASURED`)

- File: `scratch/world_light_b7675/b7744_kept_sheet.jpg` (`1340x1178`, inspected visually), 2x3 panes:
  - Top left: Donnie film hands base (`R 11.2 OUT | L 12.9 OUT`).
  - Top right: Donnie film hands change (`R 4.1 IN | L 8.2 IN`).
  - Middle left: Vince rough hands base w028 (`R [192,139,108] | L [100,60,43]`).
  - Middle right: Vince rough hands change w028 (`max_px_diff 0.0`).
  - Bottom left: Sal rough hands base w028 (`R [190,118,96] | L [99,34,42]`).
  - Bottom right: Sal rough hands change w028 (`max_px_diff 0.0`).
- One-line key logged outside repo in `/tmp/world_light_sheet_keys.txt` (never pushed).
