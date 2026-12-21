# Silent successor: the older line starts at the handoff

Start 2 reproduced one wrong source start in the real player. The talk scheduler chose A7.05 and A8.01, and the sound system emitted two plays, 128 ticks apart, both under `line:Sal`, with no stop between. The second was silent. At its handoff, the player skipped it but started all 2.14 seconds of the older row from offset zero.

## Scope

Product [C](https://github.com/BrandonChurch93/VR-Poker/commit/e5bfc791593ec88c03d1420a3e55dfc994cd6743) unchanged. After [start 1](./START1.md), the only fixture changes were to let the bench start the night, give the settled greeting two seconds, and take the log slice just before showdown. No assertion changed. The bench schedules two events, not a night of poker. It excludes the alternate A7.01 by readiness and varies readiness of A8.01, the sole reply for the hand shown. It carries the resulting lines and notLoaded flags into the real sound writer one step later. The speaker's actual [A7.05 length](https://github.com/BrandonChurch93/VR-Poker/blob/e5bfc791593ec88c03d1420a3e55dfc994cd6743/public/audio/manifest.json#L7235-L7246) is 128.4 ticks at 60 Hz, rounded to 128 by talk.

The fixture stages fetched versus loaded at the player interface, using shipped timing metadata, no sample data, and an instrumented audio clock. A7.05 becomes available just before the sync reading A8.01. Event ticks below are normalized to row time; the player reads tick 391 at world tick 392. This measures start and stop commands, not audio, device behavior, site loading times or incidence. No audio files, decoding utilities or Git calls are part of the test.

## Measured counters

All runs A7.05 tick 263, comparison tick 391; final waitingForFile and waitingForLine both zero. Every start had offset 0 and stopped null. Each control varies the player input after checking scheduler adjacency.

| Case | Pending before | Starts (tick, seconds) | notLoaded | late | heldUnheard | Result |
|---|---:|---|---:|---:|---:|---|
| Silent A8.01 | 1 | 391, 2.14 | 1 | 0 | 0 | Fail |
| Audible A8.01 | 1 | 391, 1.53 | 0 | 1 | 0 | Pass |
| Silent other key | 1 | 391, 2.14 | 1 | 0 | 0 | Pass |
| No successor | 1 | 391, 2.14 | 0 | 0 | 0 | Pass |
| Already started | 0 | 390, 2.14 | 1 | 0 | 0 | Pass |
| Stop then silent | 1 | None | 1 | 0 | 1 | Pass |
| No successor, available one tick later | 1 | None | 0 | 1 | 0 | Pass |

The assertion at line 108 expected zero starts and one unheard row: A7.05, line:Sal, waitedTicks 128, reason “another row took its key”. Instead:

```json
{"which":"silent","from":263,"to":391,"pending":1,"started":1,"notLoaded":1,"late":0,"heldUnheard":0,"waitingForFile":0,"waitingForLine":0,"lateRows":[],"unheardRows":[],"starts":[{"seconds":2.14,"offset":0,"tick":391,"stopped":null}]}
```

The audible case counted A7.05 late because the same man's next line had started. The explicit stop counted A7.05 unheard because its stop row came. At +1 the original file-end rule counted it late at 2.15 seconds.

## Execution

2026-12-21 08:27:43 UTC, 16 GiB free, external reference copy set, process group limited to 30 seconds. Vitest 4.1.12 exited 1: 1 failed, 6 passed, 163 ms tests, 2.67 s Vitest, 4.706 s wall. Test SHA-256 before and after: `b355f68347250f9eedc1889c973c9f80a246f4e1ea406dc90809fb599bd55cb0`.

```sh
timeout --signal=KILL 30s node_modules/.bin/vitest run --project unit tests/B15965/silent-successor.test.ts
```
