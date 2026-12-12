# B7241 scratch forecast & bound (pre-start)

- Commit under test: `fe42c5321` on `scratch/engine-b7212-reload-readout` (over `39c08468a`, `index.html +1/-0`, `src/main.ts +2/-1`; not offered).
- Run 1: `timeout 180 npx vitest run tests/page.b3635-reload.test.ts -t "rough: the reload"` (hard bound 180 s; film is NOT run).
- Stop rule: if Run 1 is RED (including rough > 5 s) or hits the 180 s bound, stop and mail immediately without running Run 2.
- Run 2 (only if Run 1 is GREEN): 1-shot `?stats=1` `rough` reload side-by-side comparison against the same `dist/` (hard bound 90 s).
- Forecast: `|readout - testCommitS|` <= 0.05 s (0.00 to 0.04 s, removing the ~0.25 s JS-bundle fetch/parse lag).
