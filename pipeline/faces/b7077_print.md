# B7077 (2)-(3): Seated Eye-Place Read & One-Line Conclusion at `t = 12024` (No Browser)

- Tree commit (forecast, decision rule & script): `5247b4ee21cf8bff5a91ad14709d871153c74948`
- Script file: `pipeline/faces/b7077_seated_eye_read.ts`, sha256 `7f7d6d885234a10b6e7b84f3c000184c1d9e0bf9d14448b546b3c348ee0630f0`
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: not offered, not laid, nothing called MET; `ca8375b75` and the other four held/closed branches stay untouched; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no `src` change; no head file touched.

## 1. B7077 (2): Seated Read Outside the Page (MEASURED)

- Run: `3.51 s` against `5 s` forecast (`25 s` bound, `-1.49 s`), no browser, `0 MB` scratch (`/` free `2,400 MB` before and after; lowest free `2,400 MB`).
- With `seatSal(built, config)` applied on `joinFromDisk("rough")` at `t = 12024` (`night.later:1987`, manifest loaded):
  - `seatedEyesPos = [-0.0139, 1.2359, -0.5408]` (`+44.6 mm` in `y` and `+114.4 mm` in `z` from `b7061`'s head middle `[-0.0146, 1.1913, -0.6552]`).
  - `seatedBodyDownDeg = +16.9955 deg`, `seatedLookPitchDeg = -7.7796 deg`.
  - **`seatedRoughBaseDeg = +9.2161 deg`** (forecast `+9.22 deg`, live page B7032 `+9.22 deg`, difference **`-0.0039 deg`**, **inside** pre-run tolerance `±0.05 deg`).
  - **`eyePlaceShareDeg = +0.8744 deg`** (`+9.2161 - 8.3417`), closing the `0.8783 deg` residual (with `D1.r01` `0.0000 deg`, `addsAt` `0.0000 deg`, body pose `+0.0005 deg`, and rounding/residual `-0.0039 deg`).
  - Trial check (`ca8375b75`): `seatedTrialMountDeg = +0.3708 deg` against the live page's `+0.37 deg`.

## 2. B7077 (3): One-Line Conclusion (Paper, No Start)

- Yes: the seated read outside the page (`+9.2161 deg`) gives the live page's `+9.22 deg` inside the pre-run `±0.05 deg` tolerance (`-0.0039 deg` off), confirming that the eye-place offset carries `+0.8744 deg` of the `0.88 deg` residual and no term remains unread.
