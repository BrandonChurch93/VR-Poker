# B6677 (3): Switch-gated `liveFence` timer trial — words, forecast, and by-file guards

Branch: `scratch/engine-livefence-timer` (cut from `e705dfa18`; `scratch/engine-lobby-warm` stays untouched at `e705dfa18`). Headset: UNKNOWN
Context: On the `e705dfa18` trial, on this renderer the wait is moved before the offer, about 5.3 to 5.6 s of it, not removed. Headset: UNKNOWN

## 1. The edit's words (single file: `src/capture/api.ts`)

- File touched: `src/capture/api.ts` only (owner: engine `src/capture/`, build team per `kit/05-ARCHITECTURE.md`); 0 non-engine files touched. Headset: UNKNOWN
- Switch: `liveFenceTimerOn` is read once in `createStage` from URL query `?liveFenceTimer=1` (default `false` / OFF when omitted or `0`). Headset: UNKNOWN
- State added in `createStage` (`src/capture/api.ts`): `liveFenceTimer` (active timeout handle), `clearLiveFenceTimer()` (clears any pending timeout and resets active poll tracking), `liveFenceLog` (ring/array of `{ armedAtMs, firstUnsignaledAtMs, signalledAtMs, polls, mode, drew, byRaf }` entries), and read-only `api.liveFenceLog()`. Headset: UNKNOWN
- When `loop` (`src/capture/api.ts`, inside `if (o.mode !== "capture")`) hits `liveFence` with `gl.getSyncParameter(liveFence, gl.SYNC_STATUS) === gl.UNSIGNALED` (guarded by `!frozenIdle && !stepped && !o.continuousIdle && !o.syncLiveFrames && !headset`): Headset: UNKNOWN
  - Switch OFF (`liveFenceTimerOn === false`): arms a single non-blocking 16 ms `setTimeout` observer (bounded at 15,000 ms) that polls `gl.getSyncParameter(liveFence, gl.SYNC_STATUS)` and logs `signalledAtMs` when it first reads `gl.SIGNALED`, without deleting `liveFence` and without calling `loop()`. Draw behavior is unchanged. Headset: UNKNOWN
  - Switch ON (`liveFenceTimerOn === true`): arms the same non-blocking 16 ms `setTimeout` poll (bounded at 15,000 ms); as soon as `SYNC_STATUS === gl.SIGNALED`, it clears the timer, logs the entry with `drew: true`, deletes `liveFence` (`gl.deleteSync(liveFence); liveFence = null`), and immediately invokes `loop(performance.now())`. Headset: UNKNOWN
- Zero `gl.finish()` or `gl.clientWaitSync` calls are added; `liveFence` (`gl.fenceSync` + `gl.flush`) and `fenceGate` (`src/capture/fencegate.ts`) are unchanged. Headset: UNKNOWN

## 2. By-file guards: still-by-step prints and headset session start

- Cannot arm where a still is drawn by `step()` for a print (`src/capture/api.ts`): Headset: UNKNOWN
  - In `o.mode === "capture"` (`src/capture/api.ts:543`), the entire `if (o.mode !== "capture")` block (`loop`, `liveFence`, `fenceGate`, `liveFenceTimer`) is never created and `renderer.setAnimationLoop(loop)` is never called. Headset: UNKNOWN
  - `api.still()` (`src/capture/api.ts:869`) and `api.frame()` (`src/capture/api.ts:852`) call `draw(...)` directly outside `loop` and never touch `liveFence` or `liveFenceTimer`; `api.still()` also calls `clearLiveFenceTimer()`. Headset: UNKNOWN
  - `api.step()` (`src/capture/api.ts:901`) sets `stepped = true` and calls `clearLiveFenceTimer()`. Inside `loop`, both `liveFence` polling and timer arming require `!stepped`, so even in non-capture mode once `step()` is called for a print, the timer cannot arm. Headset: UNKNOWN
- Cleared at a headset session's start (`src/capture/api.ts`): Headset: UNKNOWN
  - `api.headset.start()` (`src/capture/api.ts:962–998`) calls `clearLiveFenceTimer()` (and deletes/nulls any pending flat-screen `liveFence`) before setting `headset = started` alongside `sampler.releaseTargets()`. Headset: UNKNOWN
  - Inside `loop` (`src/capture/api.ts:567–569`), whenever `headset` or `session` is truthy, `clearLiveFenceTimer()` is called immediately. Headset: UNKNOWN
  - `clearLiveFenceTimer()` is also called on `webglcontextlost`, `contextHold.lost()`, `compiling`, `firstDrawFailed`, and `api.stand()`. Headset: UNKNOWN

## 3. Forecast with expected Case A / Case B split given joiner's (1)

- Joiner's (1) baseline on software drawing (`0743e0b4`, `1c362c848` on `agent/whole-game`): every drawn picture pays `~3.84 s` (`3,836.7–3,840.9 ms` at 0 links) in one browser drawing-process swap + read-back task. Headset: UNKNOWN
- On `e705dfa18` (where on this renderer the wait is moved before the offer, about 5.3 to 5.6 s of it, not removed), `T1` and `T2` are submitted back-to-back (`1–6 ms` apart), `T3` runs after one `~3.5–3.7 s` swap, and `T3 -> T4` measures `7,296–7,362 ms` with a 6-rAF cluster at the `~7.3–7.6 s` midpoint (`+3.6–3.8 s` after `T3`). Headset: UNKNOWN
- Expected split between Case A and Case B given (1): Headset: UNKNOWN
  - **Case B expected (~70–80% likely)**: because `T1` and `T2` are both submitted before `liveFence` holds the loop, `T3` queues a second software swap behind `T2` in the GPU process; at the `~7.3–7.6 s` midpoint rAF (`+~3.7 s` after `T3`), `T2`'s swap has just finished while `T3`'s own `~3.5–3.8 s` swap is still running, so `liveFence` remains genuinely `UNSIGNALED` until roughly `~10.5–11.1 s`. Under Case B, Switch OFF will log `signalledAtMs` near `~10.5–11.1 s`, and Switch ON will trim only trailing rAF-alignment slack (yielding `T3 -> T4` around `~6,900–7,300 ms`). Headset: UNKNOWN
  - **Case A possible (~20–30% likely)**: if `T2`'s swap had already completed before `T3` started and `T3`'s own `~3.84 s` swap finishes just tens of ms after the `~7.3–7.6 s` midpoint rAF, Switch OFF will log `signalledAtMs` shortly after `~7.3–7.6 s`, and Switch ON will catch it within `<= 16 ms` and drop `T3 -> T4` from `~7.3 s` to `~3.6–3.9 s`. Headset: UNKNOWN
- Post-offer turns 1–6 counts stay `firstLinks = 0`, `firstTexStorage = 0`, `firstBuffersMade = 0`; offer time stays `~21.7–21.9 s` (unchanged); rough still at rest vs `e705dfa18`: `0` differing pixels (`diff_px = 0`). Headset: UNKNOWN
