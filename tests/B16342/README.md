# B16342 — where the pocket cue actually occurs

Tests and observations only, from lead/join-b16334 1330216283c50b7c6efd57b80ef3bdbb9f83e79b (tree 640e13cbab3838948b95487c05840b09d01fc572). No product or stock-test edit. The stock sound plays from the felt at the man's fixed seat, not his hand. **All three men** genuinely top up. At every grab all 20 new stacks are hidden; the right palm at that mark is the defensible hand anchor, not an already visible banknote. No evidence here that any pocket opens.

## Timing and position

One shipped-manifest night.first seed 1987 capture prefix, unmodified autoplay, no staged hands, balances, clips or orders. Stopped at 68392 with game.over false. Game's first man_tops_up per man ($200) at event ticks 39306, 63146, 68285; seen in state one tick later. Saved the first action windows in memory, posed each tick consecutively on each tier with built reach and Sal's giver. Read the marked world at T, not T+1. Palm is the midpoint of hand_R and middle_1_R after drawAt, as in src/scenes/men/topupmoney.tool.ts. Both tiers match at the recorded 0.0000001 m precision.

| Man | Since → grab (step) | Logged at, m | Drawn palm x,y,z, m | Seat error mm | First 20 riding (delay) | Separate money.roll |
|---|---|---|---|---:|---|---:|
| Donnie | 39308 → 39329 (5) | .4, .74, 0 | .6794672, .6716746, −.1838889 | 341.446 | 39340 (+11) | 39354 |
| Sal | 63148 → 63188 (10) | 0, .74, −.4 | −.1214269, .9678870, −.5227809 | 285.923 | 63212 (+24) | 63236 |
| Vince | 68288 → 68314 (6) | −.4, .74, 0 | −.7114927, .8813709, −.1084547 | 358.854 | 68324 (+10) | 68345 |

The raw first listed new stack at grab is respectively 372.622, 348.920 and 354.398 mm from the palm. It is not drawn. At the first drawn tick, the stack closest to the then-current palm is Donnie.39, Sal.37, Vince.39, respectively 164.800, 164.969 and 22.518 mm from the earlier grab palm. These are distinct from the first listed raw stack, not a tracked path of that one stack. Drawn means not flagged hidden by drawnOnMove; occlusion still matters. Vince's closest first riding stack has jacket in front of its center on a ray from the player's nominal eyes.

## Geometry and limits

| Distance from drawn palm at grab, mm | Donnie | Sal | Vince |
|---|---:|---:|---:|
| File-only palm on same step | 50.990 | 6.973 | 12.274 |
| Puppet own.jacket front marker | 494.739 | absent | 149.072 |
| Nearest point on named skinned jacket mesh, film | 48.865 | 76.765 | 0.621 |
| Same, rough | not a separate mesh | 76.381 | 0.532 |

Donnie rough: tests/men.collargap.test.ts identifies satin on the painted donnie_body. On the recorded direct file step, 2,352 main-pass satin triangles put the closest point 48.860 mm from the saved drawn palm. Film's same control gave 48.865 mm on 7,176 triangles, matching the animated film measurement to printed precision. **The rough cloth number is a file-step proxy**, not a second live measurement. Neither proximity nor the eye ray proves visible cloth contact. On film, Vince's palm center is 18.194 mm behind the jacket's first face on its ray; Sal's is 93.700 mm in front; Donnie's ray misses the named torso jacket. No inference about every finger, garment layer, headset, hearing, or other seeds.

The saved log contains measured coordinates and events, not full replayable worlds. The puppet's handR is sourced from poseOf (src/scenes/sal/puppet/system.ts:940–945; pose.ts:179–180 uses a chest-relative jacket target), not the final skinned palm. Its precise error and direct-seek parity on the original worlds are unknown. No game rerun was made to fill that gap.

## Implementation recommendation, not applied

Keep the authored 0.25 grab (src/scenes/sal/puppet/actions.ts:546); do not substitute the 0.55 roll or wait for cash. For the existing money.jacket mark alone, keep source seat:<man> and supply an explicit room-space at in src/sound/system.ts stepMarks when a genuine live top-up, matching fresh stamps, current clip and uncut action establish the palm. Otherwise retain stock placement. The log (src/sound/log.ts:163) prefers explicit at. The live panner (src/sound/player.ts:46,892–893) uses that static point for this effect. Offline sourceTrackOf (tools/mix.mjs:599–634) assigns no special track to this one-shot; tools/lib/mixer.mjs:487,713 starts at the same at. No source rename, new event, player or mixer rewrite is needed for a static origin.

The remaining work is a shared deterministic pose reader for that tick, not hardcoding these measured coordinates. Ground it in the seated body tracks with the actual draw corrections: Vince/Donnie's guarded reach, jacket delta, lift, turn and arm solve (src/scenes/men/reach.ts:1633–1645,1791–1813), Sal's separate built performance. Validate against both tiers including direct seeks before using headlessly. A registered renderer alone would leave capture inconsistent. The raw clip, front marker, table path and any later stack are not equivalent anchors.

## Execution

15 ignored copies checked against manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. Dec 21 UTC; raw logs here give disk gates, input hashes, boundaries, timings. Serial process-group limits include 3 s kill grace.

1. 45/90 s prep, 0.404 s exit 0, clean pin and hashes.
2. 200/400 s, 86.194 s exit 0: vitest run tests/B16342/pocket.test.ts --maxWorkers=1 --no-file-parallelism --reporter=verbose, 1/1.
3. 170/340 s, 14.017 s exit 0: same flags on tests/B16342/satin.test.ts only, saved measurements and direct file poses, 3/3 (5.371 s), npm run typecheck 0 (8.602 s). No second engine run.
