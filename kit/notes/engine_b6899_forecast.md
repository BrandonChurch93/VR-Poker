# B6899 Forecast — `0743e0b4e` Reads (Items 3 & 6) and Scratch Trial (Item 4: `?mode=probe` Unstub)

- **Clock:** Sat Dec 12 02:30 MST 2026
- **Root disk free (`df -m /`):** `3,841 MB` available (above `1,640 MB` start floor; stop at `1,600 MB`)
- **Headset:** `UNKNOWN`
- **Standing 5 s reload limit:** `NOT MET` on software drawing and `UNKNOWN` on a headset.

## Order, Forecasts, and Bounds (One Process at a Time; 1.5x Retry Once If Bound Ends With No Reading)

1. **(1) GPU memory on `0743e0b4e`:**
   - Command: `timeout 75 node pipeline/look/bench/whole_game_join1/glmem.mjs --all --out /tmp/b6899_glmem.json`
   - Forecast: **`~50 s`** (bound **`75 s`**; 1.5x retry if needed: `113 s`).
   - Expected reading: total GPU memory vs `256 MB` limit (last recorded on `faa6b1e4` was `269.15 MB`; call nothing `MET`).

2. **(2) `budget`, `hostcheck`, and `draws` on `0743e0b4e` (each bound <= 90 s):**
   - `npm run budget`: forecast **`~60–90 s`** (bound **`90 s`**; 1.5x retry if bound hits with no reading: `135 s`).
   - `npm run hostcheck`: forecast **`~50 s`** (includes its own clean `dist/` build on `0743e0b4e`, bound **`90 s`**; 1.5x retry: `135 s`).
   - `npm run draws`: forecast **`~60 s`** (bound **`90 s`**; 1.5x retry: `135 s`).

3. **(3) Scratch trial `scratch/engine-probe-unstub` over `0743e0b4e` (NOT OFFERED, NOT LAID):**
   - Smallest change that stops `probe` from being flagged as not built: remove `"probe"` from `stubModeNames` in `src/capture/api.ts:55` (1 line, plus comment at line 53; `engineMode` mapping or `o.mode === "probe"` checked by file before editing).
   - Targeted read: `timeout 30 npx vitest run tests/page.test.ts -t "mode=probe"` — forecast **GREEN (`1 of 1`)**, **`~15 s`**, bound **`30 s`**.
   - Plus by-file audit of which rows of record would change with it.
