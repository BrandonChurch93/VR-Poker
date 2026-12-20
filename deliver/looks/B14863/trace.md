# B14863 — two paid rubber balls, one left hand

YES for simultaneous flight. NO for preserving the first hit's response. One matched test failed at lines 186–190 (five missing consequences, not five trials). No retry.

## Observations

- Both runs: spent one stack twice at 194 and 940, served bought.1 at 880 and bought.2 at 1527. Both asleep on felt before play. Left grip bought.1 at 1593, release 1680. Tracked throughout measurement; maximum measured shoulder–wrist distance 0.490 m, wrist step 0.06630 m, head step 0.00459 m.
- Only overlap: left grip bought.2 at 1693, full blend 1 before release at 1700. Both awake, unheld, airborne at 1700–1704 inclusive before impact. The second ball lands on felt at 1715, never hitting a man in the measured interval. Control keeps bought.1@1680 as latest release; overlap has bought.2@1700 instead.
- Both: bought.1 hits Sal at 1705 at [-0.00009590270177481375,1.1748937499999996,-0.46346812834808615] m, 2.1194067474557894 m/s. Compared the two raw B14863-path arrays after the run: all 45 [tick, bought.1 record] pairs identical including positions and velocities. Both still sound ball.table at 1713.
- Control: ball.throw_at_man heard 1705, use.ball.head.sal raised/dispatched 1705 (G3.m08), given and game thing_done 1706 for 1705, ball.head from Sal 1705, Sal temper 0→1. Overlap: none of those receipts; temper 0→0. The physics hit survived, not the attribution.
- Observed dialogue IDs: none in either measurement window through 1800. G3.09 is a script candidate, not an observed start. This comparison cannot establish whether a later line plays.

## Execution record

External runner free_card_visitor reported 7.8 GiB preflight, approved copy checked, clean test SHA below. Local worker under 5 GB, no local build or run. Runner commands, once each:

~~~sh
timeout 300 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/use-matrix-b14857/ball.test.ts
timeout 120 npm run typecheck
~~~

Vitest exit 1, 1/1 red, 10.38 s. Typecheck exit 0 per runner. Raw logs here are byte copies from agent/darts-visitor-b14858 at 733a6f38736e79ebff40b5aa430ad7d428f5b689, deliver/looks/B14863-run/. SHA-256:

- ball.log: d82b9000200afd4a45cc44412d1b42e9ebbb3bd9bb8328ccfefa971de0e672e5
- typecheck.log: 898ed995a22fbf0d3179f4c1c73c769925cf6b4e6c10a32da5ee7cbcd567e6e1

Product: 802f114e207b3ee382032ad9355de4de2dd112cf. Additive test: 398dd7308d9b93815059645595fc1e0fa4598fe2 on agent/use-matrix-b14857, tests/use-matrix-b14857/ball.test.ts (SHA-256 eeb50b1b7a69f337b3d084aba1e8fc17440df1f9d5e8c91b70af19daed6bad0c). No product changes or historical test changes. Not a manual or hardware signoff.

## Eligibility before the trial

Stock permits a second order. kit/13-SHOP.md:37–41,66,98; config/showcase.json:1219–1222,1300 ($10 each; per-kind ceiling 9), src/shop/cap.ts:64–66 (8 bought things in room). src/shop/buying.ts:348–363,375–390,401–442 allocates distinct order IDs; boughtThisNight at 881–882 records first service, not a ban on duplicates. Each order gives one fist-grip ball, not a multi-pack (src/scenes/table/kinds.ts:70,127). Existing tests/bet-before-service/seat.test.ts:128–149,199–201 orders ball twice and checks both payments. This is evidence of intended stock eligibility, not simultaneous flight.

## What the code predicts

On release, src/hands/release.ts:12–14 replaces lastHeld and letGoAt for the hand. At impact src/shop/hears.ts:91–135 looks up the striking ID. Thrown cards, quarters and individual made crackers have separate provenance; for a ball it checks the latest release on each hand. If neither matches, it discards the hit before classifying it or adding a heard key. The head check at 148–151 is downstream. See src/shop/system.ts:1005–1043,1171–1177 for the shop call and catch path.

Sal never catches a ball. src/shop/items.ts:369–395 and script/shop_events.json:223–235 specify head → use.ball.head.sal / ball.head / G3.m08, body → use.ball.hit.sal / hit.body / no scripted moment. Both add one temper point. A moment key is not a played line ID.

Separate, not tested here: src/scenes/men/looseball.ts:32–54 also reads lastHeld for exposed-tip knocks. tests/flight-tracking/looseball.test.ts:55–84 checks losing an empty-hand sample while retaining the first release, not releasing another object. No inference here about cigar or pick replacement, other men or other props.

## Trace key

The staged seed and trajectories feed simulated tracked grip poses and squeeze samples through headsetSource. The right fingertip taps the house card. No supplied use, catch, impact, spawn, direct world mutation or forced velocity. Both runs in one test use identical desired wrist paths; only the second left squeeze differs. The test rejects presses and autoplay.

B14863-stock: shop spends, game spends, orders and settled objects. B14863: holds and releases, hit, hands hearing, event dispatch, game, sound, line starts and temper. B14863-path: up to 45 post-step snapshots labelled by the pre-step tick, [tick, held ID, grip blend, latest released ID, ...[ball ID, place, position m, velocity m/s]]. The air list requires both paid objects awake, unheld and in air; only entries before first impact count as evidence of pre-impact overlap. A missing prerequisite is not a demonstrated attribution failure.
