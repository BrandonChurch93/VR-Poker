# B6848 (a) Forecast — 5 Standalone `rough` Reload Runs on Trial `7880a9453`

- **Clock:** Sat Dec 12 00:02 MST 2026
- **Branch / Tree under test:** `scratch/engine-beforeunload-hold` (`7880a9453`), built `dist/` matching `7880a9453`
- **Root disk free (`df -m /`):** `3,841 MB` available (above `1,640 MB` start floor)
- **Headset:** `UNKNOWN`

## One-Line Reason Why the Six-Reload Trace (`5.024–5.608 s`) Stood Over 5 s While the Whole-File `rough` Row Read `4.87 s`

Same clock (`Date.now()` around `page.reload({ waitUntil: "commit" })` after `SEATED_FOR_MS` and `info().renderer`), different process warmth and instrumentation: the whole-file `rough` row reuses an already-warm Chromium process (5th test after `film`, `B4478`, `B4561`), whereas each of the six trace reads launched a fresh cold Chromium process and injected `addInitScript` hooks on `requestAnimationFrame`, four `WebGL2RenderingContext.prototype.draw*` methods, and `sessionStorage` writes on `beforeunload`/`pagehide`.

## Forecast for 5 Standalone Runs of `rough` Reload Row on `7880a9453`

- **Command (run 5 times, one process at a time):**
  `timeout 38 npx vitest run tests/page.b3635-reload.test.ts -t "rough: the reload"`
- **Per-run wall-time forecast:** `~30 s` each (`~150 s` total across 5 runs).
- **Per-run outer bound (`1.25x`):** **`38 s`** (`timeout 38`), enforced from outside.
- **Per-run committed-time forecast:** **`4.85 to 5.55 s`** (cold fresh Chromium process on SwiftShader, matching prior cold standalone Vitest reads on `0743e0b4` of `5.13–5.51 s` and cold plain-node reads of `4.92–5.52 s`, since `Beforeunload Draw Hold` stops the second post-`beforeunload` frame rather than speeding up the single in-flight/queued software frame).
- **Expected count under 5.00 s:** **`0 to 2 of 5`** (straddling the `5.00 s` bar on cold SwiftShader; `5 s` limit stays unchanged).
