# B7070 (2): Pre-Run Forecast (Split of `0.88 deg` Residual at `t = 12024`, No Browser)

- Branch: `scratch/faces-b6987-stills` (base: `scratch/faces-b6979-cuttail-entry` at `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched; five held/closed branches untouched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: pushed before start — not offered, not laid, nothing called MET; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched.

## Forecast & Bound (STATED)

- Script: `pipeline/faces/b7070_split_088.ts` (loads `public/audio/manifest.json` via `pageSound.prepareList()`, steps `night.later`, `seed = 1987` to `t = 12024`, loads `sal-body.rough.glb` + `sal-head.rough.glb` + `public/faces/D1.r01.json` in Node via `joinFromDisk("rough")` with no browser, and decomposes the `0.88 deg` gap from `8.3417 deg` to the live page's `9.22 deg` into: (1) `headsteps.json` vs live rough body/eyes, (2) `addsAt`, and (3) `D1.r01` line accent).
- Forecast: `6 s`, bound: `25 s` (under the `120 s` limit), no browser, `0 MB` scratch disk (`/` floor `>= 2,100 MB`, stop at `1,600 MB`).
