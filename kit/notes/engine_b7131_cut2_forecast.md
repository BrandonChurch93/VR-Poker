# B7131 (1) Updated Forecast — Cut 2 Evidence Run

- **Base:** `40f717131`; **Trial:** `07f827274` (`scratch/engine-b7124-cut2-trial`, 11 oversized `film` GLB images capped to `1024 px` max, `52.43 -> 11.14 MP`, `-41.29 MP`).
- **Start plan (6 starts total, one at a time; stop at first red or bound):**
  1. 4 reload starts without `still("eyes")`, alternating `parent1 -> trial1 -> parent2 -> trial2`, bound `120 s` each (~`30–40 s` expected each).
  2. 2 separate `film` still starts (`window.vrPoker.still("eyes")` at tick 0), 1 on trial and 1 on parent, bound `240 s` each (~`110–140 s` expected each).
- **Forecast (before start):**
  - `loseContextJsS`: trial `~3.4–4.6 s` vs parent `~4.2–5.4 s` (`~0.6–0.9 s` improvement across the 2×2 runs).
  - `sitOfferedS`: trial `~0.5–1.5 s` faster than parent; `texUploads` unchanged (`143`), `links` unchanged (`110`).
  - Seated `film` still diff (`1280×720 = 921,600` px): nonzero subtle diffs concentrated on table felt, cards/props, and men's faces.
  - Disk floor: no start under `1,640 MB`, stop at `1,600 MB`.
