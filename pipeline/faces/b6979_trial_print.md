# B6979 (3)-(4): Scratch Trial Print (`scratch/faces-b6979-cuttail-entry`)

- Scratch branch: `scratch/faces-b6979-cuttail-entry` (base: `scratch/faces-b6964-tail-beforeslong` at `6a1ca7115228fa09a99c1cd3808bf6eaf05b96e4`, held untouched).
- Paper & forecasts pushed before code: `0aea83df47faa15bf55cbf367f90e2bb4159b3d1`; `src/faces/face.ts` trial commit: `9248e1199abf8e92b5ef546d548c2b396482096f`.
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- File sha256s (MEASURED, printed before numbers):
  - `src/faces/face.ts`: `6739eddc50d2850efffcca51955c06ae9c347bea3ae55ac5eed1b4f664462898`
  - `pipeline/faces/b6979_paper_and_forecast.md`: `551a169512098f2ea080a3564c1f585fb4d26eacdd24b2e6b6538b4a1dffd503`
- Status: scratch trial only — not offered, not laid, nothing called MET. No head file touched; no test file edited; `tests/faces.eye-disc-drawn.test.ts` (`film` half) stays **NOT READ**.

## 1. Unit & Browser Tests (MEASURED, ONE Start Each)

- **Start 1 — 5 unit test files** (forecast `28 s`, bound `50 s`, elapsed `24.21 s`): **35 passed (35)** (`tests/faces.lid-rule.test.ts` `25/25`, `tests/faces.shapes-left-out.test.ts` `3/3`, `tests/faces.seat-cap-step.test.ts` `3/3`, `tests/faces.sal-laugh-nights.test.ts` `2/2`, `tests/faces.sal-laugh-pitch-ease.test.ts` `2/2`).
- **Start 5 (B6979 (4)) — `tests/faces.downward-head-cap.test.ts`** (browser suite, forecast `35 s`, bound `75 s`, elapsed `45.30 s` — timing forecast missed by `+10.30 s`, within bound `75 s`): **4 passed (4)** (`Sal max = 29.9998 deg <= 30.0`, `Vince = 22.9627 deg`, `Donnie = 24.5623 deg`, `salAt1020 = 29.9998 deg`).

## 2. 12-Night Tally in Three 4-Night Parts (MEASURED, ONE Start Each)

- **Start 2 — `b6979_p1`** (`night.first:2, 3, 5, 7`, `81,105` steps): forecast `70 s`, bound `105 s`, elapsed `66.03 s`.
  - `allGt2 = 7,900`, `laughEndOrCutGt2 = 32` (`cutTail 8`, `uncutEnd 24`), `nonLaughGt2 = 7,868`, `maxCutTailDeg = 5.5555`.
- **Start 3 — `b6979_p2`** (`night.first:9, 1987, night.later:2, 3`, `97,674` steps): forecast `85 s`, bound `120 s`, elapsed `82.81 s`.
  - `allGt2 = 9,698`, `laughEndOrCutGt2 = 26` (`cutTail 16`, `uncutEnd 10`), `nonLaughGt2 = 9,672`, `maxCutTailDeg = 5.5555`.
- **Start 4 — `b6979_p3`** (`night.later:5, 7, 9, 1987`, `96,914` steps): forecast `88 s`, bound `125 s`, elapsed `86.71 s`.
  - `allGt2 = 9,734`, `laughEndOrCutGt2 = 18` (`cutTail 7`, `uncutEnd 11`), `nonLaughGt2 = 9,716`, `maxCutTailDeg = 5.5555`.

## 3. 12-Night Combined Comparison (`275,693` Steps, MEASURED)

| Metric | Base (`0743e0b4e`) | `easeOut 96` (`1006bcd21`) | `beforesLong` (`6a1ca711`) | `cuttail-entry` (`9248e119`) | Delta vs Base | Delta vs `6a1ca711` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `allGt2` | `27,425` | `27,381` | `27,339` | `27,332` | `-93` | `-7` |
| `laughEndOrCutGt2` | `134` | `83` | `83` | `76` | `-58` | `-7` |
| `cutTailGt2` | `81` | `42` | `42` | `31` | `-50` | `-11` |
| `uncutEndGt2` | `53` | `41` | `41` | `45` | `-8` | `+4` |
| `nonLaughGt2` | `27,291` | `27,298` | `27,256` | `27,256` | `-35` | `0` |
| `maxCutTailDeg` | `5.5724` | `6.5787` | `6.5787` | `5.5555` | `-0.0169` | `-1.0232` |

- `maxCutTailDeg` dropped from `6.5787 deg` to `5.5555 deg` (below base `5.5724 deg`), eliminating the cut-tick jump at both `night.first:7 t = 55948` and `night.later:1987 t = 93416`.
- Forecast misses noted openly: `uncutEndGt2` read `45` against forecast `<= 41` (`+4` vs `6a1ca711`, still `-8` vs base, because active short laughs now ramp in to their full `-2.0 deg` peak instead of being pre-decayed); `tests/faces.downward-head-cap.test.ts` finished in `45.30 s` against forecast `35 s` (within bound `75 s`, last start).
