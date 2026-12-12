# B6786: Forecast & 150 s bound for one-clock 3-reload trace on `0743e0b4`, plus film paper addendum

Headset: UNKNOWN.

## Step (1) Forecast and bound (pushed before run)

- Setup: one plain `node` process (`/tmp/b6786_trace.mjs`, no test file, no `src/` line) running **3 reloads** of the rough tier against the standing top `0743e0b4e5e8`'s already-built `dist/` (1 fresh browser process per read).
- One clock: `Date.now()` in ms on the same machine across Node and the page, referenced to `tAsk = 0 ms` when `page.reload({ waitUntil: "commit" })` is called.
- Per read, prints:
  - `reload ask` (`0 ms`),
  - start, end, and length in ms of every `requestAnimationFrame` callback from the last one before the ask through `pagehide` (with `drawEntered` marked at first WebGL draw/clear entry inside the frame, not at `fenceSync`),
  - `beforeunload` (start and end ms),
  - `pagehide` (start and end ms),
  - `framesFromBeforeunload` (count of rAFs begun after `beforeunload` fires),
  - `commit` (ms from `tAsk`).
- Process bound: **150 s** for all 3 reloads combined (~70 s expected).
- Disk forecast: ~0 MB net disk delta (root stays ~3,849 MB, well above the 1,640 MB start floor).
- Forecast (STATED):
  - **Seconds of the commit that stand BEFORE `beforeunload` fires**: **0.005 to 0.050 s** (`5 to 50 ms`, i.e., `< 0.1 s`), matching `B4478 (2) rough`'s measured `beforeunload` of `0.005 to 0.010 s`.
  - **Seconds of the commit that stand AFTER `pagehide` ends**: **~4.9 to 5.5 s** (the GPU/SwiftShader process finishing the software-drawn rough frame(s) already submitted before `pagehide`).
  - **`framesFromBeforeunload`**: **0** on all 3 reads.

## Step (3) Film paper addendum (two lines, paper only, no `src/` line)

1. What may run between two yielded passes of one picture: the game's step/tick, input events (`#sit`, `press`, `mouse`), audio/sound triggers, and UI/resize handlers — so **one picture could mix two states** (e.g., pass 1 drawing tick \(N\) and pass 9 drawing tick \(N+1\)) unless the sampler freezes/snapshots world state or blocks stepping across the 16 passes.
2. Status of the film-look claim: the claim of no change to the film look is a **STATED forecast** only until two stills' bytes are compared (`diff_px = 0`) between synchronous 16-pass accumulation and yielded 16-pass accumulation with state frozen across passes.
