# B6920 — Step (1) Forecast: Mount Page Before Prefetches (`src/main.ts` Alone, Scratch Trial)

- Standing top: `0743e0b4e`.
- Scratch trial branch (from `0743e0b4e`, NOT offered, NOT laid): `scratch/engine-firstload-mount-first`.
- Change (`src/main.ts` alone, +2 lines): in `start()`, before `preloadBakedPictures(tier)` and `prefetchGlbs(tier, import.meta.env.BASE_URL)` (lines 297–300), yield one macrotask in live mode (`if (mode === "live") await new Promise<void>((r) => setTimeout(r, 0));`) so `mountPage(page)` at line 486 runs synchronously first and `tools/hostcheck.mjs`'s `MutationObserver` records `window.__hostcheckButtonAt` before the 11 `.rough.glb` and `baked/manifest.json` fetches start.
- No check of record is changed. If any check turns red, report which and stop.
- Headset: UNKNOWN. The 5 s limit stays NOT MET on software drawing and UNKNOWN on a headset.

## Forecast & Bounds (each its own start, ≤ 75 s)

1. `npm run typecheck` (`tsc --noEmit`)
   - Forecast: `3–6 s`, expected **GREEN** (`exit 0`).
   - Outer bound: **`30 s`**.
2. `npm run hostcheck` (`node tools/hostcheck.mjs`, clean `dist/` build + headless page visit)
   - Forecast: `40–50 s` (MEASURED ~`42 s` on `0743e0b4e` in B6899), expected **PASS 14/14** (`exit 0`), with:
     - `firstLoad` dropping from `16 files, 31,107,238 B (31.11 MB)` to `~4–5 files, ~4.74–6.36 MB` (under `budgets.site.firstLoadMb = 25 MB`).
     - `untilReady` staying `~52 files, ~64.83 MB` (~`8.9 s`).
   - Outer bound: **`75 s`**.
3. `npx vitest run tests/page.b2821.test.ts` (5 tests)
   - Forecast: `20–45 s`, expected **GREEN** (`5/5`, `exit 0`).
   - Outer bound: **`75 s`**.
