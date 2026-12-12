# B7022 (1) Probe Words, Forecast & Outer Bound — `7505cbdbd`

Headset: UNKNOWN.

- Target: `scratch/engine-film-onepass-step` (`7505cbdbd`, existing `dist/` stamped `7505cbdbd054`), ZERO `src/` changes.
- Probe words: Playwright `page.addInitScript` wrapping `WebGL2RenderingContext.prototype` (`drawElements`, `drawArrays`, `drawElementsInstanced`, `drawArraysInstanced`, `texImage2D`, `texSubImage2D`, `linkProgram`, `compileShader`, `fenceSync`, `getSyncParameter`, `flush`, `finish`, `readPixels`) on `?tier=film&seed=7&sw=0` (`1280x720`, `Cache-Control: no-store`), separating lobby (`before #sit`), Pass 1 submit (`#sit` to first `fenceSync`), Pass 1 drain (`fenceSync` to `SIGNALED` or `reload`), and `reload` commit (`beforeunload`, `pagehide`, `commit`).
- Forecast wall time: `95 s`.
- Outer bound (`1.25x`): `119 s`.
