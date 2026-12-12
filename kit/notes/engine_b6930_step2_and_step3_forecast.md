# B6930 — Step (2) Baseline From Papers & Step (3) Forecast for Unread Non-Headset Checks on `a5da067f6`

- Branch: `scratch/engine-firstload-mount-first` (`a5da067f6` over `0743e0b4e`, `src/main.ts` `+2 / -0`, NOT offered, NOT laid).
- Headset: UNKNOWN. The 5 s limit stays NOT MET on software drawing and UNKNOWN on a headset. No mend, no limit changed.

---

## Step (2) — What the Same Standalone `rough` Reload Read Gave Before the Trial (From Papers Only, No Start)

From `kit/notes/engine_b6848_step_a_forecast.md` (`325dad63f`) and `kit/notes/engine_b6895_open_list_and_top_line.md` (`1910d7a13`):
- **On `0743e0b4` (standing top, before `a5da067f6`):** cold standalone Vitest reads recorded as **`5.13–5.51 s`** (and cold plain-node reads `4.92–5.52 s`; warm whole-file `4.60–4.88 s`). Exact per-run list/count on `0743e0b4` beyond that range: `UNKNOWN` in our papers.
- **On `7880a9453` (earlier scratch hold, B6848):** 5 standalone `rough` reload starts MEASURED **`5.085, 5.578, 4.90, 5.257, 5.326 s`** (least `4.90 s`, most `5.578 s`, `4 of 5` over `5 s`, median `5.26 s`).
- Compare with `a5da067f6` (5 standalone starts across B6926 & B6930): **`4.92, 5.431, 5.444, 5.114, 5.468 s`** (least `4.92 s`, most `5.468 s`, `4 of 5` over `5 s`) — identical band.

---

## Step (3) — Unread Non-Headset Checks From Offer Paper `55ea0252a` on `a5da067f6`

Each run below is its own start on `a5da067f6`, bound = `1.25 × forecast` (≤ `400 s`). Any check with forecast > `320 s` stays on paper in parts; headset files stay NOT READ.

### To Run (forecast ≤ 320 s)
1. `npm run measure -- site` — forecast **`8 s`**, bound **`10 s`** (`1.25 × 8 s`), expected **PASS** (reads fresh `out/work/hostcheck/hostcheck.json` from `a5da067f6`).
2. `node pipeline/look/bench/whole_game_join1/glmem.mjs --all --out /tmp/b6930_glmem.json` — forecast **`48 s`** (MEASURED `~45 s` on `0743e0b4e` in B6899), bound **`60 s`**, expected `~237 MB of 256 MB` (nothing called MET).
3. `npx vitest run tests/page.b3531-worker.test.ts` (4 tests) — forecast **`90 s`**, bound **`113 s`**, expected **GREEN** (`4/4`).
4. `npm run draws` (`tools/draws.mjs`) — forecast **`101 s`** (MEASURED `101 s` on `0743e0b4e` in B6899), bound **`127 s`**, expected **GREEN** (`exit 0`, 6 moments).
5. `npx vitest run tests/page.b4045-reloadparts.test.ts` (4 tests: `B4837`, `film` no-worker, `rough` no-worker, `rough` worker) — forecast **`180 s`**, bound **`225 s`**, expected **GREEN** (`4/4`).
6. `npx vitest run tests/page.seatpress.test.ts` (2 tests) — forecast **`204 s`** (`whole_game_join.md:1586`: `203.9 s`), bound **`255 s`**, expected **GREEN** (`2/2`).
7. `npx vitest run tests/engine.test.ts` (23 tests) — forecast **`225 s`** (MEASURED `224.28 s` on `0b9bc51d7` in B6920), bound **`282 s`**, expected **GREEN** (`23/23`).
8. `npx vitest run tests/page.settier.test.ts` (2 tests) — forecast **`256 s`** (`whole_game_join.md:1586`: `256.1 s`), bound **`320 s`**, expected **GREEN** (`2/2`).

### Staying on Paper (forecast > 320 s, in parts) / Headset / Absent
- `tests/page.contextlost.test.ts` (3 tests, `450.4 s` at `whole_game_join.md:1586` > `320 s`): **STAYS ON PAPER** (3 tests: ~`120–160 s` each).
- `tests/page.b3635-reload.test.ts` whole (5 tests, `493.85 s` > `320 s`): **STAYS ON PAPER** (`B4837 < 1 s`, `film ~145 s`, `B4478 ~90–110 s`, `B4561 ~225 s`, `rough ~23 s`).
- `npm run budget` whole (`rough ~45 s`, `preview ~118 s`, `film ~226 s`; sum `~389 s` > `320 s`): **STAYS ON PAPER**.
- Whole `npm test` (~366 files, `4,245 s` > `320 s`): **STAYS ON PAPER**.
- `tests/engine.headset.test.ts` (headset file): **NOT READ** per B6930 (3).
- `tests/page.b6822-beforeunload-hold.test.ts`: **ABSENT ON `a5da067f6`** (existed only on put-aside scratch `67b717c94`).
