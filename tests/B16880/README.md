# B16880 — shared clipper clearance, paid desktop stroke passes

Base 2495da7cb9db2db100d6c0d5041927f83fba4359 includes the B16871 tooth classifier and B16877's red evidence. Production delta: src/hands/port.ts, src/hands/table-port.ts and src/hands/system.ts only. No changes to the shop, motor, rig, release, mouse, table solver, camera or assets. Do not bring the B16877 red diagnostics into a normal test suite as tests to pass.

## What changed

The hand's held sphere has a 16.5 mm radius for clippers. The table checks an upright solid with a 32 mm radius and 16.5 mm half-height. It could move the tool alone after the wrist and fingers were placed. The optional table port now queries that same table keepOut at the proposed grip. The hands system applies its translation to the clay wrist before publishing the grip, then constrains the wrist to the leaned arm and step bounds and runs ordinary hand clearance again. The measured source, local grip, curls, velocity history and collision solids remain untouched.

This requires a named settled clipper grip, desktop projection and no stereo, bodied hands, headset field, viewer gap or recovery transition. The new loop is bounded at eight iterations. Unobstructed grips without collision lag are left alone. If no common solution is found, the original hand result and ordinary final table carry remain authoritative. The preview does not replace the table's axis history or heldRound traversal. This is not a proof of rigidity for impossible configurations, fast sweeps around a post, every camera source or every player.

## Measured paid route

The live engine used night.first seed 877, autoplay off, byHands, room.v1 16:9, 70° vertical. Finger taps bought one stock unit for 30 in-game at tick 5035. Left/right/left palm turns with Shift-wheel, releases and a final right pickup used the same physical item. The first 1,063 tick/event pairs in final.log's TURN input record compare exactly equal after JSON parse to the B16877 turn.log input; only a move and up at 8420 were added for the final release. No hand, target, tool pose or game state was provided to the live engine. The two read-only contact memories in the test are diagnostics, not the source of the cut.

| Check | Actual engine result |
|---|---|
| Wrist and grip | 2,146/2,146 settled samples coherent through release. Zero table-to-grip shift. During the approach through retreat, maximum wrist-to-local fit error 0.000080 mm or less. |
| Safety | No positive finger penetration measured with shownCurls and depthInHeld against the final metal; 4 mm limit. Peak wrist step 36.66654 mm or less at 60 Hz (2.2 m/s), max lean 441.400/450 mm, arm 559.9991/560 mm. Peak source-to-clay lag 5.804 mm or less, not grip displacement. |
| Negatives | 96 motor-off in-gate samples quiet. Legacy false centre at 7859 was vetoed with teeth 74.32 mm outside radially. Of 322 running in-gate samples, 226 were outside teeth and 96 reached paint. |
| First physical cut | Tick 8055, NDC (0.670625, 0.51675), exactly one painted sample of 39, zero skin samples, nearest normalized ellipsoid radius 0.995717. Signed finger depth −0.04385 mm, wrist lag 4.620 mm, displacement 0. Donnie mask 1, moustache whole. |
| Consequence | One use.clippers.mullet.donnie / G5.m02 and clip.cut on 8055. Given and Donnie G5.03 on 8056, G5.r01 on 8319 and Sal G5.04 on 8528. Motor on 7803, off 8401. Both hands empty and the unit on the table at 8629. |

The first unsafe event in B16877 was at 8045 with 9.54 mm displacement and 6.86 mm finger penetration. It is not credited here. This is an engine and emitted-event result, not a rendered frame, audio playback, headset run, Sal stroke or confirmation of easy discoverability.

## Test record

Three starts including setup. Start two retained in first.log and check.log at da1ff7ded63cd81b29e7846f3f107d1f26098bc9: five scope controls passed, the paid test omitted G5.01 in its expected purchase sequence, and the compiler required --ignoreConfig for explicit files. Start three asserts both purchase lines, cut and response ticks, release and projection isolation. final.log and type.log: seven tests passed in 26.20 seconds, focused TypeScript exit 0. Scope controls compare complete 90-tick fixture paths with and without a neutral hook; glass, keys, tonic, bodied clippers and no-projection clippers do not invoke it. The desktop positive control does. Those fixtures are not used as gameplay evidence.

Run from the repo root with the sound list metadata present:

    node_modules/.bin/tsc --ignoreConfig --noEmit --target es2022 --module esnext --moduleResolution bundler --strict --skipLibCheck --resolveJsonModule --types node,vite/client src/core/facts.d.ts tests/B16880/*.test.ts
    node_modules/.bin/vitest run tests/B16880/ --no-file-parallelism
