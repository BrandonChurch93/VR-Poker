# B7245 Start B forecast & bound (pre-start)

- Tree under test: `fe42c5321` on `scratch/engine-b7212-reload-readout` (`index.html +1/-0`, `src/main.ts +2/-1` over `39c08468a`; not offered).
- Command: rebuild `dist/` for `fe42c5321` + 1-shot `?stats=1` `rough` reload comparison against the same `dist/` (hard bound 180 s total; rough only, no film).
- Forecast: `|readout - testCommitS|` <= 0.05 s (0.00 to 0.04 s), removing the +0.24 s JS-bundle fetch/parse lag measured on `39c08468a`.
- Stop rule: red on 5 s is a reading (not a stop); hitting the 180 s bound stops and mails immediately.
