# B6895 (2) — Engine-Side Open List (Worst First) & By-File Read of Top Line

- **Clock:** Sat Dec 12 02:13 MST 2026
- **Top tree read by file:** `0743e0b4e` (no run)
- **Root disk free (`df -m /`):** `3,841 MB` available
- **Headset:** `UNKNOWN`
- **Put aside (per B6895 (1)):** `scratch/engine-beforeunload-hold` (`67b717c94`) stays on scratch, not offered, not laid, no more runs. Prior scratch branches `e705dfa18` ("on this renderer the wait is moved before the offer, about 5.3 to 5.6 s of it, not removed"), `57a0bd702`, and `22d8ec2a0` stay untouched on scratch.

---

## Worst-First List — Engine-Side NOT MET, UNKNOWN, and Found Not Mended (on `0743e0b4e`)

1. **Seated reload under the 5 s bar (`tests/page.b3635-reload.test.ts`; `src/core/sampler.ts:291-368`, `src/capture/api.ts:481-600`) — NOT MET (`film` on software drawing) / AT THE BAR (`rough` on software drawing) / UNKNOWN (other GPUs, headed browsers, headsets).**
   - `MEASURED` on this machine (SwiftShader): `film` commits in `60.56–68.92 s` vs `5 s` (RED by name); `rough` commits in `4.60–4.88 s` warm whole-file and `4.92–5.52 s` / `5.13–5.51 s` cold standalone (straddling `5 s`). Passes on Tesla T4 (`film 0.08–0.44 s`, `rough 0.03–0.37 s`).
   - **Cost of one read:** `~23 s` (standalone `rough` row), `~145 s` (standalone `film` row — over 75 s, needs lead's word), or `~490 s` (whole file — over 75 s, needs lead's word).

2. **Real headset session (`src/capture/headset.ts`, `src/capture/api.ts:402-583`, `src/core/headsetgrade.ts`) — UNKNOWN (`Headset: UNKNOWN`).**
   - Every headset test (`tests/engine.headset.test.ts`) runs in the WebXR emulator, not a headset. Real Quest 3 frame time, stereo draw cost, tracked hand/controller behavior, M45 context-loss recovery, `?mode=probe` visibility after exiting XR, and reload/`beforeunload` in XR are all `UNKNOWN`.
   - **Cost of one read:** impossible on this machine (requires a real Quest 3 running `?mode=probe`); emulated `tests/engine.headset.test.ts` costs `~390 s` (over 75 s, needs lead's word, and does not clear `Headset: UNKNOWN`).

3. **GPU memory vs 256 MB card bar (`pipeline/look/bench/whole_game_join1/glmem.mjs`; engine owns `src/core/sampler.ts` renderbuffers, `~45.7 MB`) — NOT MET (last recorded on `faa6b1e4` at `269.15 MB` vs `256 MB`, `+13.15 MB`) / UNKNOWN on `0743e0b4e`.**
   - Last recorded in `kit/notes/whole_game_join.md` on `faa6b1e4`: `269.15 MB` (`textures 216.41 MB`, `renderbuffers 45.7 MB`, `canvas 7.03 MB`). Current value on `0743e0b4e` is `UNKNOWN` (not yet read by us on `0743e0b4e`).
   - **Cost of one read:** `~45–60 s` (`node pipeline/look/bench/whole_game_join1/glmem.mjs --all --out /tmp/glmem.json`; under 75 s).

4. **`?mode=probe` still marked as a stub (`src/capture/api.ts:55, 227, 658`, `src/main.ts:67, 178`, `src/ui/page/page.ts`) — FOUND AND NOT MENDED.**
   - `STATED` by file on `0743e0b4e` (and noted in `kit/notes/whole_game_join.md:978`): `stubModeNames` still contains `"probe"`, so `?mode=probe` reports `"mode=probe is not built yet; the page shows the live game."` in `info().stub` and the seated corner note even though `?mode=probe` is implemented and tested (`tests/page.test.ts:423`), and it only probes the URL's single tier.
   - **Cost of one read:** `~15 s` (`tests/page.test.ts -t "mode=probe"`, under 75 s) or `~130 s` (whole `tests/page.test.ts`, over 75 s).

5. **Two `MeshDepthMaterial` programs re-linked on frame 1 after pressing Sit down on `rough` (`src/core/sampler.ts:274-288`, `src/capture/api.ts:575-583`) — FOUND AND NOT MENDED (minor; printed, not judged in `B4561 (2)`).**
   - `MEASURED` in every `B4561 (2)` run: `rough` re-links `2` `MeshDepthMaterial` programs (`[USE_SHADOWMAP OPAQUE DOUBLE_SIDED]` and `[USE_SKINNING USE_SHADOWMAP OPAQUE FLIP_SIDED]`, `0.001–0.003 s` each) on frame 1 after Sit down (`0` first built; `0` re-linked on `film`).
   - **Cost of one read:** `~225 s` (`tests/page.b3635-reload.test.ts -t "B4561"`, over 75 s, needs lead's word).

6. **Engine health checks unread on `0743e0b4e` (`npm run budget`, `npm run hostcheck`, `npm run draws`) — UNKNOWN on `0743e0b4e`.**
   - Not yet run by us on `0743e0b4e`.
   - **Cost of one read:** `npm run budget` `~10–15 s`, `npm run hostcheck` `~25–40 s`, `npm run draws` `~40–60 s` (each under 75 s).

---

## By-File Read of Top Line (#1: Seated Reload Under 5 s, `0743e0b4e`, No Run)

- **`film` (`0743e0b4e:src/core/sampler.ts:325-368`):**
  - `FilmSampler.render()` runs `for (let i = 0; i < n; i++)` (`n = 16` samples on `film`) **synchronously inside one `requestAnimationFrame` callback**, issuing `16` full-scene `renderer.render(scene, camera)` passes plus `16` additive-quad passes into `this.sum` before returning.
  - Because all `16` passes are queued into Chromium's WebGL command buffer in one synchronous tick, SwiftShader spends `~3.8–3.9 s × 16 ≈ 61–64 s` draining that single frame before the browser commits a reload asked mid-frame.
  - `liveFence` (`0743e0b4e:src/capture/api.ts:547-551`) only gates *between* `render()` calls; it cannot interrupt or yield *inside* the 16-sample `for` loop.
  - **What a mend would require (on paper):** splitting live-mode `film` accumulation across `rAF` ticks (1 sample per `rAF`, keeping synchronous `n`-sample `render()` intact for `capture` mode so capture stills stay byte-identical), which changes live `film` frame cadence (progressive accumulation / 16× longer per complete frame) and still leaves 1 in-flight software sample (`~3.8–3.9 s`, comparable to `rough`). Verifying any `film` reload change requires `~145 s` (standalone `film` row) or `~490 s` (whole file), both over the 75 s limit and needing the lead's word.
- **`rough` (`0743e0b4e:src/core/sampler.ts:314-325`):**
  - `rough` already takes the `singlePass` (`n === 1`) path with `4x` MSAA (`msaaSamples = 4`). There is no multi-sample loop to split; a single `1280×720` `4x` MSAA software draw of the seated scene takes `~3.8–5.5 s` on SwiftShader (warm `4.60–4.88 s`, cold `4.92–5.52 s`). Shortening a single software `rough` draw below `5 s` on cold SwiftShader without changing visual output (`tests/page.firstframe.test.ts` byte-equality) or `4x` MSAA is bounded by SwiftShader's software rasterizer cost on the scene's geometry/shaders.
- **Per B6895 (3):** Because testing #1 (`film` reload) requires `> 75 s` (`~145–490 s`) and #2 (real headset) cannot be run on this machine, if the lead wants a fast `< 75 s` read next, #3 (`glmem.mjs` on `0743e0b4e`, `~45–60 s`) or #4 (`?mode=probe` stub cleanup, `~15 s` targeted read) is the next actionable engine-side line.
