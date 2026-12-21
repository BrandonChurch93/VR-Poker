# B15885 · First-night wrist feedback across two clocks

One [unit test](wrist-clock.test.ts) on [BN](https://github.com/BrandonChurch93/VR-Poker/commit/d8a7906215f926f64056f2ef6f153a3d72aac60a), December 21, 2026, 00:40:01.753–00:40:11.984 MST. First start, exit 0, Vitest 4.1.12, 1/1 passed in 7.71 s including import. Estimate 30 s, hard limit 60 s. Free before/after: 6,234,939,392 / 6,234,931,200 bytes. Exact test SHA-256: 643e83931a64fc7dab843623e37d5ea694f637f5d7eec09452b278c66941db22.

Command: `node node_modules/vitest/vitest.mjs run --project unit tests/B15885/wrist-clock.test.ts` with verified external reference copy, timeout TERM at 58 s and KILL two seconds later. No browser, build, sound generation or product edit.

The first-night engine reads the shipped list and word times. The mouse source receives W at tick 8, H at 32 and H at 208, each released two ticks later. No press names or sound rows are injected. The separate live playback observer uses the shipped durations, names and levels for E1.01 and all three watch takes, with predecoded test buffers and a simulated audio device. The normal arm advances at 60 Hz. The sparse arm advances the audio clock 400 ms per callback while the unmodified engine follows up to four ticks, using the sound-only path for ticks 20–120. The arms are paired inside one test, not visits.

| Observation | Normal | Sparse |
| --- | ---: | ---: |
| E1.01 source start–natural end (audio seconds) | 0.017–4.007 | 0.400–4.390 |
| Help opens / closes (simulation ticks) | 82 / 258 | 82 / 258 |
| Opening click start–natural end (audio seconds) | 1.383–1.451 | 8.400–8.468 |
| First eligible sheet sample (tick / audio seconds) | 83 / 1.383 | 124 / 12.400 |
| Closing click start–natural end (audio seconds) | 4.317–4.368 | 26.000–26.051 |

Both arms scheduled E1.01 once and one connected, positive-gain source from offset zero per wrist transition, without an early stop or replay on recovery. Both sampled the E1.01 caption at the first sheet, no sheet at tick 360, and equal final game views. The sparse opening click led the first eligible sheet sample by four simulated audio seconds. That gap comes from the specified callback and picture schedule. It is not measured guest latency.

This checks source scheduling and sheet geometry, not rendered pixels, mixing audibility, network delays, DOM dispatch, held pointer motion, a headset or a later revision. [Timing rows](timing.ndjson) are the two JSON records from the one run, without terminal formatting.
