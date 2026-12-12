# B7100 (1) Scratch Trial — Rule & Forecast

- **Parent:** `40f717131` (`scratch/engine-film-onepass-gated`), previously measured `loseContextJsS = 5.461 s` (`110` links, `164` uploads).
- **Trial:** `scratch/engine-b7100-dedup-trial` over `40f717131` (1 commit, typecheck first, scratch only — not offered, not laid):
  1. `src/hands/built.ts`: enable `shareHandSheets` on `film` tier (shares 7 byte-identical PNGs between `left-hand.film.glb` and `right-hand.film.glb`).
  2. `src/world/lights.ts`: remove `:${mat.name}` from `menHandV1` `customProgramCacheKey` and pass per-material scale/mask via uniforms (`uMenHandsScale`, `uMenHandsMask`, `uMenHandsUseMask`).
  3. `src/scenes/table/draw.ts`: move `cover` in `thinShadowMaterial` to uniform `uThinShadowCover` with single cache key `"table.thin-shadow"`.
- **Forecast (before start):**
  - Uploads drop by `7` (`164 -> 157`); program links drop by `~3–6` (`110 -> ~104–107`).
  - `loseContextJsS` improves by `~0.25–0.45 s` vs same-hour parent run (`~5.0–5.2 s` vs `~5.46 s`), still not clearing `< 5.0 s` on SwiftShader.
  - Seated pixel diff between parent and trial: `0` px on 1 `film` still and `0` px on 1 `rough` still.
  - Budget: TWO browser starts total (1 on parent `40f717131`, 1 on trial), `< 45 s` each; no start under `1,640 MB` free on `/`, stop at `1,600 MB`.
