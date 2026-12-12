# B7159 (1) Forecast — Program-Count Measuring Trial (Textures Kept)

- Date: 2026-12-12 (MT)
- Parent: `40f717131` (MEASURED: `links: 110`, `compiles: 220`, `texUploads: 143`, `loseContextJsS: 5.559, 4.975 s`, mean `5.267 s`, `sitOfferedS: 16.561 s`).
- Trial branch (local scratch, offered to no one, picture not judged): `scratch/engine-b7159-progcut-trial` over `40f717131`.
- Method: in `src/capture/api.ts`, before `sampler.compileAsync` in `useGame()` (and guarding any re-assigned mesh material after `g.draw()` in `drawGame()`), traverse `g.scene`, collect every unique `THREE.Texture` from all material properties and `ShaderMaterial` uniforms, call `renderer.initTexture(t)` once on each (keeping references alive so nothing is disposed and `texUploads` stays near parent `143`), then assign one shared `THREE.MeshBasicMaterial({ color: 0x808080 })` to every `THREE.Mesh` and clear `customDepthMaterial`/`customDistanceMaterial`.
- Run: two starts of `/tmp/b7124_probe.mjs` (`film` reload probe, `120 s` bound per start, no still).
- Forecast:
  - `texUploads`: `~135–150` (same scene texture set uploaded as parent `143`).
  - `links`: drops from `110` to `~10–25` (`compiles: ~20–50`).
  - `loseContextJsS`: drops from parent mean `5.267 s` to `< 1.5 s` (expected `0.3–1.2 s`), proving SwiftShader teardown tracks the compiled shader programs rather than uploaded texture objects.
  - Falsification: `loseContextJsS >= 3.0 s` with `links <= 30` and `texUploads ~ 143` breaks the shader-program reading.
