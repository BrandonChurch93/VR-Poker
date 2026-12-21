# B16337 — The catch that repairs Vince

RED, not a fix. The second man's cut disappears when the right hand closes on a falling bottle, before a settled grip or a deliberate application. Do not merge this evidence branch as green.

## Provenance and limits

Base lead/join-b16334 1330216283c50b7c6efd57b80ef3bdbb9f83e79b, tree 640e13cbab3838948b95487c05840b09d01fc572, parent 09eab40f06079d83d3d67c7a282a137626e07680. Production and stock tests unchanged. src/shop/hears.ts SHA-256 917bed7182a71d18571f37b1fa5352d3b70e1c49ed7ce0acb47c586285407664 in both trials.

1. 12:10:15 UTC Dec 21, 2026 setup 0.809 s (estimate 180 s, kill 360 s). Verified 15 copied references against manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 before branch switch; audio/FORMAT.json tracked and present blob 32db6a0b515180eb46200ead3eaf40f857f2bd29. See logs/setup.log.
2. 12:11:16 UTC 23.028 s (180/360). Commit 81c976ad56be14b5c078285a9f0b6f41745634c4, tree a594f2c4f5dcf9d4e952282a0b20c24e0f1008f9. Original test SHA-256 55d3f06d891e08176cea8dc48b29bb021f58c03f722f7131ae3b8fbcca32664a. One failure, tsc 0. Missed catch, not a product failure: with the right wrist still at 1.851871 m the palm was too far above the falling bottle. See logs/miss.log.
3. 12:12:17 UTC 25.261 s (240/480). Commit 14f2c3ca04e6c793f24ee43b10e5141e34453f9d, tree 3ae9baa7fae450bf80acdfd1bdd085e07747e76c. Test SHA-256 03fdfad4cf3819e8f11e8b0199fd704b37d793c1f343e669181705aa52f130ea. One test failed, three related assertions; tsc 0. Changed only the new test: lowered the empty right palm by 32.5 mm twice, recorded additional observations and assertions, extended the observation tail. See logs/red.log.

Both test groups: node_modules/.bin/vitest run --project unit tests/B16337 --no-file-parallelism --maxWorkers=1 --reporter=verbose --no-color, then node_modules/.bin/tsc --noEmit. Copied-reference and free-space checks in logs. Workspace path replaced and trailing whitespace trimmed. Three groups used; no fourth launch or post-fix run.

## Physical route and timing

Live engine, night.later seed 41 at the player's pending ante. Two shop buy presses and standard scriptedHands reach-and-take steps only for setup. No scripted uses or writes to world state. For cuts, application, release, catch and subsequent reach: controllerHands with wrist poses, squeezes and triggers, no named holds or presses. These are deterministic input frames, not headset footage or a listening test.

- Cash 200 → 170 → 140 dollars. bought.1 clippers and bought.2 tonic, each 30, both owned by You. The left pair cuts Vince at 1952 (mask 4), Donnie at 2051 (mask 2). Right bottle opened at 2148, repairs only Donnie at 2167. Vince stays cut; no phantom debit.
- At 2402 the bottle rests 411.84 mm from Vince's drawn head. Release at 2403. The empty hand descends only on 2404 and 2405. Bottle crosses 400 mm in free fall at 2405, then 387.00 mm at 2406 with no holder. The wrist is still from 2406 through 2439, confirmed by measured position and velocity. The index trigger is open.
- At 2407 the right hand catches bought.2, gripBlend 0.1428571. Immediately use.tonic.grow.vince dispatches, mask 4 vanishes, and tonic splash/grow events are at Vince's drawn head [-0.7622936986884201,1.3075871276194229,-0.0021604886019512375]. The game receives this event at 2408. The first deliberate movement with the bottle starts at 2440, 33 ticks after the repair. Expected: no event and Vince still cut until the deliberate movement; exactly one Vince repair after that, not before.

## Reaction evidence, separate from the hand fault

The cue is the original dispatched tick, gesture onset is gesture.since (not the previous simulation tick when first visible in the log), voice refers to the line play event, caption to the first recorded UI caption. No audio or renderer modified.

| Man / line | Cue | Gesture onset | Voice | First caption |
| --- | ---: | ---: | ---: | ---: |
| Vince cut G5.06 | 1952 | 1956 | 2661 | 2669 |
| Donnie cut G5.03 | 2051 | 2056 | 2052 | 2095 |
| Donnie repair G5.11 | 2167 | 2244 | 2303 | 2338 |
| Vince repair G5.12 | 2407 | 2412 | 2751 | 2755 |

Vince's earlier “Even it up.” plays from Vince.mouth and is captioned after both men's hair is whole. His “We're even.” follows. Both still point to their own causes. The test records the first physical commitment and does not count or claim any repeated gesture. It does not demand that historical lines be suppressed.

## Diagnosis for integration

src/shop/hears.ts worksHeard arms an explicit trigger only once seated, but the automatic tonic path reads the prior trail across the period of free fall and counts a new arrival during grip closure. Separately, the sheet of hair changes at dispatch, not when a voice reaches the front of the queue. Preserve continuous held motion, the same-man seam, fresh explicit use, and the bottle's open state. A new grip needs a fresh origin through seating without consuming the next intentional move. No viewer-gap-only restriction: the input contract keeps ordinary hand readings alive.
