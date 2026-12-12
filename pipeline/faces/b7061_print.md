# B7061 (3): Posed Head Bone Down Pitch at `t = 12024` (No Browser)

- Tree commit (forecast & script): `ecd40ffbfd198253aa456bfdb66392aaf032e2c6`
- Script file: `pipeline/faces/b7061_idle_body_pitch.ts`, sha256 `594ebd7df92f62ab2f53828bfec5bac7eac6c6520db8c906ee1a26f9983dfc3a`
- Pose table file: `src/scenes/sal/built/headsteps.json`, sha256 `cd0765331e464f535e171a2d43ba4b020c8cbaf11de719e45f22d05e70615b65`
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: not offered, not laid, nothing called MET; `ca8375b75` and the other four held/closed branches stay untouched; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched.

## Run Summary & Reading (MEASURED)

- Run: `3.60 s` against `5 s` forecast (`20 s` bound, under `120 s` limit, forecast missed by `-1.40 s`), no browser, `0 MB` scratch (`/` free `2,401 MB` before and after; lowest free `2,401 MB`).
- State at `t = 12024` (`night.later`, `seed = 1987`, manifest loaded via `pageSound.prepareList()`): `action = "idle"`, `actionSince = 12008`, `cut = true`, `cutOf = "laugh"`, `lineId = "D1.r01"`.
- Posed head bone down pitch in Sal's `idle` clip (`headDrawnAt` with zero face turn): **`+16.9950 deg`** (`+17.00 deg`), which is **`+9.50 deg` larger** than the `7.50 deg` gap between `+1.72` and `+9.22 deg`.
- Why the page reads `+9.22 deg` rather than `+1.72 + 17.00`: from the posed head's `+16.9950 deg` downward `forward`, `lookAtTick` lifts Sal's head upward by **`-8.6534 deg`** (vs `+1.7174 deg` downward from flat `SAL_SEAT`), giving `baseWorldDownDeg = +8.3417 deg` (`+16.9950 - 8.6534`), which closes **`6.62 deg` of the `7.50 deg` gap** (`+1.72 -> +8.34 deg`) and leaves **`0.88 deg`** between `headDrawnAt` (`+8.34 deg`) and the live page (`+9.22 deg`, attributable to `D1.r01`'s line accent and/or `headsteps.json` vs live `sal-body.rough.glb` eye position; exact split of that `0.88 deg` is `UNKNOWN` without another read).
- Trial check (`ca8375b75`): `trialFacePitchDeg_posed = -16.6246 deg` (`+0.3704 - 16.9950`), landing `trialWorldDownDeg_headdrawn` at **`+0.3707 deg`** against the live page's **`+0.37 deg`**.
