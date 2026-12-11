# B6592 Scratch Trial: Lobby Warm, Hidden-Caster Shadow Pass, and Non-Blocking Lobby Fence

Branch: `scratch/engine-lobby-warm` (base `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5`).
Status: Scratch trial only — not offered, not laid, named to no one except `/root`.
Headset: `UNKNOWN` against every timing and GPU claim in this note.

## Plan (3 parts per B6592 (2))

### (a) Hidden-caster shadow pass in `compileRest`
- File: `src/core/sampler.ts` (owner: `src/core/`, engine).
- In `Sampler.compileRest(scene, camera, msaaSamples)`, add a `warmShadowDepths(scene, camera)` pass that collects all shadow-casting lights (`isLight && castShadow && shadow`), temporarily sets `visible = true` and `frustumCulled = false` on any hidden/culled `castShadow` mesh (plus its ancestors if hidden), calls `renderer.shadowMap.render(shadowLights, scene, camera)` once with `shadowMap.autoUpdate = false` and `shadowMap.needsUpdate = true`, and restores every modified flag and render target in `finally`.
- Runs on both `KHR_parallel_shader_compile` and software paths so hidden shadow-depth `MeshDepthMaterial` programs are always linked in the lobby (Headset: `UNKNOWN`).

### (b) Lobby warm of `ui.words.rough.unlit` and shop house card face
- `src/ui/roughbatch.ts` (owner: `src/ui/`, page/lettering builder — ~12 lines): attach a `warmBatch(on: boolean)` helper on `RoughUnlitWordsBatch`'s `mesh.userData` that, when `on` is true and `activeQuads === 0`, writes one degenerate zero-area quad, sets `drawRange(0, 6)`, marks `posAttr`/`uvAttr`/`colorAttr` `needsUpdate = true`, calls `atlas.flush()`, and sets `mesh.visible = true`; when `on` is false, restores `drawRange(0, activeQuads * 6)` and `mesh.visible = activeQuads > 0`.
- `src/core/sampler.ts` (owner: `src/core/`, engine — ~30 lines): add `warmHidden(scene, camera)` that finds any mesh with `userData.warmBatch`, renders it alone into a temporary 1x1 `WebGLRenderTarget` using layer 31 (with all scene lights also on layer 31 so `USE_SHADOWMAP` and lighting uniforms match the real pass identically), then disposes the 1x1 target and restores all layers and visibility in `finally`. This uploads the 1024x1024 atlas (`texStorage2D` + mipmaps), uploads all 4 dynamic buffers (`bufferData`), and triggers `program.getUniforms()` (`ACTIVE_UNIFORMS`) in the lobby.
- `src/capture/api.ts` (owner: `src/capture/`, engine): after the lobby's first frame is drawn (`idleDrawn = true`), await `whenShopFacesIn()` (`src/shop/typeface.ts:34`, already exported — 0 lines edited in `src/shop/`), redraw the lobby frame once if still in `frozenIdle && !seated` so `renderHouseCardCanvas` renders and uploads the 512x337 `CanvasTexture` before the press, and run `compileRest` + `warmHidden`.
- Help's atlas (`helpAtlas`), film captions, and bought shop props stay untouched.

### (c) Non-blocking lobby fence gating `#sit`
- `src/capture/api.ts` (owner: `src/capture/`, engine) and `src/main.ts` (owner: page loop):
  - After the lobby warm work completes (hidden-caster shadow pass + `ui.words.rough.unlit` 1x1 warm + shop house card face upload), lay one WebGL2 fence (`gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)` + `gl.flush()`).
  - Expose `api.lobbyWarmReady(): Promise<{ signalled: boolean; reason: "signalled" | "timeout" | "no-fence" | "context-lost" | "not-live" }>` that polls `gl.getSyncParameter(fence, gl.SYNC_STATUS)` via `setTimeout(..., 16)` (never blocking the page thread) up to `LOBBY_FENCE_BOUND_MS = 15_000` ms, with named fallbacks (`"timeout"`, `"no-fence"`, `"context-lost"`, `"not-live"`) and `gl.deleteSync(fence)` on completion.
  - Gate `buttonReady` in `src/main.ts` (and `sitDown` safety check) on `api.lobbyWarmReady()` alongside `sound.buttonReady()`, `facesButtonReady()`, and `portraitsButtonReady()`.

## Baseline Counts on `0743e0b4` (stated before running) and Forecast on `scratch/engine-lobby-warm`

Counting wrap on WebGL2 calls in turns 1 to 6 after `#sit` press (rough tier, software drawing on this machine; Headset: `UNKNOWN` on every line):

| Metric (turns 1 to 6 after press) | Expected on `0743e0b4` (before run) | Forecast on `scratch/engine-lobby-warm` (bar) |
| --- | --- | --- |
| Programs first linked (`linkProgram` with new source pair) | 0 (`MEASURED` on `0743e0b4` in B6547 (3)) | 0 (bar) |
| Programs linked again (`linkProgram` total in turns 1–6) | 2 (`MeshDepthMaterial`, `MEASURED` in B6547 (4)) | 0 (bar) |
| Pictures first given storage (`texStorage2D`) | 1 (`RoughUnlitWordsBatch` 1024x1024, `MEASURED` in B6547 (4)) | 0 (bar) |
| Buffers first made (`createBuffer` + first `bufferData` on unseen buffer) | 4 (`RoughUnlitWordsBatch`, `MEASURED` in B6547 (4)) | 0 (bar) |
| Lobby fence signalled before `#sit` is offered | N/A (no lobby fence on `0743e0b4`) | true in every start read (bar) |
| Rough still at rest vs `0743e0b4` | baseline | 0 differing px (bar) |
| `npm run typecheck` & `npm test` | green | green (bar) |

Seconds on this machine (printed beside, NOT a bar; Headset: `UNKNOWN`):
- Turn 1 start after `#sit` press: expected to drop from ~6.8–9.4 s on `0743e0b4` to < 0.2 s (because the lobby fence drains the lobby's GPU work before `#sit` is offered).
- Turn 2 `getProgramParameter(ACTIVE_UNIFORMS)` hold: expected to drop from ~5.1 s on `0743e0b4` to 0 ms (no `getProgramParameter` call in turns 1–6).
