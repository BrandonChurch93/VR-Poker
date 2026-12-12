# B6671 (4) Paper: Keeping `liveFence` Without Losing a Redraw Interval

Date: Fri Dec 11 2026, ~7:20 PM MST. Headset: UNKNOWN
Status: Paper only — no `src/` edit, no build, no run (NOT DONE). Headset: UNKNOWN
Trial context (`scratch/engine-lobby-warm` at `e705dfa18`, untouched): on this renderer the wait is moved before the offer, about 5.3 to 5.6 s of it, not removed. Headset: UNKNOWN

## Found Fault (MEASURED / STATED by file)
- MEASURED on `e705dfa18` runs 2–4 (headless Chromium, SwiftShader): the gap between Turn 3 and Turn 4 is 7,296.4 to 7,362.3 ms (~2x the 3.5–3.6 s gap of turns 4->5 and 5->6), with 0 GL draw/link/storage/buffer calls and 11 non-draw rAF callbacks (6 clustered at the ~7.3–7.6 s midpoint). Headset: UNKNOWN
- STATED by file (`src/capture/api.ts:610–614`): `loop` is invoked only from `renderer.setAnimationLoop(loop)` (rAF). When `gl.getSyncParameter(liveFence, gl.SYNC_STATUS) === gl.UNSIGNALED`, line 611 returns early without drawing and without scheduling any non-rAF re-check. Because headless Chromium/SwiftShader only delivers the next rAF callback after another ~3.5–3.7 s interval, returning early forfeits the entire interval even if `liveFence` signals shortly after the midpoint rAF. Headset: UNKNOWN

## Least Change That Keeps `liveFence` and Does Not Lose the Interval (STATED, paper only)
- Keep `liveFence` (`gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)` + `gl.flush()`) and `fenceGate` (`src/capture/fencegate.ts`) unchanged: still non-blocking, still at most 1 live frame in flight, 0 `gl.finish()` / `gl.clientWaitSync` calls, and 0 overhead on fast GPUs where `liveFence` is either absent (`fenceGate` off) or already `SIGNALED` at rAF time. Headset: UNKNOWN
- In `src/capture/api.ts` (around lines 549–566 and 610–614), add a short non-blocking timer poll when — and only when — `loop` hits an `UNSIGNALED` `liveFence`:
  1. Add two local variables next to `liveFence`: `let liveFenceTimer: ReturnType<typeof setTimeout> | null = null;` and `const clearLiveFenceTimer = () => { if (liveFenceTimer !== null) { clearTimeout(liveFenceTimer); liveFenceTimer = null; } };`. Headset: UNKNOWN
  2. Call `clearLiveFenceTimer()` on context loss (line 560), on headset session entry (line 569), on teardown (`renderer.setAnimationLoop(null)`, line 707), and whenever `loop` sees `liveFence` is `SIGNALED` (lines 612–613). Headset: UNKNOWN
  3. At line 611, when `gl.getSyncParameter(liveFence, gl.SYNC_STATUS) === gl.UNSIGNALED`: instead of merely returning, if `liveFenceTimer === null`, start a 16 ms non-blocking `setTimeout` poll (matching `armLobbyFence`'s 16 ms cadence, with a bounded fallback such as 15,000 ms that clears `liveFence` if never signalled). On each timer tick: if context is lost, `compiling`, `firstDrawFailed`, `headset` presenting, or `!liveFence`, stop and clear `liveFenceTimer`; if `gl.getSyncParameter(liveFence, gl.SYNC_STATUS) === gl.SIGNALED`, clear `liveFenceTimer`, delete `liveFence`, set `liveFence = null`, and immediately invoke `loop(performance.now())` so the frame draws right after the fence signals rather than waiting for the next ~3.5 s rAF. Headset: UNKNOWN
  4. Size of change: ~22–26 lines added inside `createStage` in `src/capture/api.ts`, 0 public API changes, 0 changes to `fenceGate`. Headset: UNKNOWN

## Files Touched and Ownership (STATED per `kit/05-ARCHITECTURE.md`)
- `src/capture/api.ts` — owner: engine (`src/capture/`, build team per `kit/05-ARCHITECTURE.md`). Headset: UNKNOWN
- Non-engine files touched: none (0 lines). Headset: UNKNOWN

## Forecast of the Turn 3 -> Turn 4 Gap With This Change (STATED / UNKNOWN)
- Because the B6628 counting wrap did not log the exact millisecond `liveFence` transitioned to `SIGNALED` inside the 7.3 s gap, the split between (a) rAF-interval alignment slack after `liveFence` signals and (b) actual SwiftShader rasterization time for Turn 3 is UNKNOWN until measured. Headset: UNKNOWN
- Case A (rAF miss right before `liveFence` signals — most likely): if `liveFence` signals shortly after the ~7.3–7.6 s midpoint rAF burst, the 16 ms timer catches it within <= 16 ms and draws Turn 4 immediately, reducing the Turn 3 -> Turn 4 gap from `7,296–7,362 ms` to `~3,600–3,900 ms` (one normal software-renderer interval, matching turns 4->5 and 5->6). Headset: UNKNOWN
- Case B (2-frame SwiftShader backlog still rasterizing past the midpoint): if `liveFence` remains `UNSIGNALED` for a substantial portion of the second ~3.5 s window, the timer still keeps `liveFence` respected (never submitting a second in-flight frame) and eliminates any trailing rAF-alignment wait after `liveFence` signals, landing the gap at `actual_signal_time + <= 16 ms` (between `~3,600 ms` and `~7,300 ms`). Headset: UNKNOWN
- In both cases, post-offer counts in turns 1–6 remain `firstLinks = 0`, `firstTexStorage = 0`, `firstBuffersMade = 0`, and `fence.signalledBeforeOffer = true` (`reason = "signalled"`). Headset: UNKNOWN

## Explicitly NOT DONE
- Code edit to `src/capture/api.ts`: NOT DONE (paper only per B6671 (4)). Headset: UNKNOWN
- Build, typecheck, unit tests, counting-wrap run, and still check for this change: NOT DONE (paper only per B6671 (4)). Headset: UNKNOWN
- Headset test: NOT DONE (Headset: UNKNOWN). Headset: UNKNOWN
