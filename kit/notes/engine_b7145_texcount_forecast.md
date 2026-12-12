# B7145 (2) Scratch Measuring Trial — Texture Object Count Forecast

- **Base:** `40f717131` (just measured `loseContextJsS = 5.559, 4.975 s`, mean `5.267 s`; `links = 110`, `texUploads = 143`).
- **Trial:** `scratch/engine-b7145-texcount-trial` over `40f717131` (scratch measuring trial only, offered to no one, picture not judged): in `src/capture/api.ts`, right before `sampler.compileAsync` and first draw, traverse `g.scene` and replace every `THREE.Texture` on every material slot with ONE single shared `1x1` `THREE.DataTexture` (disposing replaced textures so they never upload), keeping every slot non-null so shader `#define`s and `links` (`~110`) remain unchanged.
- **Forecast (before start):**
  - `links` stays `~110`; `texUploads` drops from `143` to `~15–30` (`~115–128` fewer WebGL texture objects).
  - If SwiftShader teardown scales with texture object count, `loseContextJsS` drops from `~5.27 s` to `~2.8–3.6 s` (`-1.7` to `-2.5 s`); if it stays `~4.8–5.4 s`, texture object count does not add materially over the `110` shader programs.
  - Budget: 2 starts on the trial, bound `120 s` each, no still; stop at first red and mail; disk floor `1,640 MB` start / `1,600 MB` stop.
