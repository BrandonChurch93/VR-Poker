# B6920 — Step (2) Forecast: `tests/engine.test.ts` Whole on `scratch/engine-probe-unstub` (`0b9bc51d7`)

- Branch: `scratch/engine-probe-unstub` (`0b9bc51d7` over `0743e0b4e`, `src/capture/api.ts` `+4 / -4`, no test file changed; scratch only, NOT offered, NOT laid).
- Earlier whole-file print in repo papers: `kit/notes/whole_game_join.md:307` records `tests/engine.test.ts` at **`269.4 s`** on tree `693dee37e452` (and **`266.4 s`** on tree `25262a5e`).
- Forecast: **`269.4 s`**, expected **GREEN** (`23/23`, `exit 0`; by file, lines 351 and 380–386 use a literal `stubModes: ["probe", "face"]` fixture and do not import `stubModeNames` from `src/capture/api.ts`).
- Outer bound (1.25 × forecast, ≤ 400 s per B6920 (2)): **`337 s`** (`1.25 × 269.4 = 336.75 s`).
- Command: `timeout 337 npx vitest run tests/engine.test.ts` (one start, alone).
