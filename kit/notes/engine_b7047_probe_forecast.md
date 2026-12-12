# B7047 (2) Probe Words, Decision Rule, Forecast & Outer Bound — `40f717131`

Headset: UNKNOWN.

- Target: `scratch/engine-film-onepass-gated` (`40f717131`, existing `dist/` stamped `40f717131fed`), ZERO `src/` changes.
- Probe words: On `?tier=film&seed=7&sw=0` (`1280x720`, `Cache-Control: no-store`), wait for `Sit` offered, click `#sit`, wait `vrPoker.seated()` + `2 s`, drain the in-flight lobby queue with `gl.finish()`, then from outside the page call `gl.getExtension("WEBGL_lose_context").loseContext()` (timing `loseContextJsS` and `loseContextWallS`), then immediately call `page.reload({ waitUntil: "commit" })` (timing `serverReqDelayS`, `reloadCommitAfterLossS`, and `contextCloseS`).
- Decision rule (stated before the run):
  - Reading that says a handler at leaving CAN bring the reload inside the 5 s limit (once queue is drained): `loseContextWallS + reloadCommitAfterLossS < 5.0 s` (and `loseContextWallS <= 0.25 s` so `B4478` stays green).
  - Reading that says a handler at leaving CANNOT bring the reload inside the 5 s limit: `loseContextWallS + reloadCommitAfterLossS >= 5.0 s` — either `loseContextWallS` absorbs the `~5 s` itself (moving the wait into unload and breaking `B4478`), or `loseContextWallS` is fast and `reloadCommitAfterLossS` still takes `~5 s` (non-WebGL2 teardown or deferred SwiftShader release).
- Forecast:
  - Wall time: `96 s` (outer bound `1.25x`: `120 s`).
  - `glFinishWallS`: `~50–75 s`.
  - `loseContextWallS`: `< 1.0 s`.
  - `reloadCommitAfterLossS`: `< 1.5 s`.
