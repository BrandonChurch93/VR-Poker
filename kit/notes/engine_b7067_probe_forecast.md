# B7067 (2) Retry Probe Words, Decision Rule, Forecast & Outer Bound — `40f717131`

Headset: UNKNOWN.

- Target: `scratch/engine-film-onepass-gated` (`40f717131`, existing `dist/` stamped `40f717131fed`), ZERO `src/` changes.
- Probe words: Same early-`loseContext()` probe on `?tier=film&seed=7&sw=0` (`1280x720`, `Cache-Control: no-store`), matching `type === "webgl2" && attrs?.preserveDrawingBuffer === true` in `HTMLCanvasElement.prototype.getContext` so it captures only `src/capture/api.ts:169` (skipping the throwaway probe contexts at `src/main.ts:289` and `src/ui/page/page.ts:45`). Polling every `10 ms` from outside via `page.waitForFunction`, immediately calls `ext.loseContext()`, records counts of `texUploads`, `links`, `compiles`, `draws` on that context up to the loss, times `loseContextJsS`, `loseContextWallS`, and `reloadCommitAfterLossS`.
- Decision rule (stated before the run):
  - Scales with loaded GPU resources (keeps Line 4 as a teardown lever): with `< 25%` of the lobby's `164` uploads and `110` links done, `loseContextJsS < 1.5 s` (well below `5.461 s`).
  - Fixed SwiftShader teardown floor (strikes Line 4 as a way under `5 s`): with `< 25%` of uploads/links done, `loseContextJsS >= 4.0 s`.
- Forecast:
  - Wall time: `20 s` (outer bound `1.25x`: `25 s`, inside `120 s`).
  - Counts at loss: `< 40` texture uploads, `< 25` shader links.
  - `loseContextJsS`: `< 1.5 s`.
  - `reloadCommitAfterLossS`: `< 0.5 s`.
