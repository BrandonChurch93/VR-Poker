# B16231 — carried lighter in the offline mix

The [same fixture](flame.test.ts) failed three movement checks on B16228 and passed all four after source tracking. It reads the shipped Opus lighter loop through mixTake, with a controlled world take, dry direct ears and no output file. No listening trial, live-player change, new media or render.

| Revision | Commit | Tree |
|---|---|---|
| Base | 28c8f077106f8551c58dfe5393d882bbdcfe0182 | 3b4204d70774acb1c5a1bcf2af34c9b6a6d6fb20 |
| Test only | d2de58a09cde5fb53cb5b88b76f05d84b27727d5 | c895cdcad947c483a506b296acce6ae5eb5a0f69 |
| Implementation | 80e827fab2c4a5e5d71fa7c59907467ee7d76c73 | 0942d302109307624c062ee4135077f997fdbb5b |

## Evidence

The [source log](../../src/sound/things.ts#L332) starts one keyed flame when held and stops it on release. The [live player](../../src/sound/player.ts#L1420) refreshes moving positions; [the old log test](../sound.lighter.test.ts#L86) shows movement without intervening sets. [World slices](../../src/capture/worldtake.ts#L232) use local ticks, while the log keeps night ticks.

The [world-take reader](../../tools/mix.mjs#L321) tracks only a placed keyed lighter.flame loop with a named thing. It seeks once per play and advances through changes, never searching for a substitute item. The [offline mixer](../../tools/lib/mixer.mjs#L705) interpolates direct ear gains by tick; a gain-only set does not reassign a source. The offline tail freezes on release, not a claim about the live loose-voice fade.

- The [red log](red.log) and [green log](green.log) show identical test bytes and shipped input SHA-256 b5b5a3e4c93208c44ab3013041d3b94f456bcbefddbfdcbe639e94de0660a544, loop cut 0.5–6.5 s.
- Across ticks 3, 7, 10, 12 and 16 the normalized right-minus-left ear energy was about −0.600878 throughout on red. Green gave −0.600878 then +0.600878 four times, retaining position across a missing item, a nonfinite position and the release fade. The center crossing, clip interior, exact stop and untouched input event history are asserted.
- With gain-only, new-ID and fixed-source sets, the path changed from all left to left/right/left/right/left. Stationary left-then-right Float32 SHA-256 was 7694225a6b469927058de0225e6160d81e1992cb4483692db12eab5eab083131 before and after, also matching the no-slices control.

## Bounded starts

Dec 21, 2026, MST. Each group checked the external copy (15/15), required at least 5 GiB free and had a group kill at twice the estimate. Existing locked dependencies, Node 20.20.2, Vitest 4.1.12. Logs omit terminal styling and trailing whitespace.

| Time | Free bytes | Estimate / kill (s) | Elapsed (s) | Result |
|---|---:|---:|---:|---|
| 03:48:59 | 6,913,835,008 then 6,913,101,824 | 75 / 150 | 2.108 | [Prep](prep.log), fetched exact B16228, clean branch and sparse input checks |
| 03:49:49 | 6,912,974,848 | 60 / 120 | 8.213 | [Red](red.log), 3 failed, 1 passed, exit 1 |
| 03:50:53 | 6,912,880,640 | 120 / 240 | 40.563 | [Green](green.log), 8 files, 57/57, exit 0 |

One invocation each on test-only and implementation respectively. No further starts, typecheck or browser tests.

```bash
node_modules/.bin/vitest run --project unit --no-file-parallelism tests/B16231/flame.test.ts
node_modules/.bin/vitest run --project unit --no-file-parallelism tests/B16231/flame.test.ts tests/B16217/listener.test.ts tests/tools.{mix,mixsilent,places,room,duck,duckfurther}.test.ts
```
