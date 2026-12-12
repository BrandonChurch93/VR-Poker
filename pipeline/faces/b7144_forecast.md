# B7144 (2) Forecast: Manifest-Loaded 12-Night Step Tally for Vince & Donnie (`base` vs `41a190042`, Pushed Before Start)

- Branch: `scratch/faces-b6987-stills`, trial commit `41a1900423538755b591e62c280bd6ead781d370` (`src/` unchanged).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: pushed before Start 1 (Vince) and Start 2 (Donnie) — not offered, not laid, nothing called MET; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched.

## Forecast (ONE Start at a Time, `base` `0743e0b4e` vs `41a190042`)

- **Why `0` delta is expected for both men (`STATED` by file, `src/faces/live.ts:398-421`)**: `LAUGH_DOWN_HEAD_PITCH_CAP_BY_MAN` defines a laugh cap only for `Sal` (`-2.0 deg`); for both `Vince` and `Donnie`, `downHeadPitchCapDeg` returns `MAX_DOWN_HEAD_PITCH_DEG` (`30.0 deg`) on both `base` (`0743e0b4e`) and `41a190042`.
- **Start 1 — Vince** (`./node_modules/.bin/tsx pipeline/faces/b7144_manifest_step_tally_man.ts Vince`, seat `eyes: [-0.86, 1.29, 0.03]`, `forward: [1, 0, 0]`, `up: [0, 1, 0]`):
  - Seconds & bound: `~235 s` (bound `320 s`), `0 MB` scratch disk (`/` stays `~2,382 MB` free), `maxVerifyErrDeg = 0`.
  - Expected counts: `base` and `41a190042` identical (`0` delta on `allGt2`, `laughEndOrCutGt2`, `cutTailGt2`, `uncutEndGt2`, `cutTailBeforesLongGt2`); `0` `laugh-cap's ramp alone` and `0` `both` (100% `look-target turn alone`); exact Vince total laugh and step counts `UNKNOWN` prior to run.
- **Start 2 — Donnie** (`./node_modules/.bin/tsx pipeline/faces/b7144_manifest_step_tally_man.ts Donnie`, seat `eyes: [0.86, 1.29, 0.03]`, `forward: [-1, 0, 0]`, `up: [0, 1, 0]`):
  - Seconds & bound: `~235 s` (bound `320 s`), `0 MB` scratch disk (`/` stays `~2,382 MB` free), `maxVerifyErrDeg = 0`.
  - Expected counts: `base` and `41a190042` identical (`0` delta on all metrics); `0` `laugh-cap's ramp alone` and `0` `both` (100% `look-target turn alone`); exact Donnie total laugh and step counts `UNKNOWN` prior to run.
