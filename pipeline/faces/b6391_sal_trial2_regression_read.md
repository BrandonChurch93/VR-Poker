# B6391 (1) — Next Read Paper & Forecast (Pushed Without Running)

## 1. Proposed Read-Only Check (in `/dev/shm`, 0 `src` lines changed)
- Target pair: `scratch/sal-b2735-laugh-iris @ 9187458c5642926156c782e5fee0fc69b39010a8` (`public/assets/men/sal-head.film.glb`, `public/assets/men/sal-head.rough.glb`).
- Command (NOT YET RUN): run the five existing Sal face unit test files against the Trial 2 pair in `/dev/shm/b6327_repo`:
  - `npx vitest run tests/faces.shapes-left-out.test.ts tests/faces.sal-spoken-jaw.test.ts tests/faces.laugh-shapes.test.ts tests/faces.laugh-squeeze.test.ts tests/faces.sal-laugh-eye-arch.test.ts`
- Purpose: verify that Sal's Trial 2 `sal_laughUpperLip` pair, which already moves `tests/faces.sal-laugh-iris.test.ts:61` from 5/8 failing to 8/8 passing `[5.0, 7.0] px`, introduces 0 regressions on any existing Sal face bar before a coordinated landing with the `it.fails` -> `it` flip.

## 2. Forecast (written BEFORE running)
- `tests/faces.shapes-left-out.test.ts`: PASS (0 shapes left out; Trial 2 edits vertices of existing `sal_laughUpperLip` only).
- `tests/faces.sal-spoken-jaw.test.ts`: PASS (identical spoken opening height/width in `[0.24, 0.32]`; `sal_laughUpperLip` is 0 on spoken lines).
- `tests/faces.laugh-shapes.test.ts`: PASS on all Sal rows (pupil column `<= 1.15x`, chin drop, teeth gap; Vince rows remain `it.fails`).
- `tests/faces.laugh-squeeze.test.ts`: PASS on all Sal rows (Vince rows remain `it.fails`).
- `tests/faces.sal-laugh-eye-arch.test.ts`: PASS on all currently passing Sal eye-arch rows (`B3059 (1)` upper-teeth row remains `it.fails`).
- Watch item: `film F1.03 R` moved `-2.28 px` and `film D2.10 L` moved `-0.57 px` to `5.12 px` under Trial 2, so any tight upper-lid arch or squeeze margin would show up first in `tests/faces.sal-laugh-eye-arch.test.ts` or `tests/faces.laugh-squeeze.test.ts`.
