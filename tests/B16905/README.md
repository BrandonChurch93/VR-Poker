# B16905 — reaction onset versus interruption

Private diagnostic, no production hook. **Do not skip by ID, seed, queue deadline, or future log.** A cutoff observed later does not establish a booking at onset. A sip is not always cut short. Keep the ordinary dialogue start and existing immediate interruption path. If a guaranteed no-orphan result is required, hold uncertain cases out of release review until the applicable owners can provide that guarantee; no approval decision is made here.

## What was known

- In src/talk/engine.ts, start emits a line at now. Queued entries can wait, be cancelled, or be passed over. nextLineTick also includes timers and triggers, not just identified lines. linesSetOff does not promise a date or even a start.
- src/talk/system.ts appends emitted lines to coming, then drains due uncut rows into started and speaking. src/core/engine.ts publishes after all systems: a line starting on simulation tick N is visible to the drawing reader at N+1. Only an actual future uncut coming row is a dated reservation, and even that could be cancelled later. The test uses the real request path for B1.09: at tick 2 after the request, coming is empty and nextLineTick null; at publication 3 the line has started with startTick 2. This is an independent counterexample, not the natural B16894 event.
- src/faces/acts.ts dates the puff's final ACT_SECONDS; src/faces/body-act.ts dates the sip from the actual variant's holdEnd and caps it at the current action end or the act span. These are maximum opportunities, not guarantees that the action survives. src/scenes/sal/puppet/respond.ts can replace it with take a fold on a fold event. A game nextStepTick does not say a fold will occur. Witness busy conditions in src/faces/witness.ts can change too.
- B16894 at 8968f0407a71b6fb0a02a5b1570df01d0117c575, tests/B16894/windows.mjs and windows.ndjson recorded tick/action and eventual reason/window, **not** coming, actionUntil, nextStepTick or setOffTick at onset. Its readings.ndjson measured both codecs registering energy before the two missed windows ended. No B16894 commands were rerun. It is unknown whether either short case had a reliable advance reservation.

## Measurement

Re-baked the four SHA-pinned original PCM files in memory with makeRow and voicedAttack. Used readPerformance, valuesAt and shownFrame, not a new timing model. A pulse on the cutoff tick is too late. Ages in 60 Hz ticks from the act, open interval at the end:

| Cue | Smooth | Stepped phases 0 / 1 / 2 / 3 | Recorded cutoff (published age) | File opportunity |
|---|---:|---|---|---|
| F1.07 jaw | 8 | 8 / 7 / 6 / 9 | seed 1987 tick 16847 +12 A6.54 | both fit |
| F1.11 jaw | 3 | 4 / 3 / 2 / 1 | seed 1987 tick 17232 +3 B1.09 | neither fits |
| F1.14 jaw | 11 | 12 / 11 / 10 / 9 | seed 877 tick 4528 +72 sip | both fit |
| F1.14 jaw | 11 | 12 / 11 / 10 / 9 | seed 877 tick 8924 +8 take a fold | neither fits; action, not speech |
| F1.38 pucker | 21 | 20 / 19 / 22 / 21 | none recorded | unknown; hold begins at 18 |

src/faces/gesture-pulse.ts uses phase **zero** relative to the act, independent of absolute start tick. Phases 1–3 are hypothetical grid sensitivity checks only. A nonzero pulse above zero is an opportunity, not proof of a visible rendered change. An actual baseline can mask it; the test checks a fully masked control. The whistle press is not the pucker. No headset, decoder readiness, physical audibility, skipped draw or future-state inference.

## Recommendation

Precompute release-bound first pulse ages from validated, already loaded aliases outside the audio path. For a genuinely booked replacement use its exclusive publication age and the active display mode; suppress only the new private source if the first pulse cannot precede the boundary. For both modes together the first fitting exclusive ages here are 9, 5, 13 and 22 respectively. Never move the existing line, delay the reaction to see what happens, or grant a late retry. An unknown reservation is not evidence of either fit or conflict. The helper separates hypothetical bookings from observed windows and grants nothing.

With the repo cuts present, run `node_modules/.bin/vitest run tests/B16905/window.test.ts` (or set B16905_ROOT to the detached root containing audio/voice/cuts). Eight cases passed. Targeted strict type check passed including the existing Sal ManState augmentation:

    node_modules/.bin/tsc --ignoreConfig --noEmit --skipLibCheck --module ESNext --target ES2022 --moduleResolution Bundler --strict --resolveJsonModule --types node,vite/client src/scenes/sal/puppet/system.ts tests/B16905/window.test.ts
