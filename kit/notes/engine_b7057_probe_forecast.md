# B7057 (2) Probe Words, Decision Rule, Forecast & Outer Bound — `40f717131`

Headset: UNKNOWN.

- Target: `scratch/engine-film-onepass-gated` (`40f717131`, existing `dist/` stamped `40f717131fed`), ZERO `src/` changes.
- Probe words: On `?tier=film&seed=7&sw=0` (`1280x720`, `Cache-Control: no-store`), `page.addInitScript` wraps `HTMLCanvasElement.prototype.getContext` and `WebGL2RenderingContext.prototype` (`texImage2D`, `texSubImage2D`, `linkProgram`, `compileShader`, `drawElements`, `drawArrays`, `drawElementsInstanced`, `drawArraysInstanced`) to capture the game's real WebGL2 canvas context (`canvas.width >= 300`, not a 1x1 probe) as soon as it is created and not lost. Polling every `10 ms` from outside via `page.waitForFunction`, the probe immediately calls `ext.loseContext()` at that earliest reachable moment, records the exact counts of texture uploads, shader links, shader compiles, and draw calls that had happened so far, times `loseContextJsS` and `loseContextWallS`, and times `page.reload({ waitUntil: "commit" })` after it.
- Decision rule (stated before the run):
  - Scales with loaded GPU resources (keeps Lines 1 and 4 as teardown levers): with `< 25%` of the lobby's `164` uploads and `110` links done, `loseContextJsS < 1.5 s` (well below `5.461 s`).
  - Fixed SwiftShader teardown floor (strikes Lines 1 and 4 as ways under `5 s`): with `< 25%` of uploads/links done, `loseContextJsS >= 4.0 s`.
- Forecast:
  - Wall time: `20 s` (outer bound `1.25x`: `25 s`, inside `120 s`).
  - Counts at loss: `< 40` texture uploads, `< 25` shader links.
  - `loseContextJsS`: `< 1.5 s`.
  - `reloadCommitAfterLossS`: `< 0.5 s`.
