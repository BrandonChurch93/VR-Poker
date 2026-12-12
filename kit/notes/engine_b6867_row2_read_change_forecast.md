# B6867 Forecast & Row 2 Read-Change Analysis (`tests/page.b6822-beforeunload-hold.test.ts:205`)

- **Clock:** Sat Dec 12 00:35 MST 2026
- **Root disk free (`df -m /`):** `3,849 MB` available (above `1,640 MB` start floor; stop at `1,600 MB`)
- **Headset:** `UNKNOWN`
- **No `src/` line changes** (`30969660d` unchanged). **No expect or limit moves** (`deltaTicks` stays `expect(result.deltaTicks).toBe(0)`; `5 s` reload limit untouched).

## 4(a) What Row 2 Read Before vs After, and Why a Catch-Up at Resume Still Shows

- **Before (`tests/page.b6822-beforeunload-hold.test.ts:205` at `63dec3656`):**
  - Inside the 20 ms `setTimeout` poll loop (lines 202–209), line 205 read `tickAtResume = w.vrPoker.info().game?.tick ?? 0;` **0 to 20 ms after** the first resumed draw entered.
  - Because `src/capture/api.ts:558` calls `night.engine.follow(ms - before)` **before** the `liveFence` check at line 585, a second 16.7 ms `rAF` frame arriving between the first resumed draw and the 20 ms poll wakeup legitimately advances `vrPoker.info().game.tick` by 1 normal tick (`18 -> 19`), even though the first resumed draw itself ran with `before = null` and 0 catch-up ticks.
- **After (`tests/page.b6822-beforeunload-hold.test.ts:205`):**
  - Line 205 reads `tickAtResume = w.__b6822r2.lastDrawTick ?? 0;`, which is already captured at **lines 158–159** inside the `WebGL2RenderingContext.prototype.draw*` wrapper at the exact entry of the first resumed draw.
  - Per B6867 4(c), the live polled value `polledTick = w.vrPoker.info().game?.tick ?? 0` (and `polledDelta = polledTick - tickBefore`) is kept as a print-only value beside `tickAtResume` / `deltaTicks` (2 extra lines, no `expect`), so each run measures both side by side.
- **Does a catch-up jump at resume STILL show in `w.__b6822r2.lastDrawTick`? YES.**
  - In `src/capture/api.ts`, `night.engine.follow(ms - before)` runs at **line 558** *before* `draw(...)` is called at **line 602**.
  - Therefore, if `before = null` were absent or broken on resume, `night.engine.follow(...)` would advance `night.engine.world.tick` (by up to `clock.maxCatchUpTicks`, e.g. 5 ticks on `0743e0b4e`) *before* `draw(...)` enters `WebGL2RenderingContext.prototype.draw*` at lines 154–160, so `state.lastDrawTick` would immediately capture the full catch-up jump and fail `expect(result.deltaTicks).toBe(0)`.

## Forecasts and `1.25x` Bounds (One Process at a Time, Stopping at First Red Not Forecast)

- **Build `dist/` (`npm run build`):** forecast `~28 s`, bound (`1.25x`): **`35 s`** (`timeout 35`).
- **4(d) Own row file `tests/page.b6822-beforeunload-hold.test.ts` × 3 (each alone):**
  - Forecast per run: **GREEN (`2 of 2`)**, **`~60 s`**, bound (`1.25x`): **`75 s`** (`timeout 75`).
  - Expected Row 1: `drawsBetweenBeforeunloadAndPagehide = 0`.
  - Expected Row 2: `resumedMs <= 1200` (`~1,010–1,060 ms`), `deltaTicks = 0` (`polledDelta = 0` or `1` depending on 20 ms poll phase).
- **4(e) `tests/page.test.ts` then `tests/engine.headset.test.ts` (each alone):**
  - `tests/page.test.ts`: forecast **GREEN (`16 of 16`)**, **`~150 s`**, bound (`1.25x`): **`188 s`** (`timeout 188`).
  - `tests/engine.headset.test.ts`: forecast **GREEN (`8 of 8`)**, **`~420 s`**, bound (`1.25x`): **`525 s`** (`timeout 525`).
- **4(e) Whole `tests/page.b3635-reload.test.ts` × 3 (each alone):**
  - Forecast per run: **`4 passed | 1 failed`** (`B4837`, `B4478`, `B4561`, `rough` reload GREEN `~4.50–5.00 s`; `film` reload RED by name on software drawing `~60–65 s`), **`~500 s`**, bound (`1.25x`): **`625 s`** (`timeout 625`).
  - Note: `film` reload is forecast RED by name on software drawing; any other red stops the sequence.
