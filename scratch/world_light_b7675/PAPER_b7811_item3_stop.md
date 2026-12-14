# B7811 Item 3 Stop Report — Film Start Stopped at Startup Check (0 Stills, No Retry)

- **Timestamp (MT)**: `2026-12-14 11:01 MST` (`MEASURED`)
- **Forecast commit pushed before start**: `f495fbac70` (`scratch/world_light_b7675/PAPER_b7811_film_forecast.md`, `run_b7811_film.mjs`).
- **Pre-start gates (`MEASURED`)**: `MemAvailable = 6,027 MB`, film sum `6,027 - 2,610 = 3,417 MB > 3,000 MB` (PASS); home repo `MANIFEST 15 OK` (PASS); `0` Chromium.
- **Result (`MEASURED`)**: Stopped on Still 1 (`v1_film_scratch`) at `page.waitForFunction` (`src/main.ts:61`) with **`config/showcase.json failed its startup check (14): references/approved/... is missing`**. **`0` stills drawn; `0` retries; `0` Chromium left.**

---

## Root Cause (`MEASURED`)

- When applying the Option C sparse trim (`d2fbe3ebee`), `git sparse-checkout set --no-cone` listed the previously tracked cone paths plus `/scratch/world_light_b7675/` and `!/audio/*/`, but did **not** list `/references/approved/` (which had been present in `/dev/shm/work_bfa3d3fa/references/approved`, `75 MB`).
- Git sparse-checkout therefore removed `/dev/shm/work_bfa3d3fa/references/approved/` alongside the `637 MB` `audio/` subdirectories (accounting for the `711 MB` drop from `1,641 MB` to `930 MB`).
- Home repo `/home/user/workspace/VR-Poker/references/approved` remains 100% untouched (`git status --short references/approved` prints nothing, `MANIFEST 15 OK`).
- **Reckoned film sum with `references/approved/` (`75 MB`) back in `/dev/shm/work_bfa3d3fa`**: `MemAvailable` `6,037 - 75 = 5,962 MB`; film sum `5,962 - 2,610 = 3,352 MB` (`+352 MB` above `3,000 MB`). Not restored and not retried until the lead rules.

## Forecasts (`f495fbac70`)
- All 15 film forecasts remain **UNMEASURED** (`0` stills drawn; no retry taken).
