# B7164 (1) & (3) Forecast — 110-Program Census on `40f717131` + Rough-Tier Probe

- Date: 2026-12-12 (MT)
- Parent: `40f717131` (MEASURED on `film`: `links: 110`, `compiles: 220`, `texUploads: 143`, `loseContextJsS: 5.559, 4.975 s`, mean `5.267 s`, `sitOfferedS: 16.561 s`).
- Trial branch (local scratch, offered to no one): `scratch/engine-b7164-census` over `40f717131`, adding ONLY a read-only `window.__b7164_readCensus` getter in `src/capture/api.ts` (zero changes to any material, shader, texture, or draw path).
- Start 1 (`film` census, `120 s` bound, no still): runs the same `film` reload probe as `/tmp/b7124_probe.mjs`, additionally recording every `gl.shaderSource` / `gl.linkProgram` pair and reading `renderer.info.programs` + `renderer.properties.get(mat)` + `g.scene` traversal before `gl.finish()` / `loseContext()`.
  - Forecast: `links: 110`, `compiles: 220`, `texUploads: 143`, `loseContextJsS: ~5.0–5.6 s`, `glFinishWallS: ~60–65 s`, `sitOfferedS: ~15–18 s`, plus complete 110-program census with cache keys, material counts, mesh counts, owner groups, and exact GLSL hash duplicates.
- Start 2 (`rough` probe, `120 s` bound, no still, since we hold no `rough` print of this probe on `40f717131`): same probe with `?tier=rough&seed=7&sw=0`.
  - Forecast: `links: ~60–70`, `glFinishWallS: ~2–5 s`, `loseContextJsS: ~2.0–3.5 s`, `sitOfferedS: ~5–10 s`.
