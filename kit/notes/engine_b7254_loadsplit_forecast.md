# B7254 (1) forecast & bound (pre-start)

- Scratch commit: `0c2f9af91` on `scratch/engine-b7212-reload-readout` (over `fe42c5321`, `src/main.ts` only, strictly behind `address.stats` / `?stats=1`; not offered).
- Start: ONE rebuild of `dist/` + ONE headless browser launch on `rough` (`?tier=rough&seed=7&sw=0&stats=1`, first load -> Sit -> 2 s -> reload -> Sit offered; hard bound 180 s; no film start).
- Forecast (cumulative seconds after HTML commit `__vrpCommitMs`, SwiftShader with `?stats=1`):
  - `soundPrep` (manifest + audio decode probe; GLB/baked-pic prefetches in parallel): 0.5 to 2.0 s
  - `sceneBuilt` (`api.ready`, 3D scene built & 67 rough shaders compiled): 3.0 to 8.0 s
  - `firstDraw` (first lobby frame drawn in `onDrawn`): 4.0 to 10.0 s
  - `sitOffered` (`buttonReady`, audio/face/portrait button packs decoded): 12.0 to 22.0 s (higher than ~9.7 s without `?stats=1` because `?stats=1` sets `continuousIdle: true`, contending with SwiftShader decoding)
