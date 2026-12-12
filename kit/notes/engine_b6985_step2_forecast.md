# B6985 (2) — Forecast for `tests/engine.headset.test.ts` on `a5da067f6`

- Branch under test: `scratch/engine-firstload-mount-first` (`a5da067f6` over `0743e0b4e`, `src/main.ts` `+2 / -0`).
- Headset: UNKNOWN (the emulator in `tests/engine.headset.test.ts` is not a real headset). No limit changed; nothing laid by us.
- Command: `npx vitest run tests/engine.headset.test.ts` (8 tests: 4 unit + 4 browser/emulator tests).
- Forecast: **`740 s`** (based on `kit/notes/whole_game_join.md:2166,2208,2240`: `699.8–717.0 s` for 7 tests, plus ~`25–30 s` for the 8th test at line 573).
- Outer bound: **`925 s`** (`1.25 × 740 s`).
- Expected outcome: **8/8 GREEN (`exit 0`)**. If red, one start of the same on standing top `0743e0b4e` (same forecast `740 s`, bound `925 s`).
