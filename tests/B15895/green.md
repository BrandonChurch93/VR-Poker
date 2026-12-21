# B15895 · House card tap evidence, start 2 of 3

Product commit `a4e96397b191eb69611090b635f26a8dafe4d62c` on the [red test and receipt](red.md) at `16305b84b772739623666b52dc81180c5ec9434c`. Clean before and after. The test SHA-256 matched red; red.json SHA-256 was `9151702cbcacda156f364712f62426970d28bedfee658e617377413268189710`.

With the same verified copy, 8,780,693,504 bytes available, 35 s test limit unchanged, 45 s process deadline plus 45 s kill grace, B15895_RED unset:

```sh
npm test -- --project unit tests/B15895/menu.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose
```

Exit 0, one file and one test passed. Test 30.34 s; Vitest 34.41 s; wall 36.91 s. No retry.

| Seed | Takes (zero based) | Logged gains in order |
| --- | --- | --- |
| 1987 | 3 0 3 0 2 1 0 1 0 3 0 | 1 1 1 1 1 0.923744 1 1 1 1 1 |
| 1987 | 3 0 3 0 2 1 0 1 0 3 0 | 1 1 1 1 1 0.923744 1 1 1 1 1 |
| 2 | 1 2 3 0 3 1 0 3 1 3 0 | 1 0.883109 1 1 0.955465 1 1 1 1 0.917487 1 |

Each route reached all four pieces from the shipped book, with no adjacent repeats across the 30 within-run pairs. The draw excludes only the preceding piece; full coverage in any fixed interval is not guaranteed. The per-ID level spread over nominal unity was capped at 1; 28 of 33 rows were at that cap.

All three invariant digests matched red.json, normalizing only menu.tap take and gain. The two identical seeds matched including those fields. One pick, eleven accepted taps and one silent repeated-category press per run. No tap stream advance on that no-op, no order or spend, same ante. The unchanged interleaved-log digest checks placement, row count, timing and all other sounds; the poker comparison covers sampled streams and snapshots, not subsequent hands.

Scope: natural desktop mouse input in the engine, without an audio device. The callback is bound at initialization and used at both cursor sync points, before the existing single addSound append. No new listener, mixer or playback clock. This did not test actual listening, browser mute toggling, a separate replay, a full suite or a build.
