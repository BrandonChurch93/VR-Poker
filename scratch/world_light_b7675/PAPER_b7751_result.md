# B7751 Result Paper — Stopped on Still 2 (1 of 3 Stills Captured, No Retry)

- **Timestamp (MT)**: `2026-12-13 11:27 AM MST` (`MEASURED`)
- **Plan paper & runner hash**: `432acaf6c6` (`PAPER_b7751_plan.md`, `run_b7751.mjs`) (`MEASURED`)
- **Run duration**: `96.06 s` total (`84.73 s` for Still 1, stopped on Still 2 at `96.06 s`; `exit 1`, **no retry**) (`MEASURED`)
- **Stop cause (our miss)**: `run_b7751.mjs:147` called `window.vrPoker.camera(c)` instead of `window.vrPoker.setCamera(c.place, c.aim, c.fov)` (and passed `autoplay=1` / `captions=0` in URL instead of `setAutoplay(true)` / `setCaptions(false)` as in `run_b7730.mjs:127, 136–137`) (`MEASURED`).
- **Cleanup verified (`MEASURED`)**: `src/world/lights.ts` restored to `07307998` (`DIFF_LEN=0`), `/tmp/donnie-body.rough.w028.glb` removed (`TMP_GLB_EXISTS=NO`), `PGREP_CHROMIUM=0`, `git status --short references/approved` empty, `MANIFEST 15 OK`, `/` free `1,869 MB`, `/dev/shm` free `2,762 MB`, `MemAvailable` `5,780 MB` (run low `3,099 MB >= 3,000 MB`).

---

## Readings Against Forecasts (`MEASURED`)

| Still | Reading | Forecast (`432acaf6c6`) | Measured (`B7751`) | `delta_v1` (`maxAbs`) | Forecast Verdict |
|---|---|---|---|---|---|
| 1. `v1_film_chg_b7751` (Donnie film seat, `[1.26, 1.19, 1.95]`) | `seat_film_R_chg` | `[152.4, 101.8, 77.7]` (`+-3.0`, IN) | **`[148.4, 99.2, 75.0]`** | `[-3.6, +1.8, -3.1]` (**`3.6` IN**, down from `4.1` in B7744) | **FELL** (R missed by `-4.0`; still IN) |
| 1. `v1_film_chg_b7751` (Donnie film seat, `[1.26, 1.19, 1.95]`) | `seat_film_L_chg` | `[184.5, 110.7, 92.3]` (`+-3.0`, IN) | **`[179.9, 108.6, 90.2]`** | `[-5.1, -6.5, -1.7]` (**`6.5` IN**, down from `8.2` in B7744) | **FELL** (R missed by `-4.6`; still IN) |
| 2. `over_film_chg_b7751` (Donnie film over table) | `over_film_R_chg`, `over_film_L_chg` | `[165.1, 95.5, 76.8]`, `[184.5, 105.0, 87.6]` | **NOT DRAWN** (stopped at `96.06 s` on `window.vrPoker.camera` miss) | — | **NOT RUN** |
| 3. `v1_rough_chg_b7751` (Donnie rough seat, `w028`) | `seat_rough_R_chg`, `seat_rough_L_chg` | `[150.3, 102.0, 76.9]`, `[189.2, 119.6, 95.9]` | **NOT DRAWN** (stopped on Still 2) | — | **NOT RUN** |

- **Contact sheet pushed**: `scratch/world_light_b7675/b7751_kept_sheet.jpg` (Still 1: kept `v1_film_base.png` on left beside `v1_film_chg_b7751.png` on right).
- **Status**: Stopped cleanly with no retry; nothing named, offered, or laid; no bar MET (`STATED`).
