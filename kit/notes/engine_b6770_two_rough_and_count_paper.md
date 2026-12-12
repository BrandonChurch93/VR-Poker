# B6770: Run 3 record, two-rough warm-up forecast, drawn-picture count proposal, and film reload breakdown

Headset: UNKNOWN.

## 1. Whole-file reads on `0743e0b4` (status and wording)

- MEASURED (one machine, one commit `0743e0b4`, one `dist/`, software drawing under SwiftShader):
  - Read alone (`B6744` Ten 3): rough reload was over the 5 s bar in **10 of 10** reads (`5.13 to 5.51 s`, median `5.35 s`).
  - Read last in `tests/page.b3635-reload.test.ts` (`B6755` Runs 1–2 and `B6770` Run 3): rough reload was under the 5 s bar in **3 of 3** reads:
    - Run 1 (`487.67 s` total): `rough` GREEN at `4.88 s` (`Sit offered 8.64 s`), `film` RED at `61.03 s` (`Sit offered 16.06 s`), `B4837` / `B4478 (2)` / `B4561 (2)` GREEN.
    - Run 2 (`491.25 s` total): `rough` GREEN at `4.60 s` (`Sit offered 8.59 s`), `film` RED at `63.09 s` (`Sit offered 16.08 s`), `B4837` / `B4478 (2)` / `B4561 (2)` GREEN.
    - Run 3 (`488.64 s` total): `rough` GREEN at `4.74 s` (`Sit offered 8.48 s`), `film` RED at `61.70 s` (`Sit offered 16.13 s`), `B4837` / `B4478 (2)` / `B4561 (2)` GREEN.
- STATED (not measured as causal proof): that the order is the cause, and that warm caches (OS page cache for `dist/`, Chromium GPU-process / ANGLE / SwiftShader shader-binary and rasterizer caches shared across `browser.newContext()` in one `browser` process) are how. Three whole-file reads are few, `4.88 s` stands `0.12 s` under the 5 s limit, and the whole-suite reader has the same row green 58 of 64.

## 2. Forecast for B6770 (2): two rough reload reads in one browser process

- Setup: run the exact steps of `tests/page.b3635-reload.test.ts:340-368` (`read("rough")`) twice in sequence inside one `browser` process and one `http.Server` (`dist/` built from `0743e0b4`) with nothing else before it, via a temporary script outside the repo (`/tmp/b6770_two_rough.mjs`, zero lines changed in `src/` or `tests/`). Read 1 (`context 1`) is the warm-up; Read 2 (`context 2`) runs immediately after in a fresh `browser.newContext()` of the same `browser`.
- Process bound: **180 s** total for the single process (both reads combined; each rough read takes ~23–25 s, ~50 s expected). If the process passes 180 s, it is cut and reported.
- Forecast (STATED):
  - Read 1 (cold warm-up): **5.10 to 5.55 s** (over the 5 s bar, matching the 10 standalone reads of `5.13 to 5.51 s`).
  - Read 2 (second read in the same browser process): **4.40 to 4.95 s** (under the 5 s bar, ~0.4 to 0.8 s faster than Read 1), because Read 1 warms the OS page cache for `dist/` and Chromium's in-process ANGLE / SwiftShader shader-binary and rasterizer caches for rough's 67 programs.
- What we will say if Read 2 is over 5 s (STATED):
  - That a single prior rough reload inside the same browser process is **not** enough to reproduce the whole-file drop under 5 s. Either the heavier preceding rows (`film` reload, `B4478 (2)`, `B4561 (2)` running 6–8 seated frames) warm additional browser/SwiftShader/OS state beyond one rough context, or the cold-vs-warm split is not driven by single-rough cache warm-up and its mechanism remains **UNKNOWN**.

## 3. Paper proposal for (d): counting drawn pictures in place of seconds of software drawing (NOT a change; 5 s limit stays)

No test file is written and no test of record is changed. The 5 s reload limit stands as written.

### What the count reads
- Two numbers per reload read, both taken strictly around the reload window on software drawing:
  1. **`queuedPictures` (drawn pictures in work / queued across the reload)**: how many WebGL frames have been submitted to the drawer and have not yet finished swapping when `page.reload({ waitUntil: "commit" })` is requested (plus any frame begun between the reload ask and `pagehide`).
  2. **`swapMultiple` (commit duration expressed in units of one drawn picture)**: `commitMs / singleSwapMs`, where `singleSwapMs` is the page's own measured duration of one steady-state drawn picture on the same browser instance (or equivalently, the time between consecutive seated frames).

### From which of the page's own numbers
- Already exposed on the page without changing `src/`:
  - `window.vrPoker.seated()` (`src/capture/api.ts:946`): confirms the `#sit` press was taken.
  - `window.vrPoker.info().game.tick` and `window.vrPoker.info().game.startTick` (`src/capture/api.ts:659`): exact simulation tick progression (0 ticks advanced before `#sit`; increments once per drawn seated frame).
  - `window.vrPoker.info().renderer` (`src/capture/api.ts:700`): identifies software drawing (`SwiftShader`) vs hardware GPU.
  - `window.vrPoker.stats()` (`src/capture/api.ts:987`): last drawn frame's `calls`, `triangles`, `samples` (`4` on `rough`, `16` on `film`).
  - The test's own `addInitScript` wrappers (already proven in `B4478 (2)` at `tests/page.b3635-reload.test.ts:404-429`):
    - `requestAnimationFrame` callback counter (`frames` before `#sit`, `frames` between `#sit` and `reload`, `frames` between `reload` and `pagehide`), and
    - WebGL2 `gl.fenceSync` / `gl.getSyncParameter` (or `gl.finish` / `gl.flush` / `WebGL2RenderingContext.prototype.drawElements` per-frame submit timestamps) to count how many frames were submitted whose `fenceSync` has not yet returned `SIGNALED` when `reload` is asked — yielding an exact integer **`inFlightPictures`** (`submitted - signaled`) directly from the page's own WebGL calls without adding any `src/` API.
- Optional future `src/` counter (only if the lead later rules to add one, not required): exposing `fenceGate.active()` and `{ submitted, signaled }` on `vrPoker.stats()`.

### Forecast on `0743e0b4` and on `e705dfa18` (STATED)
- On **`0743e0b4`** (standing top, rough tier, SwiftShader):
  - `inFlightPictures` at reload ask: **1** (the single drawn picture in work; `frames` begun between reload ask and `pagehide` = **0**).
  - `commitMs / singleSwapMs`: **~1.2 to 1.45** (`4.60–5.51 s` divided by `~3.84 s` steady-state swap, because the single picture in work also carries first-seat setup/link/upload overhead).
  - Under a proposed bar of `inFlightPictures <= 1` (and `framesAfterReloadAsk === 0`, paired with `B4478 (2)`'s `beforeunload`/`pagehide <= 0.25 s`): **GREEN** on `0743e0b4` both standalone and whole-file.
- On **`e705dfa18`** (`scratch/engine-lobby-warm`, where on this renderer the wait is moved before the offer, about 5.3 to 5.6 s of it, not removed; rough tier, SwiftShader):
  - `inFlightPictures` at reload ask: **2** on the 9 red reads of 10 (`6.88 to 7.21 s`, two `~3.5–3.84 s` swaps queued back-to-back because `T3` slips in before `liveFence` signals or before reload), and **1** on the 1 green read of 10 (`3.60–3.70 s`).
  - `commitMs / singleSwapMs`: **~1.8 to 1.95** on the 9 red reads (`~7.05 s / 3.84 s`), **~0.95 to 1.0** on the 1 green read.
  - Under `inFlightPictures <= 1`: **RED** (`2 > 1`) on `e705dfa18` whenever two pictures queue, catching the queue-depth regression deterministically regardless of CPU speed or test order.

### What a red would mean
- `inFlightPictures > 1` (RED): the engine submitted a second frame while the previous frame's GPU work was still in flight (`fenceGate` / `liveFence` failed to cap queue depth to 1, or a warm-up / timing shift allowed two back-to-back submits before reload).
- `framesAfterReloadAsk > 0` (RED): the animation loop kept submitting new draws after `beforeunload` / `pagehide` began.
- What a red would **not** tell us (and why the 5 s wall-clock bar stays): it would not measure real-GPU or headset wall-clock reload time (`Headset: UNKNOWN`), would not catch a single-frame cost regression where 1 picture itself takes too long, and would not catch non-WebGL browser/HTTP/GC reload stalls.

## 4. Paper breakdown of `film` reload (`61 to 63 s` on software drawing)

From our own `B6755` / `B6770` prints on `0743e0b4` (MEASURED) and `config/showcase.json` (STATED):
- `B3635 (4) film` (Runs 1–3, MEASURED):
  - Sit offered: `16.06 s`, `16.08 s`, `16.13 s`.
  - Reload committed: **`61.03 s`**, **`63.09 s`**, **`61.70 s`** (bar 5 s, RED by name on software drawing).
- `B4478 (2) film` (Runs 1–3, MEASURED):
  - Frames given before `#sit` press: `68`, `68`, `66`.
  - Frames given between `#sit` press and reload ask: **`0`** in all 3 runs.
  - `beforeunload` ended: `0.003 to 0.010 s` after reload ask.
  - `pagehide` ended: `0.008 to 0.029 s` after reload ask.
  - Reload committed: `64.17 s`, `62.41 s`, `62.88 s`.
- `B4561 (2) film` (Runs 1–3, MEASURED):
  - `110` shader programs linked before `#sit` press; **`0`** first-built and **`0`** re-linked after `#sit` press.
- Sum of what `film`'s `61.03 to 63.09 s` are made of:
  1. **Old page's JS leave (`beforeunload` + `pagehide`)**: `0.008 to 0.029 s` (MEASURED in `B4478 (2) film`).
  2. **HTTP document fetch + navigation commit overhead**: `~0.02 to 0.08 s` (STATED from `tests/page.b3635-reload.test.ts` head).
  3. **Post-press shader linking**: `0.000 s` (`0` first-built, `0` re-linked, MEASURED in `B4561 (2) film`).
  4. **1 single seated drawn picture in work under SwiftShader**: **`~61.0 to 63.0 s`** (MEASURED remainder = `commit - pagehide - fetch`, confirmed by `frames given between press and reload = 0` in `B4478 (2) film`). Per `config/showcase.json`, `tiers.film` renders **`16` accumulated sub-frame samples** per drawn picture (`samples: 16` with full film assets and `110` shader programs) vs `rough`'s single-pass `4x` MSAA (`samples: 4`, `67` shader programs). At `~3.8 to 3.9 s` per software-rendered sample pass under SwiftShader, `16 samples × ~3.82 to 3.94 s/sample = ~61.1 to 63.0 s` for that **1 drawn picture** (STATED sum matching our MEASURED `61.03 to 63.09 s` commit range and `62.41 to 64.17 s` `B4478 (2)` commit range).
  - By sum at hardware card speed (Tesla T4, `tests/page.b3635-reload.test.ts` head STATED): `341` film pictures in `12 s` = `~35 ms` per 16-sample film picture -> `1 picture (0.035 s) + commit (~0.05–0.35 s) = ~0.08 to 0.44 s` (matching the file head's Tesla T4 reads of `0.08 to 0.44 s`).
