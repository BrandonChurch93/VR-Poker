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
