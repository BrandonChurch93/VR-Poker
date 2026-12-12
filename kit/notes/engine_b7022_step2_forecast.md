# B7022 (2) Forecast & Outer Bound — `scratch/engine-film-onepass-gated` (`40f717131`)

Headset: UNKNOWN.

Scratch trial only (`40f717131` over `7505cbdbd`; NOT offered; no limit changed; nothing to joiner).

1. `npm run build` on `40f717131`:
   - Forecast: `30 s`
   - Outer bound (`1.25x`): `38 s`
2. ONE start of `npx vitest run tests/page.b3635-reload.test.ts -t "film: the reload of a seated page"` on `40f717131`:
   - Forecast wall time: `96 s`
   - Outer bound (`1.25x`): `120 s`
   - Forecast reload commit: `~5.1–5.7 s` (over `5 s`, matching `7505cbdbd` readings `5.531 s`, `5.257 s`, `5.638 s`).
3. ONE start of `npx vitest run tests/page.b3635-reload.test.ts -t "rough: the reload of a seated page"` on `40f717131`:
   - Forecast wall time: `25 s`
   - Outer bound (`1.25x`): `32 s`
   - Forecast reload commit: `~4.9–5.8 s` (matching cold `rough` spread on `a5da067f6`/`0743e0b4e`).
