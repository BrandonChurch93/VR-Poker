# B14946 — one lost companion, one paid order

The second die of a paid throw can now leave the floor between hands when it clears both view checks and its partner remains settled on felt. The primary stays: shop/buying.ts tracks the whole pair in looseItems under the primary ID. No new pair, refund, order eviction or extra response.

## Exact history

- Base b9a73d86b751ed7cc551034acce2f68ac1c96166 (B14935), tree 5984807e7891b51624309b894bafb25ca571da77.
- Red 50d6ce256a0cea9dbdef6dcc7761b836a39c4408, tree 4250f280b9b1bcfa41693ae2a29743150f720611. Only tests/dice-tidy-b14946/live.test.ts added. The sweep assertion failed: −1 instead of 9393. Type check passed.
- Product 6a6c18e8c28c2eb0e558f158b54729cff65832c7, tree 09bbbb54bedf6b4169bb76721c7db06281d74736. Only src/scenes/table/acts.ts and new tests/dice-tidy-b14946/guards.test.ts changed from red. The mouse test is unchanged. No previous targeted cleanup attempt found; earlier twin hearing and visitor evidence were not cleanup runs.

## What happened

In the live engine, night.first seed 1987, the test uses the mouse source and the three printed-card targets from the B14872 receipt (1120 × 630). It opens the card, selects dice, buys, projects the delivered die, leans with E, presses, releases E, points at Sal's drawn head and opens the hand. It does not supply the order ID to the grip, issue a buy or throw command, or write poses into the world. It supplies an upward input head orientation after both rests to expose a definite out-of-view window, and uses poker shortcuts for ante, fold and the next ante. This is not a browser, headset, visual-occlusion or unassisted all-mouse test.

The LAND records match byte for byte. One dice debit (configured price 10), served at 4600; both gripped at 4874 and launched at 5032. The companion hit Sal first, both dice hit him, and there was one hands.throw.sal dispatch at 5052. The primary showed 3 on felt at 5102; the second showed 4 on the floor at 5130. Both die.rest rows preceded cleanup. The first eligible hidden tick was 9393. In baseline.log the second die was still on the floor at the second decision (10554). In focused.log it left at 9393 and remained away through 10554. Both runs retained the felt three and the single loose order. These are simulation ticks, not elapsed times.

## Scope and limits

The remedy deliberately excludes house pairs, the primary on the floor, both dice down, unrelated throws, a mate no longer settled on felt, deliveries, regrips and later falls not witnessed as part of that throw. It relies on the TABLE throw/rest contract and actual last floor landing, not a shop utterance. Matching throw stamps are not a claim about which hand launched either piece. There is no change to the rules for throwing or hearing.

The independent role fixtures supply states, not physical journeys. They exercise a competing serve and just-served order, missed pickup, a regrip followed by a quiet drop, pending grips and actor claims, the order cap and a synthetic loose overflow. They require current input and hands head readings separately, including bad and missing samples, a marginal centre, and a visible direction even with an intervening object. These are conservative view checks with a stereo allowance, not per-eye rendered measurements.

## Reproduction

Node 20.20.2, installed locked dependencies. From the root set TZ=America/Boise, NO_COLOR=1 and VRPOKER_REFERENCE_COPY to a verified scratch copy of the entire approved directory. refs.log records 15 passing manifest entries and 14 distinct configured paths present. The logs include the exact revisions, disk checks, estimates and hard limits.

~~~sh
# Red only: baseline.log (exit 1), type0.log (exit 0)
timeout 180 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/dice-tidy-b14946
timeout 120 npm run typecheck
# Product: focused.log, type.log, controls.log, shaders.log
timeout 180 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/dice-tidy-b14946
timeout 120 npm run typecheck
timeout 240 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/table.dice.test.ts tests/dice-hearing/provenance.test.ts tests/dice-twin/throw.test.ts tests/ball-tidy-b14935/guards.test.ts
timeout 600 node_modules/.bin/vitest run --maxWorkers=1 --reporter=verbose tests/room.shaders.test.ts
~~~

Product: 36 focused cases (1 live, 35 guards), type check and 57 adjacent controls passed (5 table dice, 19 hearing, 2 twin, 31 ball guards). No full gauntlet, parked darts or timing replays, standalone play build, deployment or payment outside the game.

Both room shader checks passed: rough 142 compiled / 71 linked, film 216 / 108, no shader, console shader or GL errors. The build helper emitted its inlineDynamicImports deprecation warning. Total 95 passing cases on product. Follow-up B14959 concerns a different risk: matching current ticks alone cannot distinguish separate simultaneous releases and are lost when only the primary is picked up again.
