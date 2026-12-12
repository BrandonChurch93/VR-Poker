# B6946 (3): Scratch Trial Print (`eyeWide` Upward-Gaze Lift in `src/faces/lids.ts`)

- Scratch branch: `scratch/faces-b6946-eyewide-up` (not offered, not laid; nothing called MET)
- Base commit: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (`main` standing base; held scratch branches `scratch/faces-b6720-pitchlid-trial-a` at `a39da813b8867e5c402d317f174c07ba57f1d0c2` and `scratch/faces-b6915-laugh-cap-96` at `1006bcd21ed45c62c13c8b158c2cc107f85b43d5` left untouched)
- `agent/tripo-heads-in-game` commit: `c6afede2f05a744a56fac20bff3817c676bd317c`
- File sha256s (MEASURED before numbers):
  - `src/faces/lids.ts` (3-line trial edit at lines 84-88): `7dcc7e5d3e90d37a36773e67dfaf678722127963c354c06041b232da96608647`
  - `pipeline/faces/b6946_donnie_cells.ts`: `ec1a7f9bf6822826f9fa3aaff0a1201702620150aa0544e1f5e4f15e39964d32`
  - `pipeline/faces/render_b6946_donnie_rough.mjs`: `d9a46e81a4eeda4e2991f48c7558d1df2e37b56141d2a1ee7a9a7823de829588`
  - `donnie_rough_f1216_t2432_base.png` & `donnie_rough_f1216_t2432_trial.png`: `043cb0fa348c041767e30f6c1c64c97e3e71a09696937a27438aa9d0b1c143da` (bit-identical)
  - `donnie_rough_t46284_f23142_base.png` & `donnie_rough_t46284_f23142_trial.png`: `cd82319940da5036ff26f86b0ff23a594c9ec9e85f9ba7a797719dc1edbcc18b` (bit-identical)

## 1. Unit Check 1 of 2: `tests/faces.lid-rule.test.ts` (MEASURED)

- Forecast `3 s`, bound `30 s`, elapsed `2.16 s`, exit `1` — **RED** (`24 passed | 1 failed`; test file untouched).
- Failing check: `tests/faces.lid-rule.test.ts:51:32` — `B1744 (6)(a): rest with eyes on seat moves no lid edge > 0.5 px and takes no point of light > REST_LID_FLOOR is 0 and applyLidRule leaves calm rest lid shapes untouched`.
- Cause (MEASURED): that unit test passes calm rest shapes with `eyeLookUpLeft = 0.20`, `eyeLookUpRight = 0.20` and asserts `shapes.eyeWideLeft` is `0`; the trial produced `0.35 * (0.20 - 0.15) = 0.017500000000000005`.
- All 24 other tests in `tests/faces.lid-rule.test.ts` (rest on seat, look-down, laugh-peak, half-blink across Sal/Vince/Donnie on rough and film) passed.

## 2. Unit Check 2 of 2: `tests/faces.eye-disc-drawn.test.ts` (MEASURED)

- Forecast `25 s`, bound `45 s`: ended by bound (`exit 124`) inside `film` after all 7 `rough` measurements printed.
- Retried once at `1.5x` bound (`68 s`) per B6946 (5): ended by bound (`exit 124`) inside `film` after all 7 `rough` measurements printed. Not started a third time.
- `rough` readings printed before the bound (MEASURED):
  - Donnie `B2295 (2)`: `noseSum = 1.5 px` (bar `<= 2.5`)
  - Donnie `B3234 (3)`: `sharePicL = 0.527`, `sharePicR = 0.500`, `asym = 0.027` (bar `<= 0.060`)
  - Vince Row A `B2551`: `maxAbsStep = 4.5 px` (bar `<= 7`)
  - Vince Row B `B2575 (2)`: `maxDiff = 5.1 px` (bar `<= 7`)
  - Vince `B3234 (3)`: `asym = 0.007` (bar `<= 0.060`)
  - Vince `B2575 (3)` (`14.34–19.13 deg` vs bar `<= 2 deg`) and `B3107` (`diff = 0.115` vs bar `<= 0.050`) printed as on base.

## 3. Step A Re-run on Trial (`pipeline/faces/b6946_donnie_cells.ts`, MEASURED)

- Forecast `18 s`, bound `30 s`, elapsed `9.56 s`, exit `0` (stateless `faceAt` with fixed `DONNIE_SEAT = [0.86, 1.29, 0.03]` and `HEAD_NUMBERS_STATED`):
  - `rest_t0` (`t=0`): `eyeLookUp = 0`, `eyeLookDown = 0.0779`, `eyeBlink = 0.1206`, `eyeWide = 0` (base `0`).
  - `f1216_t2432` (`t=2432`): `eyeLookUp = 0`, `eyeLookDown = 0.0144`, `eyeBlink = 0.0581`, `eyeWide = 0` (base `0`).
  - `t46284_f23142` (`t=46284`): `eyeLookUp = 0.4170`, `eyeLookDown = 0`, `eyeBlink = 0.1980`, `eyeWide = 0.0935` (base `0`).

## 4. Rough Stills at the Two Cells (`pipeline/faces/render_b6946_donnie_rough.mjs`, MEASURED)

- Forecast `80 s`, bound `120 s`, elapsed `77.9 s`, `0` page errors; film stills left on paper.
- Live rendered head-mesh weights (`donnie_head_mount`, `night.first`, `seed = 2`, `476x357`, `fov = 13.3`):
  - `f=1216` (`t=2432`): `base` and `trial` both read `eyeLookUp = [0, 0]`, `eyeLookDown = [0.45, 0.45]`, `eyeBlink = [0, 0]`, `eyeWide = [0, 0]`; PNG sha256 `043cb0fa348c041767e30f6c1c64c97e3e71a09696937a27438aa9d0b1c143da` is bit-identical.
  - `t=46284` (`f=23142`): `base` and `trial` both read `eyeLookUp = [0, 0]`, `eyeLookDown = [0.02857, 0.02857]`, `eyeBlink = [0.044187, 0.044187]`, `eyeWide = [0, 0]`; PNG sha256 `cd82319940da5036ff26f86b0ff23a594c9ec9e85f9ba7a797719dc1edbcc18b` is bit-identical.
- Why Step A differed from the live render (MEASURED): `b6946_donnie_cells.ts` passed a static seat `[0.86, 1.29, 0.03]` and `HEAD_NUMBERS_STATED`, whereas the live game (`src/scenes/donnie/built/man.ts:326-340`) passes `donnie_head_mount`'s posed world `seat` and `.glb` `head.numbers`, yielding `eyeLookUp = 0` at both cells.
- Outcome: negative trial — the 3-line `eyeLookUp`-gated `eyeWide` lift trips `tests/faces.lid-rule.test.ts:51` RED and produces `0` pixel change at both Donnie cells in the live build. What sets the upper lid there in the live build is `src/scenes/donnie/built/man.ts:326-340` (live seat + `.glb` head numbers), `src/faces/lids.ts:44-91` (`eyeLookDown` non-additive drop at `f=1216` and `pitchLid` `eyeBlink = 0.044187` at `t=46284`), and Donnie's rest lid geometry / morph targets in `public/assets/heads/donnie_rough.glb` (the head-mesh fault stays the lead's to pass on).
