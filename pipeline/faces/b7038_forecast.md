# B7038 (2)-(3): Pre-Run Forecast (Manifest-Loaded 12-Night Node Pass)

- Branch: `scratch/faces-b6987-stills` (base: `scratch/faces-b6979-cuttail-entry` at `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched; five held/closed branches untouched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: pushed before start — not offered, not laid, nothing called MET; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched.

## Forecast & Gate (STATED)

- Script: `pipeline/faces/b7038_manifest_node_rank.ts` (loads `public/audio/manifest.json` via `pageSound.prepareList()`, runs all 12 nights: `night.first` and `night.later`, seeds `2, 3, 5, 7, 9, 1987`, `mode = "capture"`, `autoplay = true`, `captions = false`).
- Gate B7038 (3): `night.later:1987` runs first; at `tick = 18000` it checks that Sal's laughs in `0..18000` are `5792..5856` and `11972..12008`. If not, it stops immediately before running the remaining 11 nights.
- Output: for every Sal cut laugh, prints `base` (`0743e0b4e`) and `trial` (`ca8375b75`) pitch and difference at `cut+16t`, at the tail's peak (highest `base` down pitch in `cut..cut+96t`), and at the peak difference across `cut..cut+96t`, ranked.
- Forecast: `225 s`, bound: `300 s`, scratch disk: `0 MB` (`/` floor `>= 1,640 MB`, stop at `1,600 MB`).
