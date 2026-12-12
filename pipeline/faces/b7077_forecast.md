# B7077 (2): Pre-Run Forecast, Decision Rule & Bound (Seated Rough Eye-Place Read, No Browser)

- Branch: `scratch/faces-b6987-stills` (base: `scratch/faces-b6979-cuttail-entry` at `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched; five held/closed branches untouched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: pushed before start — not offered, not laid, nothing called MET; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no `src` change; no head file touched.

## Forecast, Decision Rule & Bound (STATED)

- Script: `pipeline/faces/b7077_seated_eye_read.ts` (loads `public/audio/manifest.json` via `pageSound.prepareList()`, steps `night.later`, `seed = 1987` to `t = 12024`, loads `sal-body.rough.glb` + `sal-head.rough.glb` + `public/faces/D1.r01.json` via `joinFromDisk("rough")`, applies `seatSal(built, config)`, and reads uncapped `base` `sal_head_mount` down pitch).
- **Forecast seated aim**: **`+9.22 deg`** (seated eye-place delta of **`+0.88 deg`** over `b7061`'s `+8.3417 deg`).
- **Decision rule & tolerance (`±0.05 deg`)**:
  - If `|seatedRoughBaseDeg - 9.22| <= 0.05 deg` (`+9.17 deg` to `+9.27 deg`): the eye place carries the `0.88 deg` residual and the seated read outside the page matches the live page's `+9.22 deg` within tolerance.
  - If `|seatedRoughBaseDeg - 9.22| > 0.05 deg`: a term is still unread; stop with no second start, name the unread term by file, and propose.
- **Time & disk**: forecast `5 s`, bound `25 s` (hard cap `25 s`), no browser, `0 MB` scratch (`/` floor `>= 1,640 MB`, stop at `1,600 MB`).
