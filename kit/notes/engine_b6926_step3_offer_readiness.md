# Offer-Readiness Paper — `scratch/engine-firstload-mount-first` (`a5da067f6`)

Updated under B6930 (5). **Nothing is offered. No mend; no limit is changed.**
- Headset: UNKNOWN.
- Branch under review: `scratch/engine-firstload-mount-first` (`a5da067f6` over standing top `0743e0b4e`, NOT offered, NOT laid).
- Diff: `src/main.ts` `+2 / -0` lines (`if (mode === "live") await new Promise<void>((r) => setTimeout(r, 0));` before `preloadBakedPictures` / `prefetchGlbs`, so `mountPage()` attaches the lobby/canvas and registers `ready` before the live-mode GLB/texture prefetches start).

---

## 1. MEASURED on `a5da067f6`

- `npm run typecheck`: **PASS** (`exit 0`, `4.51 s`, B6920).
- `npm run hostcheck`: **PASS 14/14** (`38.33 s`, `firstLoad`: `4 files, 4,735,467 B (4.74 MB)` vs `25 MB` limit; `untilReady`: `52 files, 64,827,758 B (64.83 MB)` in `8.523 s`, B6920).
- `npm run measure -- site`: **PASS** (`exit 0`, `0.51 s`, `3915 files, 283.06 MB of 400 MB`; largest `assets/men/vince-head.film.glb 9.99 MB of 10 MB`; `first load 4.74 MB of 25 MB`, B6930).
- `node pipeline/look/bench/whole_game_join1/glmem.mjs --all`: **`exit 0`** (`32.65 s`, **`237.06 MB of 256 MB`**, `145` textures alive `184.32 MB`, renderbuffers `45.7 MB`, canvas `7.03 MB` stated, `hook error null`, `unknown formats none` — matches `0743e0b4e`, B6930).
- `npm run draws`: **`exit 0`** (`99.34 s`, 6 moments: `rest 78 draws / 178,948 tris`, `turn 79 / 178,958`, `aside 68 / 159,486`, `flight 77 / 174,538`, `cards 76 / 174,018`, `show 64 / 152,850` — matches `0743e0b4e`, B6930).
- `tests/page.b2821.test.ts` (5 tests): **5/5 passed** in `111.05 s` on 1.5x retry (`112 s` bound, `EXIT=124` on teardown after printing `5 passed`, B6920).
- `tests/page.test.ts` whole (16 tests): **16/16 GREEN** (`112.28 s`, `exit 0`, B6926).
- `tests/page.b3531-worker.test.ts` (4 tests): **4/4 GREEN** (`119.34 s`, `exit 0`, on 1.5x retry `170 s` after hitting `113 s` bound `EXIT=124`, B6930).
- `tests/page.b4045-reloadparts.test.ts` (4 tests): **4/4 GREEN** (`261.69 s`, `exit 0`, on 1.5x retry `338 s` after hitting `225 s` bound `EXIT=124`, B6930).
- `tests/page.seatpress.test.ts` (2 tests): **2/2 GREEN** (`26.33 s`, `exit 0`, B6930).
- `tests/engine.test.ts` whole (23 tests): **23/23 GREEN** (`223.48 s`, `exit 0`, B6930).
- `tests/page.settier.test.ts` (2 tests): **2/2 GREEN** (`219.55 s`, `exit 0`, B6930).
- Standalone `rough` reload (`tests/page.b3635-reload.test.ts -t "rough"`): **5 starts on `a5da067f6`**: `4.92 s` (GREEN), `5.431 s` (RED), `5.444 s` (RED), `5.114 s` (RED), `5.468 s` (RED) — least **`4.92 s`**, most **`5.468 s`**, **`4 of 5` over `5 s`**, called **neither MET nor NOT MET**.
  - Baseline before the trial (from papers only, no start, B6930 (2)): on `0743e0b4`, cold standalone Vitest recorded as `5.13–5.51 s` (`325dad63f`, `1910d7a13`; exact per-run count on `0743e0b4` UNKNOWN); on `7880a9453` (B6848), 5 standalone starts MEASURED `5.085, 5.578, 4.90, 5.257, 5.326 s` (`4 of 5` over `5 s`).
  - Standing rule: **the 5 s limit stays NOT MET on software drawing and UNKNOWN on a headset.**

---

## 2. Unread — Staying on Paper (Forecast > 320 s, in Parts) / Headset / Absent

- `tests/page.contextlost.test.ts` (3 tests, `450.4 s` at `kit/notes/whole_game_join.md:1586` > `320 s`): **STAYS ON PAPER IN PARTS** (~`120–160 s` per test).
- `tests/page.b3635-reload.test.ts` whole (5 tests, `493.85 s` > `320 s`): **STAYS ON PAPER IN PARTS** (`B4837 < 1 s`, `film ~145 s`, `B4478 ~90–110 s`, `B4561 ~225 s`, `rough ~23 s`).
- `npm run budget` whole (`rough ~45 s` + `preview ~118 s` + `film ~226 s` ≈ `389 s` > `320 s`): **STAYS ON PAPER IN PARTS**; live-room `budget` change stays on paper per B6926 (4) and B6930 (4).
- Whole `npm test` (~366 files, `4,245 s` > `320 s`): **STAYS ON PAPER**.
- `tests/engine.headset.test.ts`: **NOT READ** (headset file, per B6930 (3)).
- Correction from `55ea0252a`: `tests/page.b6822-beforeunload-hold.test.ts` does **not** exist on `a5da067f6` (it existed only on put-aside scratch `67b717c94`).

---

## 3. Standing Status & Open Items

- **Not offered; not laid.** No mend; no limit is changed.
- Put-aside scratch branches remain untouched and not offered: `67b717c94`, `e705dfa18` (on this renderer the wait is moved before the offer, about 5.3 to 5.6 s of it, not removed), `57a0bd702`, `22d8ec2a0`.
- Other active scratch branch (not offered): `scratch/engine-probe-unstub` (`0b9bc51d7`).
