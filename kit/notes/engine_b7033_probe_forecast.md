# B7033 (2) Probe Words, Forecast & Outer Bound — `40f717131`

Headset: UNKNOWN.

- Target: `scratch/engine-film-onepass-gated` (`40f717131`, existing `dist/` stamped `40f717131fed`), ZERO `src/` changes.
- Probe words: Playwright `page.addInitScript` captures the page's `WebGL2RenderingContext` (`HTMLCanvasElement.prototype.getContext`) on `?tier=film&seed=7&sw=0` (`1280x720`, `Cache-Control: no-store`). After `Sit` offered + `#sit` click + `2 s` seated, the probe calls `gl.finish()` and times it (draining any in-flight GPU queue), then calls `page.reload({ waitUntil: "commit" })` while recording server `GET /` arrival time and `commit` time, then times `context.close()`.
- Why this single probe: `gl.finish()` separates GPU queue drain from everything after it; if `reload` commits fast once the queue is empty, the `5.3–7.8 s` commit wait is queue contention/drain; if `reload` still waits `~5 s` with an empty queue, the wait is context teardown or navigation.
- Forecast:
  - Wall time: `95 s` (outer bound `1.25x`: `119 s`).
  - `gl.finish()` drain: `~50–75 s`.
  - `reload` commit after `gl.finish()`: `< 1.0 s`.
  - `context.close()` after `reload`: `< 2.0 s`.
