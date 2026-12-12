# B7144 (2) Print: Manifest-Loaded 12-Night Step Tally for Vince & Donnie (`base` vs `41a190042`)

- Tree commit: `15cfcdb6cdedeaf2c5ba78def6c56f2f6573a268` (`scratch/faces-b6987-stills`, trial commit `41a1900423538755b591e62c280bd6ead781d370`).
- Script: `pipeline/faces/b7144_manifest_step_tally_man.ts`, sha256 `2e501daae8bad730e20379255b93cababafd8e1913f2b5d9120f52e4422a5167`.
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: scratch tally only — not offered, not laid, nothing called MET; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched.

## Start 1 — Vince (`MEASURED`, 12 Manifest-Loaded Nights, `base` `0743e0b4e` vs `41a190042`)

- Runtime & disk: `237.13 s` (bound `320 s`), `maxVerifyErrDeg = 0`, lowest `/` free `2,382 MB`, `/dev/shm` `1,797 MB`.
- Coverage: `288,061` drawn steps, `35` laughs (`0` cut, `35` uncut).
- `base` vs `41a190042` (`0` delta on every count):
  - `allGt2`: `24,384 -> 24,384`
  - `laughEndOrCutGt2`: `41 -> 41` (`cutTailGt2 0 -> 0`, `uncutEndGt2 41 -> 41`)
  - `cutTailBeforesLongGt2`: `0 -> 0`; `uncutTailAfter4Gt2`: `63 -> 63`; `nonLaughGt2`: `24,343 -> 24,343`
  - `maxAllDeg`: `7.7915 -> 7.7915`; `maxCutTailDeg`: `0 -> 0`; `maxUncutEndDeg`: `6.0071 -> 6.0071` (`night.first:7 t=58536`, `off=-88t`)
  - Cause split (`laughEndOrCutGt2`): `41` `look-target turn alone`, `0` `laugh-cap's ramp alone`, `0` `both` (both sides).

## Start 2 — Donnie (`MEASURED`, 12 Manifest-Loaded Nights, `base` `0743e0b4e` vs `41a190042`)

- Runtime & disk: `246.78 s` (bound `320 s`), `maxVerifyErrDeg = 0`, lowest `/` free `2,382 MB`, `/dev/shm` `1,797 MB`.
- Coverage: `288,061` drawn steps, `137` laughs (`133` cut, `4` uncut).
- `base` vs `41a190042` (`0` delta on every count):
  - `allGt2`: `28,306 -> 28,306`
  - `laughEndOrCutGt2`: `175 -> 175` (`cutTailGt2 96 -> 96`, `uncutEndGt2 79 -> 79`)
  - `cutTailBeforesLongGt2`: `3 -> 3`; `uncutTailAfter4Gt2`: `17 -> 17`; `nonLaughGt2`: `28,131 -> 28,131`
  - `maxAllDeg`: `9.9450 -> 9.9450`; `maxCutTailDeg`: `8.7483 -> 8.7483` (`night.first:9 t=55212`, `cut+44t`); `maxUncutEndDeg`: `9.0261 -> 9.0261` (`night.first:3 t=7108`, `off=-88t`)
  - Cause split (`laughEndOrCutGt2`): `175` `look-target turn alone`, `0` `laugh-cap's ramp alone`, `0` `both` (both sides).
