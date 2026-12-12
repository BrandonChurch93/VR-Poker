# B6783: Forecast & bounds for 10 plain-node rough reads, 3-read count trial, and 3-line film yield paper

Headset: UNKNOWN.

## Step 1: 10 rough reload reads by plain node (1 read per fresh browser process, `0743e0b4`)

- Setup: exact steps of `tests/page.b3635-reload.test.ts:340-368` (`read("rough")`) run 10 times sequentially via `/tmp/b6783_ten_node.mjs` (zero `src/` or `tests/` lines), launching and closing a fresh `browser` process for each of the 10 reads against `dist/` built from `0743e0b4`.
- Process bound: **400 s** for all 10 reads combined (~23 s × 10 = ~230 s expected).
- Disk forecast: ~0 MB net disk delta (root stays ~3,849 MB, well above the 1,640 MB start floor).
- Forecast count over 5 s of 10 (STATED): **2 to 4 over 5 s of 10** (range ~4.75 to 5.20 s, median ~4.90 to 5.00 s), lower than Vitest standalone's 10 red of 10 (`5.13 to 5.51 s`, median `5.35 s`) if Vitest runner/worker overhead accounts for ~0.2 to 0.5 s.

## Step 2: Count trial in plain node (3 reads on `0743e0b4`, rough tier)

- Setup: `/tmp/b6783_count_trial.mjs` (zero `src/` or `tests/` lines, no test file written) injects the two `addInitScript` wrappers (`requestAnimationFrame` callback counter for `framesAfterReloadAsk` and WebGL2 `gl.fenceSync` / `gl.getSyncParameter` counter for `inFlightPictures`), runs 3 sequential reads (1 fresh browser per read) on `0743e0b4`.
- Process bound: **150 s** for all 3 reads combined (~70 s expected).
- Disk forecast: ~0 MB net disk delta.
- Forecast (STATED): both `inFlightPictures` and `framesAfterReloadAsk` can be read on software drawing; on `0743e0b4`, `inFlightPictures = 1` and `framesAfterReloadAsk = 0` on all 3 reads.
- On `e705dfa18`: no built `dist/` for `e705dfa18` stands on disk (`dist/` is built for `0743e0b4e5e8`); per B6783, we do NOT build or run `e705dfa18` and instead report its build cost (~20 s, ~0 MB net disk delta overwriting `dist/` in place, ~15 to 25 MB peak temp during Vite bundle; MEASURED from B6744).

## Step 3: Film picture abort at reload ask (paper only, 3 lines, no `src/` line)

1. Least change: in `src/core/sampler.ts` (live mode only), yield between the 16 film accumulation passes (1 pass per `setTimeout(0)` or `requestAnimationFrame` callback instead of all 16 synchronously in one draw) and check a `pagehide`/`beforeunload` abort flag before each pass so at most 1 of 16 passes (~3.8 s on SwiftShader) finishes after reload is asked.
2. Cost to film look and timing: 0 change to film look (identical accumulation math and shutter ticks; `capture` mode stays synchronous); on live `film`, splitting 16 passes adds 16 event-loop yields (~1 to 5 ms total overhead if `setTimeout(0)`-paced, or ~16× frame-interval latency if `requestAnimationFrame`-paced; rough/headset path is unaffected).
3. Checks of record that would read it: `tests/page.b3635-reload.test.ts` (`film` reload commit time and `B4478 (2)`), `npm run budget` / `npm run draws`, capture/sampler determinism tests, and film/rough still pixel diff (`diff_px = 0`).
