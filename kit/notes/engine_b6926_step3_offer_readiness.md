# Offer-Readiness Paper — `scratch/engine-firstload-mount-first` (`a5da067f6`)

Updated under B6944 (2). **Nothing is offered. No mend; no limit is changed.**
- Headset: UNKNOWN.
- Branch under review: `scratch/engine-firstload-mount-first` (`a5da067f6` over standing top `0743e0b4e`, NOT offered, NOT laid).
- Diff: `src/main.ts` `+2 / -0` lines (`if (mode === "live") await new Promise<void>((r) => setTimeout(r, 0));` before `preloadBakedPictures` / `prefetchGlbs`, so `mountPage()` attaches the lobby/canvas and registers `ready` before live-mode GLB/texture prefetches start).

---

## 1. MEASURED on `a5da067f6` (With Standing Top `0743e0b4e` From Papers)

- `npm run typecheck`: **PASS** (`exit 0`, `4.51 s`, B6920). Standing top `0743e0b4e`: `UNKNOWN` in our papers.
- `npm run hostcheck`: **PASS 14/14** (`38.33 s`, `firstLoad`: `4 files, 4,735,467 B (4.74 MB)` vs `25 MB` limit; `untilReady`: `52 files, 64,827,758 B (64.83 MB)` in `8.523 s`, B6920). Standing top `0743e0b4e`: FAIL (`firstLoad` `16 files, 31.11 MB` vs `25 MB`, B6899).
- `npm run measure -- site`: **PASS** (`exit 0`, `0.51 s`, `3915 files, 283.06 MB of 400 MB`; largest `assets/men/vince-head.film.glb 9.99 MB of 10 MB`; `first load 4.74 MB of 25 MB`, B6930). Standing top `0743e0b4e`: `UNKNOWN` in our papers.
- `node pipeline/look/bench/whole_game_join1/glmem.mjs --all`: **`exit 0`** (`32.65 s`, **`237.06 MB of 256 MB`**, `145` textures alive `184.32 MB`, renderbuffers `45.7 MB`, canvas `7.03 MB` stated, `hook error null`, `unknown formats none`, B6930). Standing top `0743e0b4e`: MEASURED `237.06 MB of 256 MB` (B6899).
- `npm run draws`: **`exit 0`** (`99.34 s`, 6 moments: `rest 78 draws / 178,948 tris`, `turn 79 / 178,958`, `aside 68 / 159,486`, `flight 77 / 174,538`, `cards 76 / 174,018`, `show 64 / 152,850`, B6930). Standing top `0743e0b4e`: MEASURED identical 6 moments in `101 s` (B6899).
- `tests/page.b2821.test.ts` (5 tests): **5/5 passed** in `111.05 s` on 1.5x retry (`112 s` bound, `EXIT=124` on teardown after printing `5 passed`, B6920). Standing top `0743e0b4e`: `UNKNOWN` in our papers.
- `tests/page.test.ts` whole (16 tests): **16/16 GREEN** (`112.28 s`, `exit 0`, B6926). Standing top `0743e0b4e`: `UNKNOWN` in our papers.
- `tests/page.b3531-worker.test.ts` (4 tests): **4/4 GREEN** (`119.34 s`, `exit 0`, on 1.5x retry `170 s` after hitting `113 s` bound `EXIT=124`, B6930). Standing top `0743e0b4e`: `UNKNOWN` in our papers.
- `tests/page.b4045-reloadparts.test.ts` (4 tests): **4/4 GREEN** (`261.69 s`, `exit 0`, on 1.5x retry `338 s` after hitting `225 s` bound `EXIT=124`, B6930). Standing top `0743e0b4e`: `UNKNOWN` in our papers.
- `tests/page.seatpress.test.ts` (2 tests): **2/2 GREEN** (`26.33 s`, `exit 0`, B6930). Standing top `0743e0b4e`: `UNKNOWN` in our papers.
- `tests/engine.test.ts` whole (23 tests): **23/23 GREEN** (`223.48 s`, `exit 0`, B6930). Standing top `0743e0b4e`: `UNKNOWN` in our papers (`23/23 GREEN` in `224.28 s` was on `0b9bc51d7`, B6920).
- `tests/page.settier.test.ts` (2 tests): **2/2 GREEN** (`219.55 s`, `exit 0`, B6930). Standing top `0743e0b4e`: `UNKNOWN` in our papers.
- `tests/page.contextlost.test.ts` (read part by part, 3/3 GREEN, B6944 (1); forecast `1e246a03c`; zero retries):
  - Part 1 (`holds the night while the context is lost, and goes on at the restore`): **GREEN** (`41.21 s`, `exit 0`, 0 page errors, 0 console errors). Standing top `0743e0b4e`: `UNKNOWN`.
  - Part 2 (`a loss that lasts the whole time...`): **GREEN** (`38.03 s`, `exit 0`, 0 page errors, 0 console errors). Standing top `0743e0b4e`: `UNKNOWN`.
  - Part 3 (`a loss in the middle of a hand, with money in the pot...`): **GREEN** (`56.25 s`, `exit 0`, stacks+pot 80/80/80, 0 page errors, 0 console errors). Standing top `0743e0b4e`: `UNKNOWN`.
- `tests/page.b3635-reload.test.ts` (read part by part, 3 GREEN / 2 RED on SwiftShader, B6944 (1); forecast `1e246a03c`; zero retries):
  - Part 1 (`B4837`): **GREEN** (`1.60 s`, `exit 0`). Standing top `0743e0b4e`: `UNKNOWN`.
  - Part 2 (`film: the reload of a seated page`): **RED** (`154.71 s`, `exit 1`; `Sit offered 18.59 s`, reload committed after **`66.138 s`** vs `5 s` bar on SwiftShader). Standing top `0743e0b4e`: `UNKNOWN` in our papers.
  - Part 3 (`B4478`): **GREEN** (`104.05 s`, `exit 0`; `film`: `beforeunload` ended `0.008 s`, `pagehide` ended `0.019 s`, commit `65.07 s` not judged; `rough`: `beforeunload` ended `0.006 s`, `pagehide` ended `0.015 s`, commit `4.79 s` not judged). Standing top `0743e0b4e`: `UNKNOWN`.
  - Part 4 (`B4561`): **GREEN** (`238.96 s`, `exit 0`; `film`: `110` programs linked before press, `0` first built after press, `0` relinked; `rough`: `67` programs linked before press, `0` first built after press, `2` relinked `MeshDepthMaterial` not judged). Standing top `0743e0b4e`: `UNKNOWN`.
  - Part 5 (`rough: the reload of a seated page`): **RED** (`24.64 s`, `exit 1`; `Sit offered 9.40 s`, reload committed after **`5.65 s`** vs `5 s` bar on SwiftShader).
    - All 6 standalone `rough` reload starts on `a5da067f6` (B6926, B6930, B6944): `4.92, 5.431, 5.444, 5.114, 5.468, 5.65 s` (least **`4.92 s`**, most **`5.65 s`**, **`5 of 6` over `5 s`**), called **neither MET nor NOT MET**.
    - Standing top `0743e0b4e` (from papers `325dad63f`, `1910d7a13`): cold standalone Vitest recorded as `5.13–5.51 s` (exact per-run list/count `UNKNOWN`).
    - Standing rule: **the 5 s limit stays NOT MET on software drawing and UNKNOWN on a headset.**

---

## 2. Staying on Paper Until the Lead's Word (B6944 (3))

- `npm run budget` whole (`rough ~45 s` + `preview ~118 s` + `film ~226 s` ≈ `389 s`) and its live-room change (B6926 (4)).
- Whole `npm test` (~366 files, `4,245 s`).
- `tests/engine.headset.test.ts` (**NOT READ**; headset stays `UNKNOWN`).
- Correction carried from `a8634ec00`: `tests/page.b6822-beforeunload-hold.test.ts` does not exist on `a5da067f6` (existed only on put-aside scratch `67b717c94`).

---

## 3. Standing Status

- **Not offered; not laid.** No mend; no limit is changed.
- Put-aside scratch branches remain untouched and not offered: `67b717c94`, `e705dfa18` (on this renderer the wait is moved before the offer, about 5.3 to 5.6 s of it, not removed), `57a0bd702`, `22d8ec2a0`.
- Other active scratch branch (not offered): `scratch/engine-probe-unstub` (`0b9bc51d7`).
