# B7099 Forecast & Paper Estimates (Pushed Before Start)

- Branch: `scratch/faces-b6987-stills` (base: `scratch/faces-b6979-cuttail-entry` at `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched; five held/closed branches untouched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: pushed before the ONE granted start (B7099 (2)) — not offered, not laid, nothing called MET; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched; no `src` file changed.

## 1. B7099 (2) Forecast: Manifest-Loaded 12-Night Step Tally (`base` `0743e0b4e` + `ca8375b75` in One Node Start)

- **Starts**: `1` Node start (`npx tsx pipeline/faces/b7099_manifest_step_tally.ts`), loading `public/audio/manifest.json` via `pageSound.prepareList()` and computing both `base` (`0743e0b4e`) and `ca8375b75` at every `tick % 4 === 0` across all 12 nights (`night.first` + `night.later`, seeds `2, 3, 5, 7, 9, 1987`), with `maxVerifyErrDeg <= 0.0001 deg`.
- **Seconds & bound**: `~225–245 s` (B7038 ran all 12 manifest-loaded nights in `221.99 s`), **bound `320 s`**.
- **Root disk**: `0 MB` scratch (`~1–2 MB` JSON in `/tmp`, removed or kept outside repo; `/` stays `~2,398–2,400 MB` free, above `2,100 MB` floor).
- **Expected counts (`STATED`, scaling from `b6979_trial_print.md`'s 30 non-manifest laughs -> `b7038_print.md`'s 77 manifest-loaded laughs, `50` cut / `27` uncut)**:
  - `base` (`0743e0b4e`): `laughEndOrCutGt2` `~220–360` (higher than non-manifest `134` because manifest loads `2.57x` as many laughs — `77` vs `30` — including `50` cut laughs), with `cutTailGt2` `~150–250` (many `laugh-cap's ramp alone` or `both` during the 16-tick release) and `uncutEndGt2` `~70–110`.
  - `ca8375b75`: `laughEndOrCutGt2` `~100–200` (expected clearly below `base`, with `cutTailGt2` driven mostly by `look-target turn alone` and `0` or near-`0` `laugh-cap's ramp alone`, and `uncutEndGt2` split between `look-target turn alone` and any active-laugh ramp-in/release `laugh-cap's ramp alone` or `both`).
  - `allGt2` / `nonLaughGt2`: `~25,000–30,000` (similar order to non-manifest `27,332`).
- **Attribution rule printed on every laugh-end/cut step `> 2 deg`**:
  - `look-target turn alone`: neither `tick - 4` nor `tick` clamped by the laugh cap (or `|dActual - dRaw| <= 1e-4 deg`).
  - `laugh-cap's ramp alone`: laugh cap clamped at least one endpoint (`|dActual - dRaw| > 1e-4 deg`) AND `|dRaw| <= 1e-4 deg`.
  - `both`: laugh cap clamped at least one endpoint (`|dActual - dRaw| > 1e-4 deg`) AND `|dRaw| > 1e-4 deg`.

## 2. B7099 (3) Paper Estimate: ONE Clip Pair (`base` and `ca8375b75`) of the `5.5555 deg` Cut Laugh (Not Granted, 4 Lines)

1. **Night & moment (`STATED`, from non-manifest `b6979_trial_print.md`)**: `night.first:5`, `t = 57204` (`+72..+76` ticks after cut; earliest of the three `5.5555 deg` ties, ahead of `night.later:1987 t = 93488` and `night.first:1987 t = 107612`; manifest-loaded peak tick will be confirmed by the tally above).
2. **Clip length (`STATED`)**: `4.0 s` (`240` ticks = `60` drawn frames at `4`-tick / `15 fps` cadence, spanning `cut - 48t` to `cut + 192t`, covering the laugh, cut, 96-tick tail, and `+72..+76t` step).
3. **Starts & seconds (`STATED`, scaling B7032's `~30 s / 18k` ticks `makeTake` + `~0.6 s/frame` rough render + `~7 s` Vite build)**: `2` starts (`base` then `ca8375b75`), `~150 s` per side (`~96 s` `makeTake` to `57,400` ticks + `~36 s` for `60` frames + `~18 s` build/boot/encode), `~300 s` total (bound `420 s`; `UNKNOWN` whether `makeTake` at `57,400` ticks hits any Chromium RAM ceiling).
4. **Disk (`STATED`)**: one scratch `/tmp` `dist` at a time (`~237 MB` peak on `/`, lowest free `~2,163 MB`, above `2,100 MB` floor), removed before the second side, leaving `~2–5 MB` for the two encoded clips.

## 3. B7099 (4) Paper Estimate: Film Half of `tests/faces.eye-disc-drawn.test.ts` on `ca8375b75` (Not Granted, 1 Line)

- **Seconds & disk (`UNKNOWN` / `NOT READ`)**: `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ** per standing rule, so its exact seconds and disk are `UNKNOWN` (if it builds a scratch `dist`, peak `/` is `~237 MB`, plus `film`-tier Chromium load/render time, `UNKNOWN` without reading the test).
