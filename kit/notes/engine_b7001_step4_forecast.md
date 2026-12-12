# B7001 (4) Forecast & Outer Bound — `scratch/engine-film-onepass-step` (`7505cbdbd`)

Headset: UNKNOWN.

Scratch trial only (`7505cbdbd` over `a5da067f6`; NOT offered; no limit changed).

1. `npm run typecheck` on `7505cbdbd`:
   - Forecast: `8 s`
   - Outer bound (`1.25x`): `10 s`
2. `npm run build` on `7505cbdbd`:
   - Forecast: `30 s`
   - Outer bound (`1.25x`): `38 s`
3. ONE start of `npx vitest run tests/page.b3635-reload.test.ts -t "film: the reload of a seated page"` on `7505cbdbd`:
   - Forecast wall time: `90 s`
   - Outer bound (`1.25x`): `113 s`
   - Forecast reload commit: `~3.7–4.3 s` (under `5 s`), from `66.138 s` (`a5da067f6`) / `58.56–63.03 s` drain divided by `16` passes (`~3.66–4.13 s` for 1 pass in flight) plus `~0.02 s` unload and `<= 0.01 s` server answer.

## Reading 1 Result & Reading 2 Forecast (B7014 (3))

- Reading 1 on `7505cbdbd` (MEASURED): `typecheck` `5.26 s` (`EXIT=0`), `build` `27.89 s` (`EXIT=0`), `film` reload `5.531 s` against `5 s` (`FAIL`, `Sit offered 17.81 s`, wall `94.14 s` inside `113 s` bound, `EXIT=1`, SwiftShader).
- Fallen forecast (STATED): Our Reading 1 reload forecast of `3.7–4.3 s` fell (`5.531 s` actual, `+1.2–1.8 s` above forecast).
- Reading 2 forecast & outer bound — ONE start of `npx vitest run tests/page.b3635-reload.test.ts -t "film: the reload of a seated page"` on `7505cbdbd` (using existing `dist/` stamped `7505cbdbd054`):
  - Forecast wall time: `94 s`
  - Outer bound (`1.25x`): `118 s`
  - Forecast reload commit: `~4.8–5.8 s` (straddling `5 s`, matching cold `rough` spread `4.92–5.82 s`).
