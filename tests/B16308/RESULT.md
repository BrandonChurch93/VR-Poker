# B16308 · Flight from the tick after launch

Both instrumented panners held the launch point even when the rocket had landed 2.0390193721492693 m away. After the change, both matched rocketPoseAt on each of 180 flight ticks. Both offline trackers matched the sampled positions including negative pre-roll, pop and spent endpoint. See [captured stdout and failure excerpts](MEASUREMENTS.md).

## What was measured

Stock use.bottle_rocket.launch preset, shipped list, makeWorldTake. Actual purchase bought.1; launch at absolute tick 940, rest at 1120. Both unkeyed rows retained their original tick, gain, rate, source, offset, fade and launch coordinates. The launch file contains the whistle and pop. No added sound row. The first panner command is the launch origin. At +107 both panners matched the drawn pop [0.642953753590986,1.6680404185380424,-0.929604427388235].

The live test drives the actual player on recorded states with a stable two-row log and instrumented Web Audio using shipped Opus lengths. It is not a live headset session, listening test, render, or hardware measurement. The mix uses the two emitted rows and shipped PCM, unchanged listener and changed-only slice excerpts. Full flight PCM repeated exactly; controls omit the shop history. The separate pre-roll check uses tracker samples starting 70 ticks into flight. Mounted onset is covered by B16180; this flight measurement is not a mounted launch.

The red live test's first-read-at-107 assumption was wrong. One-shots past the existing live grace must not start. The baseline printed the landing positions before that assertion failed; it did not print an aggregate live maximum. The corrected fixture requires two late records and zero starts, plus a first read at +8 that starts both and follows through +24. The original full flight, PCM comparison and negative controls remain. No scheduling changes.

## Chain on agent/b16308-flight

- Base e021abdcc50dc6de3d84a903b261fc0502514b12, tree c1985023b34f4e961de945a7b70ab92b5bb64c11.
- Test first db8410f1846ddaf5e2118e6269ada5f40d95dedb; red blob 67bdcff1bb5166a2abe5be0941a4025c2abbed90.
- Late-read expectation 36c5a5f08e681406df93164796e2b3e9200b0ab0, then grace check c123fe1d383d966e6ab4435a7179acf6f2e6a6e3; final test blob 7ca59e42beb10a9646c277a3edb5ff711565cf9e.
- Product only 8d32f390946c8b83c6447d2af9c5935742284c3e. Blobs src/sound/flight.ts 4b3d971c0a56404e643cc7fb508d9095898b2a32, src/sound/player.ts 8972226442960600e0237b491e9e7ac1d56e238e, tools/mix.mjs 208d9ccb476a2afca6257a1c57b0c0ea1f788492.

## Starts, December 21 2026 MST

1. 04:34:24, pin and read-only history (2/4 min); 17,634,152,448 bytes free. Checked 15/15 via out/work copy against manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and again before each verification.
2. 04:35:05–29 (code 5/10 min, test 90/180 s), 17,632,563,200 bytes free. Vitest 4.1.12, 19.56 s, exit 1. Three tests failed; one incorrect late-read assumption as described above, both flight paths fixed in place.
3. 04:36:32–04:37:12 (code 6/12 min, group 150/300 s), 17,632,325,632 bytes free before each component. Vitest exit 0 in 19.43 s, three new checks, all five original onset/placement checks in B16180 and four stock live player/panner checks passed. 41 unselected. Default typecheck started 04:36:55, exit 0. No reruns.

```sh
node_modules/.bin/vitest run tests/B16308
node_modules/.bin/vitest run tests/B16308/flight.test.ts tests/B16180/rocket-sound.test.ts tests/livesound.player.test.ts tests/livesound.places.test.ts -t "follows both one-shots|renders moving shipped|never retargets a replacement|locates only the|keeps the existing placement|names each row it counts late|follows a sound carried|panner"
npm run typecheck
```
