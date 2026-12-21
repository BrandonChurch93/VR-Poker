# B16595 joined XR listener, activity variations and flares

The [checked join](https://github.com/BrandonChurch93/VR-Poker/commit/45d47e5dd8e935c75fd58a1670d7d54c7b5291ba) passed full typecheck and both M178 tiers but failed two inventory equalities. This evidence-only child was not the test target. Three starts total; no retries or changes to the join.

| Start | Estimate / cutoff | Result |
| --- | --- | --- |
| [Setup](./setup.log) | 120 / 240 s | Exit 0. Verified pinned branch, tree, ordered parents, clean sparse checkout, lock and reference copy. |
| [Typecheck and unit runner](./units.log) | 180 / 360 s | Full npm run typecheck exit 0; npm test on 24 files exit 1, 230 passed of 232. B16563 4/4, B16564 2/2, B16571 4/4. |
| [M178 alone](./M178.log) | 330 / 660 s | Exit 0, both tests passed, 220.26 s runner. Stock room.shaders blob 2fb2084325d3d290102f5b715d45ab35b1020eef. |

The [negative assertions](./units.log#L251-L342) are livesound.played.test.ts:200 and livesound.playedshop.test.ts:220. The displayed changed rows agree after ignoring only TypeScript line numbers: cards.pickup, felt.brush, spray.stream, rocket.launch, rocket.skitter, clip.buzz and clip.cut. The exact checks stayed red. No reports were regenerated.

Rough compiled/linked 142/71, wall RGB 117/84/60, 31.094 s. Film compiled/linked 216/108, wall RGB 116/83/59, 182.836 s. Each had zero shader, console shader or GL errors, six slots and one developed photo drawn. The Vite deprecation warning is in the log. This is browser WebGL evidence, not physical XR or an FPS measurement.

## Inputs

Tree 1b68b1c37dab9bcb52b96fed115feb5e99538608. The setup log records both parents. Full kit, tests, src, public and tools were present, with pipeline code, Blender and Vince inputs, and sound TSV. The unit log lists selected blobs. Detached VRPOKER_REFERENCE_COPY tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15/15 hashes verified. Lock blob 311fe9aedbe1735f976057892739a223459a5644. Local dependencies, offline npm, stock frozen-site and browser helpers. Free bytes before each stage exceeded 5 GiB plus 4 GiB headroom.

Logs combine stdout and stderr. Only the generic absolute workspace prefix was replaced with <workspace> in Vitest banners. Original SHA-256 values:

- setup: f59b934c23c22320218d5835f804d7c8a3d93b6a5d9052aa0a72b069511b5ece
- units: 03fb117471c2f0e5480cdc4541c84d6840b0626a1482259081cd9d085e8e4ffe
- M178: a15d1997ac87a30aeac1f2930f4e1e7073a6afa1e30f2459fdfdecd7b4a780c9
