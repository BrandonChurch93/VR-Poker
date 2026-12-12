# B7032 (1)-(2) & (4): Pre-Run Forecast and Manifest-Loaded Node Cost

- Branch: `scratch/faces-b6987-stills` (base: `scratch/faces-b6979-cuttail-entry` at `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched; five held/closed branches untouched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: pushed before start — not offered, not laid, nothing called MET; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched.

## 1. B7032 (1)-(2) Pre-Run Forecast and Bound (STATED)

- Script: `pipeline/faces/render_b7032_sal_rough.mjs` (`night.later`, `seed = 1987`, `ticks = 18000`, `autoplay = true`, `captions = false`).
- Gate (1): scans all Sal cut laughs' `cut..cut+64t` tails on `base` (`0743e0b4e`); stops before keeping any still if no tail passes `+10.0 deg`.
- Gate (2): renders 6 cells (`cut-4t, cut, cut+16t, cut+32t, peakTail, cut+64t`) on `base` (`0743e0b4e`) and `ca8375b75` with one scratch `/tmp/b7032_dist` on disk at a time (`/` floor `>= 2,100 MB`); keeps no stills if `max |basePitchDeg - trialPitchDeg| < 1.0 deg`.
- Forecast: `110 s`, bound: `165 s`.

## 2. B7032 (4) What a Node Run with the Manifest Loaded Would Cost (3 lines, by file, no start, not granted here)

1. `src/sound/index.ts:87-91` (`prepareList`) reads one JSON file (`src/sound/loader.ts:117`, `MANIFEST_URL = "audio/manifest.json"`) via `deps.fetchBytes`, which in Node costs `< 0.1 s` and `0 MB` extra disk (reading `public/audio/manifest.json` from disk).
2. A single-night Node check (`night.first:2`, `18,000` ticks) with the manifest loaded would cost `~5 s` (bound `15 s`), matching `b7013_node_arg_check.ts`'s `4.24 s`.
3. A full 12-night ranked Node pass with the manifest loaded would cost `~225 s` (bound `300 s`), matching `b7021_twelve_night_rank.ts`'s `220.88 s`, with `/` unchanged (`0 MB` scratch `dist`).
