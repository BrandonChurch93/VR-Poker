# B7160 (2) Forecast: Scratch Trial of `sal_laughLowerRow` at `0.80` of `sal_laughUpperLip` (Pushed Before Start)

- Branch: `scratch/faces-b7160-sal-lower-row` off joined top `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (named to no one; not offered, not laid, nothing called MET; no head file touched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Edit (`STATED`):
  - `config/showcase.json`: add `"sal_laughLowerRow"` to `extras.Sal`.
  - `src/faces/live.ts`: add `sal_laughLowerRow: 0.52` (hold, `0.80 * 0.65`) and `sal_laughLowerRow: 0.28` (pulse, `0.80 * 0.35`).
  - `src/faces/face.ts`: set `v.sal_laughLowerRow = Math.max(v.sal_laughLowerRow ?? 0, 0.8 * kJaw)` beside `v.sal_laughUpperLip`.

## Forecast

- **Start 1 — ONE page start for stills (`node pipeline/faces/render_b7160_lower_row_stills.mjs`)**:
  - Sal at `F1.03` frame `124` (laugh peak), film and rough, seat (`50 deg`, `640x480`) and close (`13.3 deg`, `640x480`), base (`sal_laughLowerRow = 0`) beside trial (`sal_laughLowerRow ≈ 0.796` at `0.80 * 0.9949`).
  - Time & disk: `~55-90 s`, bound `180 s`, `0 MB` persistent scratch disk (`/` stays `> 2,200 MB` free).
  - Visual forecast (`STATED`): on trial, lower teeth lift into a thin wide strip under the upper row on both tiers, narrower in height than the `1.0` trial's `0.45` overshoot.
- **Start 2 — ONE start of `tests/head.sal-b4038-laugh-lower-row.test.ts`**:
  - Time & disk: `~2-5 s`, bound `30 s`, `0 MB` scratch disk.
  - Note (`STATED` by file): `tests/head.sal-b4038-laugh-lower-row.test.ts` reads static `pipeline/mouth/built/sal.laughstrip.json` (which records `sal_laughLowerRow: 1.0` against the shipped GLB sha256s) rather than running `src/faces/live.ts`; we will run it as ordered and print the `widthShare` and `greatestShare` it reads.
