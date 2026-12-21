# B16535 — expired radio gap on a refused wake

Base lead/join-b16532, 99852cea494cc8643517859340c9c6b13539765f, tree 5e587566ebe07ce235f1ef54f54cffc85e758380. Regression first: 9d9f10f62c09a72e7d8898d86d690aca228a77d1. Identical [test](gap.test.ts) blob e20f816475316e6570a4a928bd84b4148d703ceb on both runs.

M57: static belongs in the gap. The room and sound systems generated the first radio transition; the test replayed the radio and room-tone rows through createSound with the stock fake site and FakeAudio. The static loop had started and its positive rise ended before suspension. The subsequent stop went unread, the game passed the fade deadline, and a refused wake left the audio clock frozen. The old player still connected the loop at retry, then charged a new 50 ms fall to the next piece. This is playback scheduling and graph evidence, not rendered PCM, an audibility measurement, or an overlapping pair of songs.

| Next song age | Before: delay / seek | After: delay / seek |
|---|---|---|
| 0 ticks | 50 / 50 ms | 0 / 0 ms |
| 1 tick | 50 / 50 ms | 0 / 0 ms |
| 60 ticks | 50 / 1,050 ms | 0 / 1,000 ms |

The fix runs only in the same-log, owned refused-wake branch. It considers the first unread row on the open static key, requires the matching natural stop and the entire fade including the stop floor, and retires the already playing loop while frozen. It neither consumes rows nor changes ordinary timing, music, cassette handoff, loose tails, or the log. The normal draw still starts the next song. The regression checks a tick early, pending then refused, hidden, outside suspension, successful wake, new log, missing stop, key reuse, wrong ID, longer fade, one next-song start, and continuous room tone.

## Receipts

21 December 2026 MT. Three starts, no installs or retries. Sparse dependency reuse, independent out/work copy from tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, VRPOKER_REFERENCE_COPY set there, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15/15 digests verified. Required 5 GiB free plus 1 GiB projected before each start. Both test invocations used direct logs and process-group watchdogs.

| Start | MT | Free bytes | Estimate / cap | Exit |
|---|---|---:|---|---|
| Switch and verify | 08:05:03–04 | 8063651840 | 1 / 2 min | 0 |
| [Red](red.log) | 08:05:26–32 | 8063504384 | 1 / 2 min | 1; 4 targeted failures, 8 controls passed |
| [Green](green.log) | 08:05:51–59 | 8063537152 | 2 / 4 min | 0; 36/36 across five files |

```sh
npm test -- --project=unit tests/B16535/gap.test.ts --reporter verbose
npm test -- --project=unit tests/B16535/gap.test.ts tests/radio-transition/static.test.ts tests/radio-transition/fractional.test.ts tests/B16432/frozen-seat.test.ts tests/livesound.visibility.test.ts --reporter verbose
```

Raw SHA-256 red bd3ff5244a86e61d0c57b3f8b4d622e34af2dda46b71a46937c6217fd6eff59d; green 70677ec2d858a1676357d4fa8cccb21657ca82e7ecb795825eb0d721f20f7419. Stock project typecheck remains for integration. No whole night, suite, browser, or audio service.
