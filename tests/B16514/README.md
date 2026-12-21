# Released spray after a refused wake

The old loop, not a duplicate, remained connected after its owner's stop. The unchanged focused regression fails on 53bae18c78b45138b0291c2f91340ea2e3fd3889 (parent 3b019415c5284aa799a15e670c8e1b92620ef874) and passes on 28eef98c9a185f32516d0cb8a91d8bc080eaa90f. That candidate changes only src/sound/player.ts. The [regression](../B16509/refused-spray.test.ts) blob is e09571bf676b7dd6ac4ef18cecddf6db0815f989 in both. This evidence child is not needed to integrate the change.

## Measurement

The real shop charged 20 in-game dollars for a hairspray. The test supplies the settled grip and tracked control samples. An open finger arms use, a squeeze starts the stream after the burst, and opening again ends it. No sound rows are inserted or edited. The shop's play (613) and stop (625) share id and key spray.stream and source thing:bought.1. Stop is not a loop row. The live shop no longer reports a stream and the sound log no longer counts one open.

The same visit and log continue after an owned wake rejects. The first completed view of the stop is tick 626. One tick short of the three-tick fade, both versions still have the original loop connected. At 629, before retry at 659, and on return before the first running draw, the red version shows one start, still connected, target 1, no stop. Even the immediate draw schedules a stop a further 50 ms away. The candidate stops at frozen audio time 1.4166666666666652 and disconnects at 629; neither retry nor that draw revives it. The five other cases pass on both: ordinary release, still held, early retry, pending success and fresh same-key squeeze.

The writer [stops an old can before changing cans](../../src/shop/items.ts#L551) and [names the old owner on the stop](../../src/shop/items.ts#L726). Only a started paid spray loop under that same key is eligible. An unread play, different identity or different owner blocks attribution; a position update carrying no new source does not. No rows are consumed by this check. The existing refusal callback and suspended draw share the same check. The held-word, tape, flame, pour, pressure, loader and one-shot guards in the group below are not a full suite.

Production shop, sound draw and visibility watcher with modeled events, refusal, trusted input, local transport and FakeAudio graph using shipped Opus lengths. No actual keyboard sequence, browser policy, device, PCM, listening or headset measurement. The ordinary desktop release route is static evidence: [focus loss](../../src/main.ts#L267), [tip key up](../../src/hands/sources/mouse.ts#L6904), [spray release](../../src/shop/hears.ts#L1033). No paid work. ElevenLabs 0/0 credits.

## Commands and receipts

December 21, 2026, UTC. Each run used the repository root at the named clean commit, matching installed dependencies, and VRPOKER_REFERENCE_COPY pointing to a verified detached copy (manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15 checksums). The red was not rerun. Each command was bounded by timeout -s KILL at the indicated ceiling. Both typechecks exited 0 without output. Each raw log is the merged stdout and stderr, including ANSI.

~~~bash
# B16509, regression-only commit
node_modules/.bin/tsc --noEmit
node_modules/.bin/vitest run tests/B16509/refused-spray.test.ts --reporter=verbose --maxWorkers=1
# B16514, implementation commit
node_modules/.bin/tsc --noEmit
node_modules/.bin/vitest run tests/B{16509,16480,16463,16452,16448,16447,16446,16432,16400,16341,15762,15750} tests/livesound.{player,visibility,held,return,loader,demand}.test.ts tests/talk.heldword-suspend.test.ts --reporter=verbose --maxWorkers=2
~~~

| Group | UTC | Estimate / ceiling seconds | Available bytes at start | Outcome |
| --- | --- | --- | ---: | --- |
| Red setup | 14:51:40–45 | 150 / 300 | 6909612032 | pin, dependency match and copy verification |
| Red tsc | 14:52:25–35 | 90 / 180 | 6720466944 | exit 0 |
| Red Vitest | 14:52:37–44 | 60 / 120 | 6720479232 | exit 1, 1 failed, 5 passed |
| Candidate setup | 14:53:20–22 | 60 / 120 | 6720475136 | regression pin and copy verification |
| Candidate tsc | 14:53:43–52 | 90 / 180 | 6719602688 | exit 0 |
| Candidate Vitest | 14:53:54–14:55:57 | 150 / 300 | 6719602688 | exit 0, 239 passed, 19 files |

SHA-256:

~~~text
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  B16509-tsc.log
fed1f7dbf14ba092b73f2a8d8b7a6d1b94fdc7cabe30e1c39a38d3921f7364e5  B16509-vitest.log
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  B16514-tsc.log
dd19c26f1bf6ddb0f3361606f312dbf3810d599b84cdfa5def4ac8cd3bdb2edd  B16514-vitest.log
~~~
