# B7183 (2) Forecast — Scratch Trial of Change 1 (`src/core/sampler.ts` Light-State Prime)

- Date: 2026-12-12 (MT)
- Base commit: `91d57806f` (`scratch/engine-b7164-census`, read-only getter over `40f717131`, zero material/draw changes).
- Trial commit: one local scratch commit on `scratch/engine-b7183-sampler-prime` over `91d57806f`, touching `src/core/sampler.ts` alone (~4 lines: private `emptyScene = new THREE.Scene()` primed once via `renderer.compile(this.emptyScene, camera, scene)` before the first sample render when `!KHR_parallel_shader_compile`, so `renderStates.get(scene).state.lights` holds `(1, 7, 2, 4)` on sample 0). Not offered, not a fold.
- Three pixel-diff states (each drawn on base `91d57806f` and on trial, one start at a time, `240 s` bound per still start):
  1. `film` `"eyes"` (`?tier=film&seed=7&sw=0`) — asked: `0` differing px.
  2. `film` `"room.v2"` (`?tier=film&seed=7&sw=0`) — asked: `0` differing px.
  3. `rough` `"eyes"` (`?tier=rough&seed=7&sw=0`) — asked: `0` differing px.
- Two timing starts on the trial (`120 s` bound each, no still, same probe as B7174):
  - `film`:
    - `links`: `98` (down from `110`, `-12` exact depth re-links gone).
    - `compiles`: `196` (down from `220`, `-24`).
    - Depth programs: `15` total (`12` internal `MeshDepthMaterial` serving all 16 samples = `16×` single-sample uses/draws, plus `3` `thin-shadow` `#4`/`#5`/`#14`), `0` duplicate re-links, `0` links after press.
    - `sitOfferedS`: `-0.2` to `-0.6 s` vs base `16.546–17.100 s` (`~15.9–16.9 s`).
    - `loseContextJsS`: `-0.1` to `-0.5 s` vs base `5.267–5.848 s` (`~4.8–5.7 s`).
  - `rough`:
    - `links`: `67` (unchanged), `compiles`: `134` (unchanged), `3` depth programs, `0` duplicate re-links, `0` links after press.
    - `sitOfferedS`: `~9.3–9.6 s` (`~0 s` delta).
    - `loseContextJsS`: `~5.1–5.9 s` (`~0 s` delta).
- Stop reds: any differing px in any of the 3 states, any unexpected duplicate link, any link after Sit press, or a red `npx tsc --noEmit`.
