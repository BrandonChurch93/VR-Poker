# B6913 — Step (1) First-Load Breakdown (On Paper) & Step (2) Forecast on `scratch/engine-probe-unstub` (`0b9bc51d7`)

- Standing top: `0743e0b4e` (MEASURED `hostcheck.json` held at `out/work/hostcheck/hostcheck.json`, no extra `hostcheck` start needed).
- Trial branch (scratch only, NOT offered, NOT laid): `scratch/engine-probe-unstub` (`0b9bc51d7`, `src/capture/api.ts` `+4 / -4`, no test file changed).
- Headset: UNKNOWN. The 5 s limit stays NOT MET on software drawing and UNKNOWN on a headset.

---

## Step (1) — First Load on `0743e0b4e` (FAIL: found, not mended; no `src/` line changed)

`out/work/hostcheck/hostcheck.json` (MEASURED on `0743e0b4e`, `firstLoad.until = "button"`, `0.754 s`) records **16 files, `31,107,238 B` (`31.11 MB`)** against `budgets.site.firstLoadMb = 25 MB`.

### All 16 files of the first load, largest first (MEASURED from `hostcheck.json`)

| # | File | Bytes | MB | Needed before "Sit down" button shows? (STATED by file) |
|---:|---|---:|---:|---|
| 1 | `assets/index-C6eN8f4K.js` | 4,724,252 | 4.72 | **Yes** — main JS bundle that runs `mountPage(page)` and creates `#sit` and `#still-img`. |
| 2 | `assets/men/sal-body.rough.glb` | 4,391,100 | 4.39 | **No** — 3D model for the canvas scene; fetched synchronously by `prefetchGlbs()` at `src/main.ts:299` before `mountPage()` at `src/main.ts:486`. |
| 3 | `assets/men/vince-head.rough.glb` | 3,539,896 | 3.54 | **No** — 3D model; same synchronous `prefetchGlbs()` call at `src/main.ts:299`. |
| 4 | `assets/men/donnie-head.rough.glb` | 3,489,212 | 3.49 | **No** — 3D model; same synchronous `prefetchGlbs()` call at `src/main.ts:299`. |
| 5 | `assets/men/sal-head.rough.glb` | 3,397,200 | 3.40 | **No** — 3D model; same synchronous `prefetchGlbs()` call at `src/main.ts:299`. |
| 6 | `models/table/table_props.rough.glb` | 2,355,900 | 2.36 | **No** — 3D model; same synchronous `prefetchGlbs()` call at `src/main.ts:299`. |
| 7 | `models/hands/left-hand.rough.glb` | 1,826,140 | 1.83 | **No** — 3D model; same synchronous `prefetchGlbs()` call at `src/main.ts:299`. |
| 8 | `models/hands/right-hand.rough.glb` | 1,783,424 | 1.78 | **No** — 3D model; same synchronous `prefetchGlbs()` call at `src/main.ts:299`. |
| 9 | `assets/men/donnie-body.rough.glb` | 1,644,264 | 1.64 | **No** — 3D model; same synchronous `prefetchGlbs()` call at `src/main.ts:299`. |
| 10 | `models/table/table.rough.glb` | 1,508,532 | 1.51 | **No** — 3D model; same synchronous `prefetchGlbs()` call at `src/main.ts:299`. |
| 11 | `assets/men/vince-body.rough.glb` | 1,365,800 | 1.37 | **No** — 3D model; same synchronous `prefetchGlbs()` call at `src/main.ts:299`. |
| 12 | `models/room/room.rough.glb` | 1,064,560 | 1.06 | **No** — 3D model; same synchronous `prefetchGlbs()` call at `src/main.ts:299`. |
| 13 | `index.html` | 5,969 | 0.01 | **Yes** — root HTML document. |
| 14 | `baked/manifest.json` | 5,794 | 0.01 | **No** — 3D scene baked-texture manifest; fetched synchronously by `preloadBakedPictures()` at `src/main.ts:298` before `mountPage()`. |
| 15 | `sw.js` | 4,947 | 0.00 | **Not strictly required to paint `#sit`**, though registered by boot (`src/ui/boot.ts`) for offline/reload caching. |
| 16 | `lobby-still.json` | 248 | 0.00 | **Yes** — commit metadata verified for the lobby still (`src/ui/page/still.ts`); `lobby-still.png` (`1,628,299 B`, `1.63 MB`) is requested right after `#still-img` mounts (file #17 in `untilReady`). |

Totals (MEASURED from `hostcheck.json`):
- All 16 files: `31,107,238 B` (`31.11 MB`) vs `25 MB` (`+6.11 MB` over budget).
- The 11 `.rough.glb` files alone: `26,366,028 B` (`26.37 MB`).
- The 5 non-GLB files (`index.html`, `sw.js`, `assets/index-*.js`, `lobby-still.json`, `baked/manifest.json`): `4,741,210 B` (`4.74 MB`); excluding `baked/manifest.json`: `4,735,416 B` (`4.74 MB`); even if `lobby-still.png` (`1,628,299 B`) lands before `buttonAt`, that is `6,363,715 B` (`6.36 MB`).

### Why the 11 `.rough.glb` files land before `buttonAt` (STATED by file)
In `src/main.ts`, `const started = faceMode ? new Promise<Api>(() => {}) : start();` runs at line 370 **before** `mountPage(page)` at line 486. Inside `start()`, lines 297–300 execute synchronously before the first `await` (`await sound.prepare(...)` at line 311), calling `preloadBakedPictures(tier)` and `prefetchGlbs(tier, import.meta.env.BASE_URL)`. All 11 `fetch()` calls for `.rough.glb` are therefore dispatched before `mountPage(page)` creates `#sit` and `#still-img` and before `tools/hostcheck.mjs:94-101` (`watchForButton`'s `MutationObserver`) records `window.__hostcheckButtonAt`. (Even `src/core/CONTRACT.md:172` states `mountPage(page)` is supposed to run first.)

### Smallest change to bring first load under 25 MB (STATED, on paper only — no `src/` edit made)
In `src/main.ts` (~3–5 lines): mount the page (`mountPage(page)`) before starting 3D asset prefetches, or defer `preloadBakedPictures(tier)` and `prefetchGlbs(tier, import.meta.env.BASE_URL)` at lines 297–300 until after `mountPage(page)` has run and `watchForButton`'s `MutationObserver` microtask has recorded `buttonAt` (e.g., behind a single `setTimeout(..., 0)` / post-mount macrotask, or immediately after `await sound.prepare(...)` in live mode).
- Expected `firstLoad` after that change (STATED): `4–5` files, **`4.74–6.36 MB`** vs `25 MB` (well under budget, ~`18.6–20.3 MB` headroom), while `untilReady` (`52` files, `64.83 MB`) stays the same.
- Checks of record it would touch and cost of one read (STATED / MEASURED from prior runs):
  1. `npm run typecheck` (`tsc --noEmit`): ~`3–5 s`.
  2. `npm run hostcheck` (`tools/hostcheck.mjs`, clean `dist/` build + headless page visit; also feeds `tools/measure.mjs`): ~`42 s` (MEASURED in B6899).
  3. `tests/page.b2821.test.ts` (lobby still & boot order): ~`20–40 s` (STATED).
  4. `tests/page.test.ts` (page boot/UI/probe checks): ~`128–133 s` (MEASURED in B6848/B6867; over 75 s, requires lead's word).
  5. `tests/page.b3635-reload.test.ts` (verify seated reload timing does not regress): ~`494 s` whole file (MEASURED in B6838; over 75 s, requires lead's word).

The `hostcheck` first-load line stays **FAIL: found, not mended**.

---

## Step (2) — Forecast & Bounds on `scratch/engine-probe-unstub` (`0b9bc51d7`, no test file changed)

All four test files named in B6899 (3), one start at a time, no fixture or title changed:

1. `npx vitest run tests/engine.test.ts` (23 pure Vitest/Node unit tests, no browser)
   - Forecast: **`2–5 s`**, expected **GREEN** (uses its own literal `stubModes: ["probe", "face"]` at lines 351 & 380–386; does not import `stubModeNames` from `src/capture/api.ts`).
   - Outer bound: **`30 s`**.
2. `npx vitest run tests/main.cameras.test.ts` (2 pure Vitest/Node unit tests, no browser)
   - Forecast: **`2–4 s`**, expected **GREEN** (uses its own literal `stubModes: ["probe"]` at line 11).
   - Outer bound: **`30 s`**.
3. `npx vitest run tests/shop.gags.test.ts` (8 pure Vitest/Node unit tests, no browser)
   - Forecast: **`2–5 s`**, expected **GREEN** (uses its own literal `stubModes: ["probe", "face"]` at line 62).
   - Outer bound: **`30 s`**.
4. `tests/page.test.ts` (16 Playwright/Chromium tests)
   - Forecast: **`125–140 s`** (MEASURED `133.45 s` in B6848 on `7880a9453`, `127.59 s` in B6867 on `67b717c94`).
   - **OVER 75 s — STAYS ON PAPER, NOT RUN** per B6913 (2) & (4). (Its targeted row `tests/page.test.ts -t "mode=probe"` was already MEASURED GREEN in `4.95 s` in B6899 on `0b9bc51d7`.)
