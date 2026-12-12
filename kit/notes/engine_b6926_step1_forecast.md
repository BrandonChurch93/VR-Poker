# B6926 — Step (1) Forecast: Page-Start Checks of Record on `scratch/engine-firstload-mount-first` (`a5da067f6`)

- Branch: `scratch/engine-firstload-mount-first` (`a5da067f6` over `0743e0b4e`, `src/main.ts` `+2 / -0`, NOT offered, NOT laid).
- `dist/` on disk was freshly built cleanly from `a5da067f6` by `npm run hostcheck` in B6920 (1).
- Headset: UNKNOWN. The 5 s limit stays NOT MET on software drawing and UNKNOWN on a headset.

## Files & Bounds (per B6926 (1): bound = 1.25 × forecast, ≤ 400 s; > 320 s forecast stays on paper)

1. **`tests/page.test.ts` whole** (16 Playwright/Chromium tests)
   - Earlier whole-file MEASURED durations in our papers: **`133.45 s`** (B6848 on `7880a9453`, `16/16` GREEN) and **`127.59 s`** (B6867 on `67b717c94`, `16/16` GREEN).
   - Forecast: **`133.45 s`** (≤ `320 s` → **RUN**), expected **GREEN** (`16/16`, `exit 0`).
   - Outer bound (`1.25 × 133.45 s`, ≤ `400 s`): **`167 s`**.
   - Command: `timeout 167 npx vitest run tests/page.test.ts` (one start, alone).

2. **`tests/page.b3635-reload.test.ts` whole** (5 Playwright/Chromium tests)
   - Earlier whole-file MEASURED duration in our papers: **`493.85 s`** (B6838 on `7880a9453`, `4 passed | 1 failed`; also ~`490–500 s` across 3 runs in B6867 on `67b717c94`).
   - Forecast: **`493.85 s`** — **OVER `320 s` → STAYS ON PAPER, NOT RUN** per B6926 (1).
   - Breakdown in parts (5 tests, STATED from B6838/B6848/B6895 runs):
     1. `B4837` (dist commit stamp): `< 1 s`.
     2. `film: the reload of a seated page is committed within 5 s`: `~145 s` (RED by name on software drawing, `~61–64 s` commit).
     3. `B4478 (2)` (`beforeunload` and `pagehide` within `0.25 s`, `film` and `rough`): `~90–110 s`.
     4. `B4561 (2)` (no shader program first built in first six frames after press, `film` and `rough`): `~225 s`.
     5. `rough: the reload of a seated page is committed within 5 s`: `~23 s` standalone.
     - Whole-file sum: `~485–500 s`.
