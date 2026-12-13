# B7759 Result Paper — Stills 2 and 3 Complete (Exit 0, 226.27 s, 3x2 Sheet)

- **Timestamp (MT)**: `2026-12-13 11:40 AM MST` (`MEASURED`)
- **Plan paper & mended runner hash**: `e994b84435` (`PAPER_b7759_plan.md`, `run_b7751.mjs`) (`MEASURED`)
- **Run duration**: `226.27 s` of `300 s` (`over_film_chg_b7751`: `204.40 s`, `v1_rough_chg_b7751`: `18.00 s`; `exit 0`; `memLeast 3,312 MB >= 3,000 MB`; `rootLeast 1,861 MB >= 1,000 MB`) (`MEASURED`)
- **Cleanup verified (`MEASURED`)**: `src/world/lights.ts` restored to `07307998` (`DIFF_LEN=0`), `/tmp/donnie-body.rough.w028.glb` removed, `0` Chromium left, `git status --short references/approved` empty, `MANIFEST 15 OK`.

---

## Readings Against Forecasts (`e994b84435`) (`MEASURED`)

| Still | Box / Reading | Forecast (`e994b84435`) | Measured (`B7759`) | `delta_v1` / Diff | Forecast Verdict |
|---|---|---|---|---|---|
| 1 (HELD from B7751) `v1_film_chg_b7751` | `seat_film_R_chg` / `seat_film_L_chg` | (HELD; reported in `f034626649`) | `R [148.4, 99.2, 75.0]` (`3.6` IN); `L [179.9, 108.6, 90.2]` (`6.5` IN) | `R [-3.6, +1.8, -3.1]`; `L [-5.1, -6.5, -1.7]` | HELD (`f034626649`) |
| 2. `over_film_chg_b7751` (Donnie film over table) | `over_film_R_chg` | mean `[161.2, 93.4, 74.8]` (`+-3.0`) | **`[161.3, 93.4, 75.3]`** (`p99 [185, 112, 93]`) | diff `+0.1, 0.0, +0.5`; softer broader band on near hand back than rough `w028` | **STOOD** |
| 2. `over_film_chg_b7751` (Donnie film over table) | `over_film_L_chg` | mean `[180.5, 103.5, 86.2]` (`+-3.0`), `p99 <= [235, 145, 125]` | **`[180.0, 103.3, 86.1]`** (`p99 [218, 135, 118]`) | diff `-0.5, -0.2, -0.1`; `p99` well within bound | **STOOD** |
| 3. `v1_rough_chg_b7751` (Donnie rough seat, `w028`) | `seat_rough_R_chg` | `[150.3, 102.0, 76.9]` (`4.6` IN, `+-0.2`) | **`[150.3, 102.0, 76.9]`** (`maxAbs 4.6`, IN) | diff `0.0, 0.0, 0.0` (byte-identical PNG `1,632,850` B to B7739) | **STOOD** |
| 3. `v1_rough_chg_b7751` (Donnie rough seat, `w028`) | `seat_rough_L_chg` | `[189.2, 119.6, 95.9]` (`4.5` IN, `+-0.2`) | **`[181.4, 111.4, 87.4]`** (`maxAbs 4.5`, IN) | `delta_v1 [-3.6, -3.7, -4.5]` (byte-identical PNG `1,632,850` B to B7739; sign-flip miss in our plan table) | **FELL** (plan-table sign flip; still `4.5` IN) |

- **3x2 Contact sheet pushed**: `scratch/world_light_b7675/b7751_kept_sheet.jpg` (Row 1 Seat Film, Row 2 Over Film, Row 3 Seat Rough `w028` — BASE `07307998` left beside CHG B7751 right).
- **Status**: Complete; nothing named, offered, or laid; no bar MET (`STATED`).
