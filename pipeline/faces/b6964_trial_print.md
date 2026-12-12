# B6964 (3): Scratch Trial Print (`scratch/faces-b6964-tail-beforeslong`)

- Scratch branch: `scratch/faces-b6964-tail-beforeslong` (off `scratch/faces-b6915-laugh-cap-96` at `1006bcd21ed45c62c13c8b158c2cc107f85b43d5`; forecast & code pushed first at `6a1d5cc49f1bdf04e32339494c93cf4848fd0472`).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- File sha256s (MEASURED, printed before numbers):
  - `src/faces/face.ts`: `0d31bca741e23569c4c62cb117d1216e3772d38e32b7ad52dd368a356ab5bb9d`
  - `pipeline/faces/b6964_trial_forecast.md`: `a24b841e51af6824c586108cc30914d0861846719af1370804cc7be90e45efa7`
  - `pipeline/faces/b6915_twelve_night_tally.ts`: `e79f497369a9fad4f5f7fa88374631e887fc855b916b9dc94ce48dafd53cd884`
- Status: scratch trial only — not offered, not laid, nothing called MET. No test file edited. `tests/faces.eye-disc-drawn.test.ts` (`film` half) stays NOT READ.

## 1. Unit Tests (MEASURED)

- `tests/faces.lid-rule.test.ts` (`25/25`) and `tests/faces.shapes-left-out.test.ts` (`3/3`): PASSED (`2.24 s`).
- `tests/faces.seat-cap-step.test.ts` (`3/3`), `tests/faces.sal-laugh-nights.test.ts` (`2/2`), `tests/faces.sal-laugh-pitch-ease.test.ts` (`2/2`): PASSED (`35/35` unit tests across 5 files).
- `tests/faces.downward-head-cap.test.ts` (browser suite) ended by the `30 s` bound (`exit 124`) on that start and was not started again.

## 2. 12-Night Tally in Three 4-Night Parts (MEASURED, ONE Start Each)

- **`trial_p1`** (`night.first:2, 3, 5, 7`, `81,105` steps): forecast `70 s`, bound `105 s`, elapsed `65.14 s`.
  - `allGt2 = 7,905`, `laughEndOrCutGt2 = 37` (`cutTail 12`, `uncutEnd 25`), `nonLaughGt2 = 7,868`, `maxCutTailDeg = 6.5787`.
- **`trial_p2`** (`night.first:9, 1987, night.later:2, 3`, `97,674` steps): forecast `85 s`, bound `120 s`, elapsed `80.64 s`.
  - `allGt2 = 9,700`, `laughEndOrCutGt2 = 28` (`cutTail 21`, `uncutEnd 7`), `nonLaughGt2 = 9,672`, `maxCutTailDeg = 5.5555`.
- **`trial_p3`** (`night.later:5, 7, 9, 1987`, `96,914` steps): forecast `88 s`, bound `125 s`, elapsed `83.74 s`.
  - `allGt2 = 9,734`, `laughEndOrCutGt2 = 18` (`cutTail 9`, `uncutEnd 9`), `nonLaughGt2 = 9,716`, `maxCutTailDeg = 6.5787`.

## 3. 12-Night Combined Comparison (`275,693` Steps, MEASURED)

| Metric | Base (`0743e0b4e`) | `easeOut 96` (`1006bcd21`) | `beforesLong` trial (`6a1d5cc49`) | Delta vs Base | Delta vs `1006bcd21` |
| --- | ---: | ---: | ---: | ---: | ---: |
| `allGt2` | `27,425` | `27,381` | `27,339` | `-86` | `-42` |
| `laughEndOrCutGt2` | `134` | `83` | `83` | `-51` | `0` |
| `cutTailGt2` | `81` | `42` | `42` | `-39` | `0` |
| `uncutEndGt2` | `53` | `41` | `41` | `-12` | `0` |
| `nonLaughGt2` | `27,291` | `27,298` | `27,256` | `-35` | `-42` |
| `maxCutTailDeg` | `5.5724` | `6.5787` | `6.5787` | `+1.0063` | `0` |

- Letting the cut-laugh tail run out on its own count via `wm.beforesLong` eliminated all `+7` mid-tail `nonLaughGt2` snaps and reduced `nonLaughGt2` by `-35` below base (`-42` below `1006bcd21`), with `allGt2` down `-86` vs base.
- `maxCutTailDeg = 6.5787` remained unchanged as forecast (separate active-to-cut jump at `src/faces/face.ts:65` vs `90-92`).
