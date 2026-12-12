# B6969 (1)–(2) — Analysis of `35 <= 32` by File & Forecast for 3+3 Starts

- Headset: UNKNOWN. No offer; no mend; no limit changed. Neither tree is called MET by these runs.

---

## Step (1) — By File, No Start (`tests/page.contextlost.test.ts:120–173`)

### What `35` against `32` counts
- Before context loss (lines 121–124, 161): after 20 frames, the test reads `a.tick`, waits 20 frames (`frames(20)`), reads `b.tick`, and computes `aFrameBefore = (b.tick - a.tick) / 20` (game ticks per frame in live play before the loss).
- After context restore (lines 150–153, 162): the test reads `e.tick`, waits 30 frames (`frames(30)`), reads `f.tick`, and asserts:
  `expect(f.tick - e.tick).toBeLessThanOrEqual(Math.ceil(aFrameBefore * 30) + Math.ceil(aFrameBefore * 2))`
- **`35`** is `f.tick - e.tick`: game ticks advanced across the 30 frames after WebGL context restore.
- **`32`** is `Math.ceil(aFrameBefore * 30) + Math.ceil(aFrameBefore * 2)`: 30 frames at the pre-loss tick/frame rate plus 2 frames of slack (equals `32` when `b.tick - a.tick === 20`, i.e., `aFrameBefore === 1.0`: `ceil(30) + ceil(2) = 32`).

### Which change between `0743e0b4e` and `a5da067f6` moves it
- **None.** `git diff --stat 0743e0b4e..a5da067f6` is `src/main.ts` `+2 / -0` lines (`if (mode === "live") await new Promise<void>((r) => setTimeout(r, 0));` before `preloadBakedPictures` / `prefetchGlbs` during initial boot before seating). It does not touch the render loop, `dt` clamping, `contextHold`, `frames()`, or `tests/page.contextlost.test.ts`.
- Under headless Chromium software drawing (SwiftShader), per-frame duration varies slightly between the pre-loss 20-frame window and post-restore 30-frame window (~`1.0–1.2` ticks/frame), which can push `f.tick - e.tick` above `ceil(aFrameBefore * 30) + ceil(aFrameBefore * 2)` on either tree.

---

## Step (2) — Forecast for 3 Starts on `0743e0b4e` and 3 Starts on `a5da067f6`

- Command (each its own start, one at a time):
  `npx vitest run tests/page.contextlost.test.ts -t "holds the night while the context is lost"`
- Forecast per start: **`50 s`** (prior MEASURED: `38.22 s` on `0743e0b4e`, `41.21 s` on `a5da067f6`).
- Outer bound per start: **`63 s`** (`1.25 × 50 s`; one 1.5x retry = `95 s` allowed if a start ends by its bound alone with no reading).
- Expected outcome: mix of GREEN and occasional RED on line 162 on either tree depending on `b.tick - a.tick` (20 frames before loss) vs `f.tick - e.tick` (30 frames after restore). Neither tree is called MET by it.
