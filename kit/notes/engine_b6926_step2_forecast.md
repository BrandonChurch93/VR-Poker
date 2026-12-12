# B6926 — Step (2) Forecast: `rough` Reload on `scratch/engine-firstload-mount-first` (`a5da067f6`)

- Branch: `scratch/engine-firstload-mount-first` (`a5da067f6` over `0743e0b4e`, `src/main.ts` `+2 / -0`, NOT offered, NOT laid).
- Tool named in `1910d7a13` item 1: `npx vitest run tests/page.b3635-reload.test.ts -t "rough: the reload"`.
- Prior wall-time forecast in our papers (`kit/notes/engine_b6848_step_a_forecast.md` & `1910d7a13`): **`30 s`** per start (`~23–30 s`, ≤ `120 s` per B6926 (2)).
- Outer bound (`1.25 × 30 s`): **`38 s`** (`timeout 38`), one start at a time.
- Expected committed-time per start: **`4.85 to 5.55 s`** (straddling the `5.00 s` bar on SwiftShader; the 5 s limit stays NOT MET on software drawing and UNKNOWN on a headset).

## Cold vs Warm Note
1. **Start 1 (cold standalone):** `timeout 38 npx vitest run tests/page.b3635-reload.test.ts -t "rough: the reload"` (fresh Chromium process, cold OS/process state; forecast `30 s`, bound `38 s`).
2. **Start 2 (warm back-to-back standalone):** `timeout 38 npx vitest run tests/page.b3635-reload.test.ts -t "rough: the reload"` (immediately following Start 1 with warm OS/disk cache, still a fresh Chromium process; forecast `30 s`, bound `38 s`).
- Note (STATED by file: `tests/page.b3635-reload.test.ts:340-368,620-628`): a **same-Chromium-process warm read** (where `rough` runs 5th inside the same `browser` instance after `film`/`B4478`/`B4561`) has no standalone ≤ `120 s` path without editing the test file (`B4478` + `rough` is `~115–135 s`, `film` + `rough` is `~168 s`, whole file is `~494 s`), so same-process warm stays on paper.
