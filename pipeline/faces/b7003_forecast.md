# B7003 (1): Pre-Run Forecast and Bound (Way B, One Start)

- Branch: `scratch/faces-b6987-stills` (base: `scratch/faces-b6979-cuttail-entry` at `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Script: `pipeline/faces/render_b6987_sal_rough.mjs` (Way B: `v.makeTake({ preset: "night.first", seed: 2, ticks: 18000, autoplay: true, captions: false })`; prints all Sal laugh windows from `parsed.slices.men` inside the page, locates the first cut laugh, stops before keeping any still if none exists, otherwise renders `base` `0743e0b4e` and `ca8375b75` at the same `cutFrame30` and `lowestFrame` with one scratch `/tmp/b7003_dist` on disk at a time).
- Forecast: `65 s`, bound: `110 s`.
- Disk rule: do not start under `1,640 MB` free on `/`, stop at `1,600 MB`, keep `/` above `2,100 MB` by removing each scratch `dist` right after its render, record and mail the lowest free MB on `/`.
- `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched; not offered, not laid, nothing called MET.
