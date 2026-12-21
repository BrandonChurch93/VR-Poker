# B16480 — an expired string on a refused audio wake

The red reproduced one already-started source still connected and unstopped on retry, not a second start. The candidate stopped and disconnected that same source at natural game expiry, before retry. **13/13 focused cases passed. The expanded batch was not green:** 156/157 passed, with one independent headset-visibility assertion failing. [Complete Vitest output](observations.md).

## Input and commits

- Base fc1164091fe81c60d171cccecaf7be814e37b436, tree ed27f115904c118d0cd3e9efc32c6a6f084fde55, parent 6e0410155b801e474f0dfa31b002f9eb3ef696bf. Clean before edits. Existing dependencies, package-lock blob 311fe9aedbe1735f976057892739a223459a5644, package blob 841b22884a039c2b6c726156057367c02434f6a5.
- Red a762402cfb05619373dee507d37408eae9dbd2a5 (regression test only); candidate 7a4f499c92d0dd1c91d3ddad36de025b2ab63ce5, tree 50c07856c56b8752a460ea0aa016b447e067a08a. The candidate retains all red assertions, adds three controls and changes only retireSuspended in [player.ts](../../src/sound/player.ts#L1360). This evidence child changes no executable code.

## Joined observation

Seed 1987, live night.later, no autoplay. The stock use.firecrackers.string gag presses buy and ignition. Real shop, delivery, event, game ticks and sound log; scripted use, not measured physical targeting. The real hand route also emits light_string when a lit wick reaches a delivered string on the felt ([hears.ts](../../src/shop/hears.ts#L1552)). [items.ts](../../src/shop/items.ts#L604) emits the fuse and string as separate shots. The test tracks only the string. Its effect is bounded in game ticks ([uses.ts](../../src/shop/uses.ts#L377)); both shipped takes last 4 seconds. The game steps again on a visible page even when audio wake fails ([api.ts](../../src/capture/api.ts#L655)).

The player consumed its first and only string play at tick 940, take 0. The first completed view was 941. Three ticks later the desktop seat watcher suspended the clock, then its simulated visible resume rejected. The audio clock stood at 16.733333333333665 seconds. The original source had positive gain before the pause; the source's identity, route, stop and start count were checked separately.

| Observation | Red | Candidate |
| --- | --- | --- |
| Tick 1180, one tick short of natural expiry | connected, no stop | connected, no stop |
| Tick 1181, 240 ticks of game age | connected, no stop | disconnected, stop at frozen time |
| Tick 1211, before trusted retry | connected, no stop | disconnected, stop at frozen time |
| Same tick, resumed before any draw | connected, no stop | disconnected, stop at frozen time |
| Matching starts through next draw | 1 | 1 |

The watcher, visibility ownership and player are production code. The press is a simulated trusted event, clock and graph are FakeAudio, and local Opus containers give duration via granules and pre-skip, not PCM. This establishes a source lifecycle fault and its modeled correction, not a real browser permission failure, listening test, XR session or claim about what any person heard.

## Boundary and exclusions

The guard requires the same event log, an owned suspended clock and an explicit failed wake. It reuses looseShot (sound, unkeyed, nonloop) and the existing startedLoose identity, excludes scheduled/unconsumed starts, and stops then drops only at or beyond the buffer end. It does not change gain automation, the event cursor, the row, RNG, replay rules, or any game clock.

Game age is tick minus row.tick minus one, never wall time hidden. The comparison is against v.into plus game age in seconds times playback rate. Into is already the rate-scaled source offset. Ordinary loose shots within grace and on-demand loose shots both enter begin with zero seek lateness; beyond grace they never start. The fromFirstSample held-line branch is not a loose shot. No offset is charged twice. A 2× fixture with 30 offset ticks expires at age 90, a half-speed fixture with 60 offset ticks at 420, and the ten-tick-late initial read still expires at age 90 in the first case. Nonfinite or nonpositive rates are not acted on. No division by rate is needed.

The tests cover one tick before expiry, zero game age, normal pause, different log, external suspension, frozen stand/reseat, separate keyed shot and bed, zero rate, next shot, and a rejection between draws. A pending wake alone does not authorize retirement, even after the full clip duration. If it succeeds without rejecting, the old clock-preserving behavior remains; a never-resolving wake is not repaired. Game age is from the row, not from the first draw or amount of audio actually heard. Held speech keeps its existing policy. All ten stock held-word suspension tests passed, including the clock returning and never returning, replacement log, new seat and forced interruptions.

## Independent failing control

[B15716 visible-loss](../B15716/visible-loss.test.ts#L110), “no control of headset”, expected running with 0 suspends and 1 resume; observed running with 1 suspend and 2 resumes. Its fixture constructs soundVisibility and the actual watcher binding, not a Player. The unchanged [main.ts binding](../../src/main.ts#L540) supplies xrSeated and [seat-visibility.ts](../../src/ui/page/seat-visibility.ts#L31) explicitly applies graphics loss and restoration to a seated headset. The pinned and candidate versions of these files, sound/visibility.ts and B15716 are identical. This is a code-path attribution, not a matched baseline run of that control. No changes to the watcher, graphics behavior or stock test.

## Commands and guards

Three starts total. Before each command group, and again before each typecheck and Vitest, required 10,737,418,240 bytes available (5 GiB reserve plus 5 GiB projection). VRPOKER_REFERENCE_COPY pointed at the detached out/work/approved-4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 copy. Manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 SHA-256 checks passed. No original reference directory materialized.

| Start | Free bytes | Estimate / hard limit | Result |
| --- | ---: | --- | --- |
| Setup | 16,564,318,208 | 120 / 240 s | Pin, hashes and npm ls --depth=0, about 1 s |
| Red | 16,564,375,552 | 45 / 90 s | TypeScript 0; Vitest 1, 4 failed, 6 passed in 7.69 s; group about 19 s |
| Candidate | 16,564,277,248 | 100 / 200 s | TypeScript 0; Vitest 1, 16/17 files, 156/157 cases in 117.27 s; group about 128 s |

Each group ran under timeout -s KILL at its hard limit. One estimate exceeded, no hard timeout, no further runs. Bash commands after checking out the corresponding commit:

~~~sh
# Red
node_modules/.bin/tsc --noEmit
node_modules/.bin/vitest run tests/B16480 --reporter=verbose
# Candidate
node_modules/.bin/tsc --noEmit
node_modules/.bin/vitest run tests/B16480 tests/{livesound.visibility,livesound.player,livesound.return,livesound.demand,page.seat-visibility,talk.heldword-suspend}.test.ts tests/B{15714,15716,15724,15726,15746,15750,15762,16341,16432,16463} --maxWorkers=2
~~~
