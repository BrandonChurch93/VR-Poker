# B6848 (b) Forecast — `tests/engine.headset.test.ts` and `tests/page.test.ts` on Trial `7880a9453`

- **Clock:** Sat Dec 12 00:08 MST 2026
- **Branch / Tree under test:** `scratch/engine-beforeunload-hold` (`7880a9453`), built `dist/` matching `7880a9453`
- **Root disk free (`df -m /`):** `3,841 MB` available (above `1,640 MB` start floor)
- **Headset:** `UNKNOWN` (emulator is not a real headset)

## Order and Forecasts (One Process at a Time, Bound 1.25x Each)

1. **`tests/engine.headset.test.ts`** (8 tests: 4 unit + 4 emulated-XR browser tests)
   - **Command:** `timeout 938 npx vitest run tests/engine.headset.test.ts`
   - **Forecast verdict:** **GREEN (`8 of 8`)** — none of the 8 tests fires `beforeunload`, so `leaving` stays `false` throughout.
   - **Forecast duration:** **`~750 s`** (based on prior 7-test solo runs at `700–720 s` plus the 8th delayed-baked-pictures row).
   - **Outer bound (`1.25x`):** **`938 s`** (`timeout 938`).
   - **If RED:** run `tests/engine.headset.test.ts` alone on parent `0743e0b4e` (same bound) before stating what the trial did.

2. **`tests/page.test.ts`** (16 tests: page UI, keyboard/a11y, first-frame swap, phone/no-WebGL/throw/audio fallbacks, capture/stats/probe, frozen idle, Road 2 context-lost hold, Road 3 first-draw throw)
   - **Command:** `timeout 225 npx vitest run tests/page.test.ts`
   - **Forecast verdict:** **GREEN (`16 of 16`)** — none of the 16 tests fires `beforeunload`, so `leaving` stays `false` throughout.
   - **Forecast duration:** **`~180 s`**.
   - **Outer bound (`1.25x`):** **`225 s`** (`timeout 225`).
   - **If RED:** run `tests/page.test.ts` alone on parent `0743e0b4e` (same bound) before stating what the trial did.
