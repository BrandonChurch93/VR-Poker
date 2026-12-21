# B16247 — live placement of the paid shop slide

The live delivery uses one voice at its original time. It retains Sal's position until the table first supplies the order, then follows only that order during its slide. The player copies the active uid, item and phase start while reading the row. This avoids guessing a landing or selecting a later serve when loading is delayed. No changes to event production, capture, mixing, game decisions, asset files or pins.

## Revision chain

| Revision | Commit | Tree |
| --- | --- | --- |
| lead/join-b16243 | 7b08cf0143d63c1616388ca70a2c566a25a15517 | f7b4fa73ca9354a9cd29448bd9195dd25f34f0be |
| tests/B16247/slide.test.ts | 28bb16bc012fdd550357caf4f9c0fcd3bc96e60f | 6c1ea999fc4bfa47a6fd595ccda4d9cf00e68314 |
| Observer correction only | 628558adb31f02f865717a738212b6b3f05a8a4e | 595fb1fd6f1161a14df8fcd151158dccd36acda0 |
| src/sound/player.ts only | 490deccc03b7671f543b9fce8e9478d128af7cd9 | 65c0738b38d7204564ac196824ae7f84cc157d98 |
| src/sound/PLAYED-SHOP-MUSIC.md only | f0bdff77e64dd5d6960008dd50bea80fc1966109 | 2215a1f5c64083e9abe27eaefe6241bc981d38c2 |

Both inventories were regenerated before verification. The only diff was the additional non-writer citation src/sound/player.ts:1116 on shop.slide, line 16. The 89 game and 49 shop/music rows and all verdicts remain unchanged. Verification logged the source HEAD with this generated file still uncommitted.

## Three starts, Dec 21 2026 UTC

| UTC | Log | Estimate / cap (s) | Wall (s) | Free bytes before |
| --- | --- | --- | --- | --- |
| 10:57:28 | b16247-setup.log | 70 / 140 | 1.521 | 17312301056 |
| 10:58:28 | b16247-red.log | 80 / 160 | 8.722 | 17311789056 |
| 10:59:12 | b16247-verify.log | 200 / 400 | 43.100 | 17311641600 before each command |

Package and lock identities and all 15 external reference hashes checked before each command. No fourth start, retry, hardware, listening or typecheck.

The original run passed two controls and failed eight cases. Seven isolated cases showed a static Sal panner instead of the active object's position. The live paid flare reached its unspawned slide edge, but the observer counted two page panners instead of one and failed there. This is **not** a measured pre-change paid motion trace. With approval, the observer alone was corrected to count starts by the loaded slide buffer and follow its output graph. The red log was retained, not rerun.

The final serial run passed 88/88: slide 10, shop.serve 6, livesound.player 44, livesound.played 17 and livesound.playedshop 11. The paid shop.flare route left the single Sal log entry on tick 747 and started at tick 748 with zero offset. Its original panner exactly matched bought.1 on all 80 states, from tick 749 at (0.191018, 0.859, -0.524818) through tick 828 at (0.25, 0.759, 0.16). The purchase registered at 827. A two-second fake buffer keeps the voice observable through landing; this does not extend actual playback. Isolated cases cover the unbound bowl cue, stale phase, cancellation, replacement, missing item, pickup, away, night end and delivery. These check panner ownership, not audibility.

## SHA-256

    d43c563a954be1a08d04651387f9b428a564b0a5355a707bb36bbfda86ff1ffb  tests/B16247/b16247-setup.log
    169a951d4cfd8208302b9f08af46f989e4ffc4bc34f5789d87300c356ae50235  tests/B16247/b16247-red.log
    7b2d9389fd83faf1eaa5aaa694c9fc7f401adeea5fb5cce48e04b2849b7cb495  tests/B16247/b16247-verify.log
    f8423833aeb1bcf69e2f742e9cd9583608870e6b59837c06d39aef851bf1cdf7  tests/B16247/slide.test.ts
    0eb58b8c833ac77771b16eea400b6926eaf6c3a72b9cc4925cd3cefe53aa41bc  src/sound/player.ts
    c798b2f6879c51a2ea032e700aec439348602fa9afe06056725c7db547d03bef  src/sound/PLAYED-SHOP-MUSIC.md
