# B6822 (2)-(5): Checks of record, scratch row forecast, and Way A added-row paper

Headset: UNKNOWN.

## (2) Checks of record reading the draw loop, beforeunload, pagehide, pageshow, or a hidden page (forecast on `0905d6706`, STATED)

1. `tests/page.b3635-reload.test.ts`: `beforeunload`, `pagehide`, seated reload draw loop (`B4478 (2)` and `B4561 (2)` already MEASURED GREEN on `0905d6706`; `film` reload is RED by name; `rough` reload sits near 5 s).
2. `tests/page.firstframe.test.ts`: live draw loop startup, shader compile/link/infoLog, 0 live `readPixels`, capture parity, byte-equal stills. Forecast on `0905d6706`: **GREEN** (`beforeunload` does not fire).
3. `tests/page.contextlost.test.ts`: live draw loop hold/resume on WebGL context loss & restore (`before = null` no catch-up jump). Forecast on `0905d6706`: **GREEN** (`leaving` stays `false`).
4. `tests/page.b5071-heldframe.test.ts`: capture/still frame-by-frame draw integrity & context-loss guard. Forecast on `0905d6706`: **GREEN** (`mode=capture` is outside `if (o.mode !== "capture")`).
5. `tests/page.b4797-uploads.test.ts`: live draw loop upload counts across seated frames. Forecast on `0905d6706`: **GREEN** (`leaving` stays `false`).
6. `tests/core.contexthold.test.ts`: unit test for `createContextHold` used in the draw loop. Forecast on `0905d6706`: **GREEN**.

(No existing check of record tests `pageshow` or `visibilitychange` directly; Step (3) adds a scratch row file for that.)

## (3) Scratch row file forecast (`tests/page.b6822-beforeunload-hold.test.ts` on `scratch/engine-beforeunload-hold`, nothing offered)

- Row 1 (real reload): opens rough tier seated for 2 s against built `dist/`, calls `info().renderer`, reloads with `waitUntil: "commit"`, and asserts `drawsEnteredBetweenBeforeunloadAndPagehide === 0`.
  - Forecast on parent `0743e0b4e` (red first): **RED** (`drawsAfterBeforeunload = 1`, matching 6 of 6 in Step (1)).
  - Forecast on trial `0905d6706`: **GREEN** (`drawsAfterBeforeunload = 0`, matching 6 of 6 in B6806).
- Row 2 (called-off leave): opens rough tier seated, waits for one seated frame to settle, dispatches synthetic `new Event("beforeunload", { cancelable: true })` while the page stays visible, and verifies:
  1. No draw enters while held (`leaving = true`),
  2. Drawing resumes within `<= 1.2 s` (1,200 ms) via the 1,000 ms fallback timer (when the leave is called off with no `pageshow` event),
  3. World clock has no catch-up jump across the 1 s pause (`deltaTicks <= maxCatchUpTicks`, and in fact `0` ticks stepped on the first resumed frame because `before = null` resets the delta).
  - Forecast on trial `0905d6706`: **GREEN**.

## (5) Paper only: Way A (`tAsk -> pagehideEnd`) as an added row beside the existing 5 s reload row

Not written into any test of record; the existing 5 s commit row stays untouched.

- **Proposed added row**: prints `pagehideEnd` (ms from reload ask `0 ms` to `pagehide` last listener) alongside the existing commit time on rough reload.
- **Proposed limit**: **0.5 s (500 ms)** (with **1.0 s** as an alternative if wider host-jitter headroom is preferred).
- **Why 0.5 s**:
  - On `0905d6706` (Beforeunload Draw Hold), `pagehideEnd` was **166 to 271 ms** across all 6 reads (MEASURED) — 112 to 252 ms for the single JS frame already running at `tAsk`, plus 10 to 20 ms `beforeunload -> pagehide`. A 0.5 s limit gives ~2× headroom above the 271 ms max.
  - On `0743e0b4e` (parent), all 6 reads entered a second draw after `beforeunload`: 2 reads ballooned to **5,245–5,286 ms**, and 3 of the other 4 reads hit **524–539 ms** (452 ms on the 4th). Thus **0.5 s** catches both the 5 s stalls and almost every 400–540 ms post-`beforeunload` JS draw, while keeping the original 5 s commit bar untouched to guard end-to-end navigation commit.
