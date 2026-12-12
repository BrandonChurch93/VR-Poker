# B7076 (2)–(3) By-File Analysis: Texture Uploads vs Shader Links & Separation Proposal

Headset: UNKNOWN.

## When uploads and links occur during page start (BY FILE)

1. Context creation (`src/capture/api.ts:169–171`) and scene load (`src/capture/api.ts:320`): `src/` contains zero `renderer.initTexture(...)` calls and zero pre-draw `renderer.compile(...)` calls. Before the first draw, only `7` initial/FBO texture uploads and `0` shader links have happened (MEASURED in B7067: `7` uploads, `0` links, `loseContextJsS = 0.003 s`).
2. First lobby draw (`src/capture/api.ts:620` -> `src/core/sampler.ts:355`, `renderer.render(scene, camera)` pass 0): Three.js compiles/links each visible mesh's shader program (`linkProgram`) and uploads that mesh's textures (`texImage2D`/`texSubImage2D`) **interleaved mesh-by-mesh** inside the same synchronous `renderer.render(scene, camera)` call.
3. Post-lobby compile (`src/capture/api.ts:664` -> `src/core/sampler.ts:283`, `sampler.compileRest` -> `renderer.compile(scene, camera)`): runs **after** the 16-pass lobby draw has already completed, linking only the remaining hidden-scene shader programs (`~10` of `110`) after almost all `164` uploads and `~100` links have already happened.

## Can our probe place `loseContext()` between uploads and links with zero `src/` changes?

- **NO (BY FILE).** Because uploads and links are interleaved mesh-by-mesh inside pass 0 of `renderer.render(scene, camera)` (`src/core/sampler.ts:355`), there is no moment during page start where most of the `164` uploads are done while the `110` links are not yet done, nor vice versa.
- Per B7076 (3), **no probe was started**.

## Proposals to separate textures from shader programs

- **Proposal A (scratch-only 1-line `src/` probe on a scratch branch over `40f717131`, not offered):** call `renderer.compile(gameScene.scene, gameScene.camera)` once before the first `draw()` so all `110` real game shader programs are linked while texture uploads stay at `~7` (`0` scene textures uploaded, `0` draws), then call `ext.loseContext()` immediately.
  - Decision rule: `loseContextJsS >= 3.5 s` with `~110` links and `~7` uploads names **shader programs** as the main teardown cost; `loseContextJsS < 1.0 s` names **textures/geometries** as the main teardown cost.
  - Forecast & bound if granted: wall `25 s` / bound `32 s` (inside `120 s`).
- **Proposal B (zero `src/` changes, standalone Playwright page in the same SwiftShader Chromium):** measure `ext.loseContext()` on two isolated WebGL2 contexts — (i) `164` textures uploaded with `0` shader programs, and (ii) `110` linked shader programs with `0` textures.
  - Forecast & bound if granted: wall `15 s` / bound `20 s` (inside `120 s`).
