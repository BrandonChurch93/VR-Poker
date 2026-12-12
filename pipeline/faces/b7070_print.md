# B7070 (2): Split of `0.88 deg` Residual at `t = 12024` (No Browser)

- Tree commit (forecast & script): `dcdccbf0d2228a129605b2e98e531a357b1c9ddc`
- Script file: `pipeline/faces/b7070_split_088.ts`, sha256 `5f9d4edec17a4893fabc1befbdd437a320eeb4b990462f84e96a5f0c2e815206`
- Line file: `public/faces/D1.r01.json`, sha256 `a4fc4c698a3f75a03e86ca5b67591d42e403bbd6a0ac4e9123fd37d06943ea8b`
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: not offered, not laid, nothing called MET; `ca8375b75` and the other four held/closed branches stay untouched; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched.

## Run Summary & Split (MEASURED)

- Run: `3.80 s` against `6 s` forecast (`25 s` bound, under `120 s` limit, forecast missed by `-2.20 s`), no browser, `0 MB` scratch (`/` free `2,401 MB` before, `2,400 MB` after; lowest free `2,400 MB`).
- Split of the `0.8783 deg` (`0.88 deg`) residual between `b7061` (`+8.3417 deg`) and the live page (`+9.22 deg`) at `t = 12024` (`night.later:1987`, `lineId = "D1.r01"`, `lineSince = 11960`):
  - **`D1.r01` line accent (`MEASURED`)**: **`0.0000 deg`**. `public/faces/D1.r01.json` carries three `beat` accents (frames `15, 28, 41`) and zero `nod` or `lift` accents; `d1FacePitchDeltaOnHsDeg = 0` and `d1FacePitchDeltaOnRoughDeg = 0`.
  - **`addsAt` head pitch (`MEASURED`)**: **`0.0000 deg`**.
  - **Body pose (`headsteps.json` vs `sal-body.rough.glb`, `MEASURED`)**: **`+0.0005 deg`** (`16.9950 deg` vs `16.9955 deg`).
  - **Eye place (`MEASURED` height offset; exact seated deg `UNKNOWN` from this read)**: `sal-head.rough.glb`'s eye midpoint stands **`+44.6 mm` higher** (`y = 1.2359 m`) than `b7061`'s `bare.p` head middle (`y = 1.1913 m`). In this script `joinFromDisk("rough")` left `built.root` at the world origin (`z = +0.3183 m`) instead of placing Sal at his table seat (`z = -0.6552 m`), so `roughSeat` aimed steeper (`+10.2802 deg`, `+1.9384 deg` over `8.3417 deg` and `1.0602 deg` past `9.22 deg`). Because `D1.r01`, `addsAt`, and body-pose pitch together account for only `+0.0005 deg`, the remaining `~0.88 deg` lies in the eye-place offset (head middle vs seated eyes), with the exact seated number `UNKNOWN` unless one more `~4 s` Node read seats `built.root` via `seatSal`.
- Trial check (`ca8375b75`, `MEASURED`): `trialMountDeg = +0.3708 deg` against the live page's `+0.37 deg`.
