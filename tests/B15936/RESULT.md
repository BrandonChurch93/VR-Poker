# B15936 · Tonic at the receiving head

Passed in one start. The [production change](https://github.com/BrandonChurch93/VR-Poker/commit/f1e119bb229cabc877cbbcf7c7e5446492b1e2c6) changes only src/shop/engine.ts on [X](https://github.com/BrandonChurch93/VR-Poker/commit/b95e17eb6c27c5aad5ef266e36aea3328a3a64bd). The [frozen observer](https://github.com/BrandonChurch93/VR-Poker/commit/6a8f27876ed91e1a5eb8aa29d4ed4500875c4ddd) loads the X engine unchanged via git show in its own source directory. The engines have distinct identities; the other production imports are shared. Engine blobs: 804577500b95a7bdd541a18a018f911061f9248c → ea0597f2d5074d0346f0009dcadb0f147dc4ce59.

## Observation

The [sound list](https://github.com/BrandonChurch93/VR-Poker/blob/b95e17eb6c27c5aad5ef266e36aea3328a3a64bd/sound/sounds.json#L2366-L2392) names the man's head for both cues. The [world contract](https://github.com/BrandonChurch93/VR-Poker/blob/b95e17eb6c27c5aad5ef266e36aea3328a3a64bd/src/core/world.ts#L688-L700) says shop reads the current centre after the men step. The earlier [B15919 observation](https://github.com/BrandonChurch93/VR-Poker/blob/39a4529663a9d37e0d907d2e9f369511f23e6bdd/tests/B15919/receipt.json#L260-L323) showed a 574.237 mm mismatch for Sal, not a level measurement.

Joined arm: live-mode startNight, night.first, seed 1987, no autoplay. Set the regrowth precondition (bald Sal, cut mullet, cut Vince hair), call the real shop useItem shake_on_man and advance the night. Each step emitted exactly splash then grow at the right man, tick and current drawn point; neither changed nor repeated over three more steps. Positions below rounded to six decimals; assertions used exact arrays. The X seat column and distance derive from the matched engine comparison using those same positions, not a second joined night.

| Man | Joined tick | X seat (m) | New point for both (m) | Offset removed (mm) | Joined splash, grow (take/gain) |
|---|---:|---|---|---:|---|
| Sal | 30 | 0, .74, −.4 | −.003529, 1.218371, −.707696 | 568.795 | 0/1, 1/1 |
| Donnie | 64 | .4, .74, 0 | .868324, 1.270593, −.006841 | 707.745 | 1/.858221, 0/.971058 |
| Vince | 98 | −.4, .74, 0 | −.823082, 1.328836, .031749 | 725.765 | 0/.966176, 1/1 |

Paired arms: 27 comparisons, each a fresh X and changed ShopEngine, live emptyWorld tick 1203, real shopPlayback with equal random streams. Each man had nine cases: joined position, displaced position, out-of-room clamp, missing head, origin, below floor, NaN, Infinity and short vector. Other actors and the predicted next head had distinct decoy locations relative to the target. Both engines received shop.under and shop.slide control hooks for Sal plus real open and shake uses. Every X pair had the legacy seat; only the first three cases per man changed, both rows at the expected coordinates. All 135 rows per arm compared exactly except the specified 18 positions. No hook or point mutation, no stale aliases after moving the position array, no duplicate on cursor resync. In each fresh paired arm the five take/gain pairs in order were 1/.876474, 1/1, 0/1, 0/1, 1/1. The joined arm instead retained successive stream draws.

## Run record

No prior dedicated tonic head-position run found in the available history. Hair recut and release-seam coverage is separate; neither was rerun. One isolated test, one worker, zero retries or timeouts, 2026-12-21 08:03:33.457–08:03:38.768 UTC. Estimate 50 s, hard stop 100 s. Command 5.308 s, Vitest 4.1.12 duration 4.72 s, test 699 ms, exit 0. Free bytes before and after 17,385,668,608.

    NO_COLOR=1 timeout -s KILL 100s npm test -- --config tests/B15936/isolated.config.ts tests/B15936/tonic.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose

No purchases, hand gestures, audio rendering, panner, level, listening or headset claims. This checks event placement and unchanged settings, not voice/rest margin or final PCM. No generator, analyzer, broad suite or type check was run. No installation, paid call or media work.
