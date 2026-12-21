# F1.23 starts without checking its face

One controlled start on [H](https://github.com/BrandonChurch93/VR-Poker/commit/a9fbcc94274ea34879e24688003976a44f2c963a), tree `ab8169f0eedb6b5b2bf0349e249262af6977f91a`. The [test](./wordless-ready.test.ts) holds the later face response, with the opening face present and the button ready. It uses shipped rows, manifest timing, the real deferred store, combined readiness function and normal wordless route. The transport is local; the sound object is unprepared, so no audio loader veto competes with the face gate. There is no audio context, playback, network request, generated audio, night, autoplay or render. The capture control uses the mode flag on an empty world only.

## Observed failure

The refusal was at tick 200. Vince's reaction began at 252, ending at 289, with a single keyed play written at 251, just like its ready control. Before the later pack arrived, the store returned null for F1.23, and adding the face gate changed page readiness from true to false. Releasing the response made the real F1.23 performance available. Both joins nevertheless made zero readiness queries. The cold play did not carry the silent flag at start or afterwards.

Vitest failure at `tests/B15960/wordless-ready.test.ts:132:87`, “live with a late face stamps silence once; face arrival cannot revive the event”:

```text
AssertionError: expected { stampAtStart: undefined, …(3) } to deeply equal { stampAtStart: true, …(3) }
```

| Assertion field | Expected | Received |
| --- | --- | --- |
| stampAtStart | true | undefined |
| final.silent | true | absent |
| cold | [["F1.23", 251, false]] | [] |
| warm | [["F1.23", 251, true]] | [] |

The two other tests passed: one ready keyed start; capture parity with no readiness read and no start without manifest timing. Both cold/warm returned lines and logs matched. This proves a missing event-level guard, not an observation of sound from a device.

## Receipt

Dec 21, 2026, 01:22:21 MT. A fresh sparse H worktree, verified external Git archive copy (15/15 hashes) and the existing installation. With `VRPOKER_REFERENCE_COPY` pointing at the verified copy, one `node_modules/.bin/vitest run --project unit tests/B15960/wordless-ready.test.ts` (estimate 15 s, hard limit 30 s). Vitest 4.1.12: exit 1, one file failed, 2 passed / 1 failed, 3.01 s total, 107 ms tests. No historical suites or retries.

Test SHA-256: `bc647c9eb45d931836a702585be49ac146bf8ba0a9be3828e60ebccec1474a8e`.
