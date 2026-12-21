# B15732 · Player pile pickup, two starts

The [catalog](https://github.com/BrandonChurch93/VR-Poker/blob/a3880ec62c79331273e225b5af11fd4f29823a61/sound/sounds.json#L530-L544) names a stack pickup for the existing money.handle effect. On [BA](https://github.com/BrandonChurch93/VR-Poker/tree/a3880ec62c79331273e225b5af11fd4f29823a61), a grip of the player's own pile produced no such event. The [change](https://github.com/BrandonChurch93/VR-Poker/commit/6ebd458031745ecb13e366da2f8f559da715e20a) records physical stack grips per sound log and places the effect on the first eligible pickup, with a half-second quiet interval. A simultaneous stack pot receipt keeps its place.

| Start | Commit | Numeric RC | Wall time | Vitest | Cases |
|---|---|---:|---:|---:|---|
| [1](B15732-1.log) | f6b289816b06f7520d32bfe9600a25d8bd96cd94 | 1 | 4.928 s | 2.51 s | 4 failed, 3 passed |
| [2](B15732-2.log) | 6ebd458031745ecb13e366da2f8f559da715e20a | 0 | 4.91 s | 2.50 s | 7 passed |

Both raw logs are unchanged, including ANSI colors. Start 1's elapsed_ms field is invalid: the sandbox date formatting did not yield milliseconds. The first wall time is the original log's filesystem birth-to-last-write interval, 2026-12-21 06:08:43.489543060 to 06:08:48.417543060 UTC. Start 2 used the difference in /proc/uptime. RC is the numeric exit status of the timed command, not tee.

Both starts used Vitest 4.1.12 and the same [test](https://github.com/BrandonChurch93/VR-Poker/blob/f6b289816b06f7520d32bfe9600a25d8bd96cd94/tests/B15732/pile.test.ts) blob 9e86d71f016bb94bb25bb00b9b813cff719dc02b. Only the left and right pickup/regrip, simultaneous lifts and rapid regrip cases failed before the change. Pot priority, pot ownership transition and the negative controls passed both times. The fixture uses real table hold/release and sound readers, with constructed controls and the shipped manifest. Evidence is limited to sound events; there was no audio decode, listening, full night, build, hardware test, asset change or spending.

Raw SHA-256:

- B15732-1.log: 4633f1afb54a3c1bc5d29d9f4e38ea2df3bdb7faaaa36e18feafeb6863d93db0
- B15732-2.log: 77804e74d554f78140583c7bd102a593ecea771f78977540ced0e645fceb6bab
