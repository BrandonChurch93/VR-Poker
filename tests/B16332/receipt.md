# B16332 — Shaking a physical instant print

Base 0cec9b999f0f0692eb5121ed3f165f98d9c6786a (tree 14739680f99715ab2bf9042df8fdcc2ef16fee39). RED 567ec077962b59796888188e304214ba7a74f718 (tree 0618d2cfa6a2b4c993ea3638f5eb92706e5eb2f3). GREEN 72784d42a96d98cb575bb0d1385fef64e30a8dbe (tree 44bf9ffda167bb7dd7cb6aa152c804142cc26fe5). The GREEN group ran with the RED commit checked out plus the recorded file changes; SHA-256 before and after generation in logs/green.log. The live test's digest is identical on both runs.

## Observations

The requirement is sound/sounds.json:1941. In print.test.ts a live seed 37 night uses native mouse shop touches and camera handling, followed by controller input frames on the right trigger to lift and shake the paper. No scripted press, world edit or injected hold. The independent boundary cases in guards.test.ts use constructed snapshots.

- RED: camera.print at 2268 sourced from camera between shot and charge. No sound for either physical shake. Both assertions failed.
- GREEN: camera.shot and camera.charge, in that order, at 2268 at the camera [0.1499989,0.9500012,0.2899993]. One use.camera.shot.sal. Print record print_1 (developedAt 2508) corresponds here to physical sheet made.1, landed by 2334, pinched at 2369.
- Measured first shake 2418–2473: camera.print at 2438, before the three-second recharge boundary 2448. Second shake 2559–2600: camera.print at 2579. Each starts 20 ticks into its gesture at [0.0893947,1.0350145,0.372261], exactly the paper's tick position, not the camera. Source thing:made.1, play, non-looping, takes 0 then 1. No additional plays through release and landing by 2790. This checks world.sound.events, not rendered audio or a listening test.

## Scope

items.ts keeps shot and charge at exposure. hears.ts reads tracked, settled pinch and actual sheet displacement; four opposing strokes of at least 45 mm within 0.7 s, motion 0.9–4 m/s along one axis. One cue per bout with 1.1 s per-sheet cooldown surviving release. Separate histories reset on gaps, hand or grab changes, loss, ejection or invalid motion. engine.ts keeps the precise source for this cue alone. No new RNG calls, gameplay state, visual edits, mixer, player or sound-system edits. The paid takes use the existing sound selection path. No global RNG equivalence claim.

Official inventory generation moved the cue to hears.ts:2243 via system.ts:1330 and engine.ts:990/2083, also refreshing stale line references. Both formats of both takes present; 48 of 49 rows PLAYED, pre-existing tape.load exception unchanged.

## Three groups, December 21, 2026 UTC

1. 11:57:49 setup 3.623 s (estimate 180, kill 360). Verified 15 copied blobs against manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, exact base and local audio materialization.
2. 11:58:33 RED 16.160 s (120/240). Unit project tests/B16332/print.test.ts alone, 1 failed.
3. 11:59:48 GREEN 147.739 s (240/480). npm run sound:played -- --shop-music, then unit project tests/B16332 plus ten untouched stock files (see log), --no-file-parallelism --maxWorkers=1 --reporter=verbose --no-color. 104/104 (38 new and 66 stock), 12 files, Vitest 134.12 s; tsc --noEmit exit 0. No retry.

Logs retain trial observations, file hashes and disk checks; workspace path replaced and trailing whitespace trimmed.
