# B6854 Forecast — Desktop-Only Beforeunload Draw Hold on Scratch (`scratch/engine-beforeunload-hold`)

- **Clock:** Sat Dec 12 00:24 MST 2026
- **Root disk free (`df -m /`):** `3,841 MB` available (above `1,640 MB` start floor; stop at `1,600 MB`)
- **Headset:** `UNKNOWN`
- **Build plan on `scratch/engine-beforeunload-hold` over `7880a9453`:**
  1. Scratch Commit A (`src/capture/api.ts` only, nothing else): desktop-only `leaving` gate (`+3 / -2`; note: our `8b625a0ca` paper miscounted `+3 / -3`, actual diff is 1 comment line edited + line 529 edited + 1 line inserted after line 542 = `+3 / -2`).
  2. Scratch Commit B (`tests/page.b6822-beforeunload-hold.test.ts` wording update only): desktop-only title/header wording per B6854 4(ii).
  3. Build `dist/` (`npm run build`): forecast `~20 s`, bound `25 s` (`timeout 25`).

## Step 4 Order, Forecasts, and `1.25x` Bounds (One Process at a Time, Stopping at First Red Not Forecast)

- **4(i) Type check (`npx tsc --noEmit`):**
  - Forecast: **GREEN** (`exit 0`), **`~12 s`**.
  - Bound (`1.25x`): **`15 s`** (`timeout 15`).

- **4(ii) `tests/page.b6822-beforeunload-hold.test.ts` (new desktop-only wording):**
  - Forecast: **GREEN (`2 of 2`)**, **`~60 s`** (`drawsBetween = 0`, `resumedMs <= 1200`, `deltaTicks = 0`).
  - Bound (`1.25x`): **`75 s`** (`timeout 75`).

- **4(iii) `tests/page.test.ts` then `tests/engine.headset.test.ts` (each alone):**
  - `tests/page.test.ts`: Forecast **GREEN (`16 of 16`)**, **`~150 s`**; bound (`1.25x`): **`188 s`** (`timeout 188`).
  - `tests/engine.headset.test.ts`: Forecast **GREEN (`8 of 8`)**, **`~420 s`**; bound (`1.25x`): **`525 s`** (`timeout 525`).

- **4(iv) Whole `tests/page.b3635-reload.test.ts`, three times (each alone, one process at a time):**
  - Per-run forecast: **`4 passed | 1 failed`** (`B4837` GREEN `~0.15 s`; `film` reload RED by name on software drawing `~60–65 s`; `B4478 (2)` GREEN `~100 s`; `B4561 (2)` GREEN `~225 s`; `rough` reload GREEN `~4.50–5.00 s`, or straddling `5.00 s` at the bar), **`~500 s`** total per run.
  - Per-run bound (`1.25x`): **`625 s`** (`timeout 625`).
  - Note: `film` reload is RED by name on software drawing (forecast RED); any other red stops the sequence.

- **4(v) By file (no run):**
  - One line on whether any check of record reads a draw between `beforeunload` and `pagehide` inside a session.
