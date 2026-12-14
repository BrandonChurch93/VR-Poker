# B7831 Item 2(iv) Paper 3 (FOUND, NOT MENDED): tests/world.donnie.neckstep.test.ts Pins String/Constant Only, Allowing +41 RGB Live Neck Drift

Date: 2026-12-14 (~12:30 PM MST)
Order: B7831 Item 2(iv) — "then B7828 3 (v) again: the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_3_donnie_neckstep_test.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)
Files read (`MEASURED`): `tests/world.donnie.neckstep.test.ts:1-67`, `src/world/lights.ts:125, 1511, 1659`.

---

## 1. Pre-Read Forecasts and Outcomes

- **Forecast 1**: `tests/world.donnie.neckstep.test.ts` checks Donnie's neck step (`DONNIE_NECK_FILL_STRENGTH` or neck boxes) and has no burnt-pixel check.
  - Outcome: **STOOD** (`MEASURED`: 67-line unit test checking `0.15 < DONNIE_NECK_FILL_STRENGTH < 0.75`, `"smoothstep(-0.02, -0.85, hfN.y)"`, `"bsDonnieNeck"`, `"uBodySkinLamp"`, and lamp-off zeroing; zero pixel reads and zero burnt-pixel checks).
- **Forecast 2**: Checking `tests/world.donnie.neckstep.test.ts` against our scratch 3-line neck fix shows whether it turns RED or stays GREEN by reading.
  - Outcome: **STOOD** (`MEASURED` by code read: our scratch branch keeps `DONNIE_NECK_FILL_STRENGTH = 0.4` inside `(0.15, 0.75)` and preserves `"bsDonnieNeck"`, `"uBodySkinLamp"`, and `"smoothstep(-0.02, -0.85, hfN.y)"`, so `tests/world.donnie.neckstep.test.ts` stays **GREEN**).

---

## 2. Findings (`MEASURED` by code read)

1. **Why `donnie_neck` drifted `+40.2 R, +40.7 G, +40.5 B` above `V1_BOXES` undetected (`FOUND, NOT MENDED`)**:
   - `tests/world.donnie.neckstep.test.ts` is a pure unit/shader-substring test (`unit` project, not in `BROWSER_TESTS`). It pins `DONNIE_NECK_FILL_STRENGTH` in `(0.15, 0.75)` and checks that `"bsDonnieNeck"` is injected into `donnie_clay_skin`, without rendering or measuring `donnie_neck` or `donnie_throat` pixels.
2. **Constraint on future neck fixes**:
   - Any fix that lowers `DONNIE_NECK_FILL_STRENGTH` (`src/world/lights.ts:125`) to `<= 0.15` turns `tests/world.donnie.neckstep.test.ts:48` **RED** (and under B3027 (1), no line of that test may be changed without ruling).
   - Keeping `DONNIE_NECK_FILL_STRENGTH = 0.4` (as on our scratch branch) keeps `tests/world.donnie.neckstep.test.ts` **GREEN**.
