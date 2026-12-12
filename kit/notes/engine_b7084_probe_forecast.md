# B7084 (1) Mirror of A — Rule, Forecast & Bound — `5909d5333`

Headset: UNKNOWN.

- Target: `scratch/engine-b7084-tex-probe` (`5909d5333` over `40f717131`; `src/capture/api.ts` `+6 / -0`: `renderer.initTexture` on each unique `THREE.Texture` in `gameScene.scene` before first `draw()`, no `renderer.compile()`). Scratch only; NOT offered, NOT laid.
- Probe words: On `?tier=film&seed=7&sw=0` (`1280x720`, `Cache-Control: no-store`), `page.addInitScript` captures `src/capture/api.ts:169` (`attrs?.preserveDrawingBuffer === true`), counts `texUploads`, `links`, `compiles`, and `draws`, and synchronously triggers `ext.loseContext()` on the first `gl.clear()` after `counts.texUploads > 20` (right after `initTexture` uploads finish and before `draw()` compiles shaders or draws).
- Decision rule (as written first):
  - `loseContextJsS >= 1.5 s`: names the game's scene textures as the other major teardown driver alongside the `110` shader programs.
  - `0.5 s <= loseContextJsS < 1.5 s`: textures contribute a moderate share, leaving the remaining `29` shader links + geometries/`Sampler` FBOs (NOT READ apart) for the rest.
  - `loseContextJsS < 0.5 s`: rules textures out as a major teardown driver and leaves the remaining `29` shader links + geometries/`Sampler` FBOs (NOT READ apart).
- Forecast & bounds (per B7084 (1)):
  - `npm run build` on `5909d5333`: forecast `28 s`, outer bound `36 s`.
  - ONE probe start on `5909d5333`: forecast `18 s`, outer bound `24 s`.
