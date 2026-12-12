# B7078 (1) Proposal A Words, Mended Decision Rule, Forecast & Bound — `10981a31f`

Headset: UNKNOWN.

- Target: `scratch/engine-b7078-compile-probe` (`10981a31f` over `40f717131`; `src/capture/api.ts` `+1 / -0`: `if (gameScene) renderer.compile(gameScene.scene, gameScene.camera);` before first `draw()`). Scratch only; NOT offered, NOT laid.
- Probe words: On `?tier=film&seed=7&sw=0` (`1280x720`, `Cache-Control: no-store`), `page.addInitScript` captures the game's `WebGL2RenderingContext` (`attrs?.preserveDrawingBuffer === true`, `src/capture/api.ts:169`), counts `links`, `compiles`, `texUploads`, and `draws`, and synchronously triggers `ext.loseContext()` on the first `gl.clear()` after `counts.links > 0` (immediately after `renderer.compile()` finishes linking the scene's shader programs and before `sampler.render()` uploads scene textures or executes any draw calls). Records `loseContextJsS`, counts at loss, and `reloadCommitAfterLossS`.
- Mended decision rule (stated before the run):
  - `loseContextJsS >= 3.5 s` (with `~100–110` links and `~7` uploads): names linked shader programs as the main driver of the `5.461 s` seated teardown.
  - `1.0 s <= loseContextJsS < 3.5 s`: partial/mixed driver — linked shader programs account for a substantial share of the `5.461 s` seated teardown, while the remainder (`5.461 s` minus the reading) comes from other held resources (textures, geometries, and/or `Sampler` FBOs, NOT READ apart).
  - `loseContextJsS < 1.0 s`: rules linked shader programs out as the main driver and names nothing else (textures, geometries, and `Sampler` FBOs stay NOT READ apart).
- Forecast & bounds:
  - `npm run build` on `10981a31f`: forecast `33 s`, outer bound `42 s`.
  - ONE probe start on `10981a31f`: forecast `25 s`, outer bound `32 s` (per B7078 (1)).
