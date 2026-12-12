# B7124 (3) Scratch Evidence Trial — Cut 2 Forecast

- **Base:** `40f717131` (`scratch/engine-film-onepass-gated`, `loseContextJsS = 4.238–5.461 s` across prior runs).
- **Trial:** `scratch/engine-b7124-cut2-trial` over `40f717131` (scratch only, evidence for Brandon, not offered, not laid): cap the `11` oversized `film` GLB images to `1024 px` max (`table_props.film.glb`: `cards_atlas_1024` `4096x2560 -> 1024x640`, `stack_2048` & `roll_2048` `2048x2048 -> 1024x1024`; `table.film.glb`: 3 felt maps `2048x2048 -> 1024x1024`; `donnie-head`, `sal-head`, `vince-head` `.film.glb`: 5 face maps `2048x2048 -> 1024x1024`), cutting `41.2 MP` (~34% of uploaded megapixels).
- **Forecast (before start):**
  - `texUploads` count unchanged (`143`); `links` unchanged (`110`); uploaded megapixels `-41.2 MP` (~34% less texture pixel + mipmap data).
  - `loseContextJsS` improves by `~0.6–0.9 s` vs same-hour parent (`~3.4–4.6 s` vs parent `~4.2–5.4 s`).
  - `sitOfferedS` improves by `~0.5–1.5 s` (less image decode + mipmap generation).
  - Seated `film` still pixel diff (`1280x720 = 921,600` px): nonzero (`~50,000–350,000` px slightly shifted on felt, card/chip props, and faces; small mean channel delta).
  - Budget: 4 starts alternating parent and trial twice each (Parent 1 -> Trial 1 -> Parent 2 -> Trial 2), bounded at `120 s` per start (~45 s run + 60 s bound); stop at first red; no start under `1,640 MB`, stop at `1,600 MB`.
