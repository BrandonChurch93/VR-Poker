# B6995 (2): Pre-Run Forecast and Bound (One Granted Retry)

- Branch: `scratch/faces-b6987-stills` (base: `scratch/faces-b6979-cuttail-entry` at `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Script: `pipeline/faces/render_b6987_sal_rough.mjs` (`autoplay: true` in `v.makeTake`, in-page check that Sal's action at `t = 9284` is `"laugh"` before any still is kept; one scratch `/tmp/b6995_dist` on disk at a time, removed immediately after its render).
- Forecast: `62 s` (both builds sequentially + both rough renders; bound: `105 s`).
- Disk rule: do not start under `1,640 MB` free on `/`, stop at `1,600 MB`, keep `/` above `2,100 MB` by deleting each scratch `dist` right after its render, record and mail the lowest free MB on `/`.
- `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched; not offered, not laid, nothing called MET.
