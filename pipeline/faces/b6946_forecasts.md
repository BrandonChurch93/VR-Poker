# B6946 (1) & (2) — Pre-Run Forecasts (Pushed First)

- Branch: `scratch/faces-b6946-diag` (off `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5`; no `src/` lines changed; both held scratch branches `scratch/faces-b6915-laugh-cap-96` at `1006bcd21` and `scratch/faces-b6720-pitchlid-trial-a` at `a39da813b` untouched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: diagnostic read only — no offer, no test file edited, nothing called M-E-T.

## Forecasts

1. **B6946 (1) — 4-night side-by-side diagnostic (`pipeline/faces/b6946_diag_cuttail.ts`)**:
   - Nights: `night.first:3`, `night.first:5`, `night.first:9`, `night.later:7`.
   - Compares `easeOut = 16` beside `easeOut = 96` in one pass, logging `(night, tick, dBefore, dAfter, action, cut, cutOf, laughSoundActive)` for `maxCutTailDeg` on both sides and for every `nonLaughGt2` delta.
   - Forecast: **`95 s`**, bound: **`120 s`**, disk gate: `/` free `>= 1,640 MB`.
2. **B6946 (2) — Step A numeric read on Donnie (`pipeline/faces/b6946_donnie_cells.ts`)**:
   - Night: `night.first:2` (`tick 0` rest, `tick 2432` = `f=1216`, `tick 46284` = `f=23142`), untouched `0743e0b4`.
   - Logs Donnie's `gp`, `head.pitch`, `ep`, `eyeLookUp`, `eyeLookDown`, `pitchLid`, `blink`, `eyeBlink`, `eyeWide`, `eyeSquint`, `cheekSquint`.
   - Forecast: **`18 s`**, bound: **`30 s`**, disk gate: `/` free `>= 1,640 MB`.
