# B6838 (2)-(3): One-page draft of what an offer would be (NOT OFFERED) and remaining check-of-record audit

Headset: UNKNOWN. Status: **NOT OFFERED** (on `origin/scratch/engine-beforeunload-hold` at `7880a9453`, branched from `0743e0b4e`).

## Files and lines changed against `0743e0b4` (`git diff --stat 0743e0b4e..7880a9453`)
- `src/capture/api.ts` (+38 / -1 lines, lines 489–529): adds **Beforeunload Draw Hold** inside `if (o.mode !== "capture")`: sets `leaving = true` on `window` `beforeunload`, returns early at the top of `loop()` (`if (firstDrawFailed || leaving) return;`), clears the fallback timer on `pagehide`, and resumes drawing with `before = null` on `pageshow`, `focus`, `pointerdown`, `visibilitychange` (when visible), or a `1,000 ms` fallback timer (when visible).
- `tests/page.b6822-beforeunload-hold.test.ts` (+225 lines, new file): 2-row check proving (1) 0 draws entered between `beforeunload` and `pagehide` on a real reload (red first on `0743e0b4e`, green on `7880a9453`), and (2) drawing resumes within `1.2 s` with `0` catch-up ticks after a called-off leave.
- Total: 2 files changed, 263 insertions(+), 1 deletion(-). No existing test of record touched; the 5 s reload limit stays.

## Checks of record run on the trial `7880a9453` (MEASURED, one process at a time, software drawing under SwiftShader)
- `tests/page.b3635-reload.test.ts` (whole, alone, `493.85 s` within `613 s` bound): **4 passed | 1 failed** (`B4837` GREEN `0.15 s`; `film` reload RED by name at `60.84 s`, `145.31 s`; `B4478 (2)` GREEN `98.41 s`, `beforeunload`/`pagehide` `0.004–0.015 s`; `B4561 (2)` GREEN `225.29 s`, `0` first-built; `rough` reload GREEN at **`4.87 s`**, `23.09 s`).
- `tests/core.contexthold.test.ts`: **5/5 GREEN** (`0.26 s`).
- `tests/page.b5071-heldframe.test.ts`: **3/3 GREEN** (`47.68 s`).
- `tests/page.contextlost.test.ts`: **3/3 GREEN** (`82.81 s`).
- `tests/page.firstframe.test.ts`: **9/9 GREEN** (`442.56 s`; rough & film stills byte-equal; `B2806` `0/600` fast, `9/9` slow, `0` emulated Quest 3; `B2931` close `3,807 ms`).
- `tests/page.b4797-uploads.test.ts`: **2/2 GREEN** (`360.59 s`; `0` duplicate uploads, `0` held frames).
- New scratch row `tests/page.b6822-beforeunload-hold.test.ts`: **2/2 RED first** on `0743e0b4e` (`56.46 s`), **2/2 GREEN** on `7880a9453` (`53.58 s`; `drawsBetween = 0`, `resumedMs = 1,024 ms`, `deltaTicks = 0`).
- Side-by-side 6-reload one-clock trace (`0905d6706`, identical `src/capture/api.ts`, vs parent `0743e0b4e`): `0/6` post-`beforeunload` draws and `0/6` near-9 s commits (`5.024–5.608 s`, `pagehide 166–271 ms`) vs parent `6/6` post-`beforeunload` draws and `6/6` near-9 s commits (`8.784–9.306 s`, `pagehide 452–5,286 ms`).

## Plain-words player effect on a called-off leave
- If a player starts to leave or reload the page and cancels it (for example, cancelling a leave prompt or aborting navigation), the picture holds still for **at most ~1 s** (or resumes immediately as soon as the player clicks/taps, focuses the window, switches back to the tab, or BFCache restores the page). When drawing resumes, the table picks up smoothly from the exact tick it paused on — no time-skip or card jump.

## What the hold does to sound and to a headset session (by file)
- **Sound** (`src/capture/api.ts:521-529`, `src/main.ts:153, 171, 365`, `src/sound/index.ts`): `leaving = true` returns before `night.engine.follow()`, so no new game ticks advance and no new game-triggered sound cues fire during the ~1 s hold; already-playing `AudioContext` beds/lines are not suspended or cut by `beforeunload` (`viewer.dispose()` runs on `pagehide` only). On resume (`before = null`), there is no catch-up burst of cues. Live hardware audio output: **UNKNOWN** (not heard on a real audio device).
- **Headset session** (`src/capture/api.ts:491-546`): desktop and WebXR share `loop`. If `beforeunload` fires while an XR session is active, `if (firstDrawFailed || leaving) return;` skips `session.frame` and `drawHeadset` until `leaving` clears (`<= 1 s` or resume event). Whether a real headset browser fires `beforeunload` mid-XR session and what its compositor shows during a <= 1 s skip: **UNKNOWN** (Headset: UNKNOWN).

## Whether the new row file would go with an offer, and with which words
- **Yes**, `tests/page.b6822-beforeunload-hold.test.ts` would go with the offer as a new check of record (added to the browser test list, leaving `tests/page.b3635-reload.test.ts` and its 5 s limit untouched), worded: *"Beforeunload Draw Hold: (1) on a real reload of a seated rough page, 0 WebGL draws are entered between beforeunload and pagehide; (2) after a called-off leave with the page still visible, drawing resumes within 1.2 s with 0 catch-up ticks of the world's clock."*

## What stays NOT READ by name
- The whole test suite (`npm test` / full `tests/` run).
- `tests/page.test.ts` (reads `failedStart` / draw-loop stop via `renderer.setAnimationLoop(null)`).
- `tests/engine.headset.test.ts` (reads emulated headset start/end and `stand()`).
- `npm run hostcheck`, `npm run budget`, `npm run draws`, and `tests/page.seatpress.test.ts` on `7880a9453`.
- Any hardware GPU card (Tesla T4 or other), headed desktop browser, live hardware audio output, and any real headset (`Headset: UNKNOWN`).

## (3) Other checks of record reading `beforeunload`, `pagehide`, or the draw loop's stop (not among the 6 named in B6822)
- `beforeunload`: **none** outside `tests/page.b3635-reload.test.ts` (and scratch `tests/page.b6822-beforeunload-hold.test.ts`).
- `pagehide`: **none** outside `tests/page.b3635-reload.test.ts` (and scratch `tests/page.b6822-beforeunload-hold.test.ts`).
- Draw loop's stop (`firstDrawFailed` -> `renderer.setAnimationLoop(null)` / `failedStart` / `stand()`):
  1. `tests/page.test.ts` (lines 369–376, 639–643, 681–685: `failedStart` when first draw fails or context loss before frame 0 expires).
  2. `tests/engine.headset.test.ts` (emulated headset session end stopping XR frames and calling `stand()`).
