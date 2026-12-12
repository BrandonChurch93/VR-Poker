# B6806: Reload row paper (1) and Beforeunload Draw Hold forecast (2)

Headset: UNKNOWN.

## (1) Paper: what the reload row was written to catch, and two ways it could read the page's own unload on software drawing

The row and its 5 s limit stay as they are; the lead rules on this paper.

### The row's own words and the commit that brought it
- **File**: `tests/page.b3635-reload.test.ts` (lines 4–6).
- **Commit that brought it**: `9f0fd43b0` ("Row, red first: a seated film page reloaded takes 67.55 s to commit (B3635 (4))", Dec 8, 2026, 6:37 AM MT).
- **The row's own words**: "On each tier named below, a page that has been seated for 2 s is reloaded: the browser takes the new document (the navigation is committed) within 5 s of the reload being asked for. The seconds are printed."
- **What it was written to catch**: a seated page taking too long (`60.85 to 76.14 s` on `film` before the bar) to hand over to the new document on reload (`?sw=0`, `Cache-Control: no-store`), ruling out service-worker stalls and checking end-to-end navigation commit under 5 s. Later, `B4478 (2)` (`tests/page.b3635-reload.test.ts:382-466`) was added in the same file to measure the old page's own `beforeunload` and `pagehide` (`<= 0.25 s` each) without asking the drawer between press and reload.

### Two ways it could read the page's own unload on software drawing (reckoned by sum on our three B6786 reads)

Our three B6786 reads on `0743e0b4` (`MEASURED`):
- Read 1: `beforeunload` `233–233 ms`, `pagehide` `253–253 ms`, `commit` `5,539 ms` (`5,286 ms` post-`pagehide` SwiftShader drain).
- Read 2: `beforeunload` `116–116 ms`, `frame #49` (`5,364 ms` draw entered *after* `beforeunload`), `pagehide` `5,482–5,482 ms`, `commit` `9,112 ms` (`3,630 ms` post-`pagehide` SwiftShader drain).
- Read 3: `beforeunload` `265–265 ms`, `pagehide` `301–301 ms`, `commit` `5,548 ms` (`5,247 ms` post-`pagehide` SwiftShader drain).

1. **Way A — Time from reload ask (`0 ms`) to `pagehide` end (`tAsk -> pagehideEnd`)**:
   - Reckoned by sum on the 3 B6786 reads (`MEASURED`):
     - Read 1: **0.253 s** (drops `5.286 s` of post-`pagehide` SwiftShader drain).
     - Read 2: **5.482 s** (stays RED over 5 s because `frame #49` entered draw after `beforeunload` and blocked `pagehide`; drops `3.630 s` of post-`pagehide` SwiftShader drain).
     - Read 3: **0.301 s** (drops `5.247 s` of post-`pagehide` SwiftShader drain).
   - **What Way A would no longer catch**: any stall *after* `pagehide` and before navigation commit — including GPU/SwiftShader swap-drain hangs, WebGL context teardown deadlocks, Chromium compositor/IPC commit stalls, or HTTP server delays serving the new document.

2. **Way B — Page's own unload handler time (`beforeunload` + `pagehide` durations + dispatch gap) plus HTTP document fetch/commit, excluding software-drawing frame drain**:
   - Reckoned by sum on the 3 B6786 reads (`MEASURED` handler times + `STATED` `0.02 to 0.07 s` HTTP fetch/commit from the file head):
     - Read 1: `< 0.001 s` handlers + `0.020 s` (`beforeunload -> pagehide`) + `0.02–0.07 s` fetch = **~0.04 to 0.09 s**.
     - Read 2: `< 0.001 s` handlers + `0.02–0.07 s` fetch = **~0.02 to 0.07 s** (if `frame #49` is excluded), or **5.39 to 5.44 s** (if `frame #49` between `beforeunload` and `pagehide` is included).
     - Read 3: `< 0.001 s` handlers + `0.036 s` (`beforeunload -> pagehide`) + `0.02–0.07 s` fetch = **~0.06 to 0.11 s**.
   - **What Way B would no longer catch**: **both** post-`pagehide` GPU/SwiftShader drain stalls (e.g. `e705dfa18`'s 2-frame queue or `film`'s 61–63 s picture) **and** main-thread draw latency blocking `beforeunload` itself (such as the `112 to 263 ms` frame `#48/#47/#52` running before `beforeunload`).

## (2) Scratch trial: Beforeunload Draw Hold (`scratch/engine-beforeunload-hold`, nothing offered)

### Rule and why it is safe when a leave is called off
- **Rule name**: **Beforeunload Draw Hold** (`src/capture/api.ts` alone, branched from `0743e0b4e`).
- **Mechanism**: in `if (o.mode !== "capture")`, attach a `window` `beforeunload` listener that sets `leaving = true`, and guard the top of `loop()` with `if (firstDrawFailed || leaving) return;` so no new draw is entered once `beforeunload` has fired.
- **Resume if the leave is called off**: `leaving` is cleared back to `false` (and `before = null` so `night.engine.follow` does not catch-up jump) on:
  1. `pageshow` (BFCache restore),
  2. `visibilitychange` when `document.visibilityState === "visible"`,
  3. `focus` or `pointerdown`, or
  4. a `1,000 ms` fallback `setTimeout` when `document.visibilityState === "visible"` (cleared on `pagehide` so it never fires on a real reload, where `pagehide` arrives in `~20 to 36 ms`).
- **Why safe**: `beforeunload` tears down zero WebGL resources, scenes, or simulation state; it only pauses entry into new draws while navigation is pending. If the user cancels a leave prompt or stays on the page, drawing resumes seamlessly within `<= 1 s` (or immediately on interaction/visibility) with `before = null`.

### Forecast and bounds (pushed before coding/running; STATED)
- **One-clock trace (6 reloads, plain node, 1 fresh browser per read, bound `200 s`)**:
  - **Draws entered after `beforeunload`**: **0 on all 6 reads** (`0 of 6`, preventing any Read-2-style post-`beforeunload` draw).
  - **Commit on each of the 6 reads**: **4.80 to 5.65 s** (0 two-frame `~9 s` outliers; the single frame submitted right before `beforeunload` at the `pre-ask evaluate` boundary still drains in `~4.8 to 5.65 s`).
  - **Disk forecast**: ~0 MB net disk delta from `npm run build` overwriting `dist/` in place (root stays ~3,849 MB, well above 1,640 MB).
- **`B4478 (2)` row alone**: **GREEN** (`film` and `rough` `beforeunload` and `pagehide` each `<= 0.25 s`, `0` frames between press and reload).
- **`B4561 (2)` row alone**: **GREEN** (`film` and `rough` `0` first-built shader programs after press; `2` MeshDepthMaterial re-linked on rough, not judged).
