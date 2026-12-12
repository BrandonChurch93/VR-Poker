# B6944 (1) — Forecast for Part-by-Part Runs on `a5da067f6`

- Branch under test: `scratch/engine-firstload-mount-first` (`a5da067f6` over `0743e0b4e`, NOT offered, NOT laid).
- Headset: UNKNOWN. The 5 s limit stays NOT MET on software drawing and UNKNOWN on a headset. No mend; no limit changed.
- Every part below is its own start on `a5da067f6`, bound = `1.25 × forecast` (with one 1.5x retry allowed under B6944 (5) if a start ends by its bound alone with no reading).

## Part A — `tests/page.contextlost.test.ts` (3 tests; whole file `450.4 s` at `whole_game_join.md:1586`)
1. `npx vitest run tests/page.contextlost.test.ts -t "holds the night while the context is lost"`
   - Forecast: **`160 s`**, bound **`200 s`** (`1.25 × 160 s`), expected **GREEN**.
2. `npx vitest run tests/page.contextlost.test.ts -t "a loss that lasts the whole time"`
   - Forecast: **`160 s`**, bound **`200 s`** (`1.25 × 160 s`), expected **GREEN**.
3. `npx vitest run tests/page.contextlost.test.ts -t "a loss in the middle of a hand"`
   - Forecast: **`160 s`**, bound **`200 s`** (`1.25 × 160 s`), expected **GREEN**.

## Part B — `tests/page.b3635-reload.test.ts` (5 tests; whole file `493.85 s` in B6926 (1))
4. `npx vitest run tests/page.b3635-reload.test.ts -t "B4837"`
   - Forecast: **`8 s`**, bound **`10 s`** (`1.25 × 8 s`), expected **GREEN**.
5. `npx vitest run tests/page.b3635-reload.test.ts -t "film: the reload of a seated page"`
   - Forecast: **`148 s`**, bound **`185 s`** (`1.25 × 148 s`), expected **RED** on software drawing (`> 60 s` vs `5 s` limit).
6. `npx vitest run tests/page.b3635-reload.test.ts -t "B4478"`
   - Forecast: **`110 s`**, bound **`138 s`** (`1.25 × 110 s`), expected **GREEN**.
7. `npx vitest run tests/page.b3635-reload.test.ts -t "B4561"`
   - Forecast: **`225 s`**, bound **`282 s`** (`1.25 × 225 s`), expected **GREEN**.
8. `npx vitest run tests/page.b3635-reload.test.ts -t "rough: the reload of a seated page"`
   - Forecast: **`30 s`**, bound **`38 s`** (`1.25 × 30 s`), expected commit `~4.9–5.5 s` (called neither MET nor NOT MET).
