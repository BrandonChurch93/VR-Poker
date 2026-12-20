# B14935 · One abandoned pink ball

The same live-engine drop failed before TABLE changed and passed afterward. Both runs reached the next hand on the same tick with the same money. One unrelated stock darts case timed out: **not a combined green run**.

## Revisions and inputs

- Base lead/join-b14928 c7b76b5f02d38d0390f1b47365a909325e90fa76, tree 6ab437634d7f057d3e702de812cf3728d9702368. The previous TABLE cleanup covered abandoned lighters (B14415) and fallen darts, not a previously held ball.
- First visit d6f8454e6b9d88b6084ebdc3b5163fd46b7a1291, tree 40f429bb348d823ecc2841d145be1e015f756d26: only live.test.ts added. Product f7355eef56283c6bcbbed5c13806116d0b22ebf6, tree 859864eff1ceb20e5cf992200c9ae5fc17af1889: only src/scenes/table/acts.ts (+21). Second visit b9a73d86b751ed7cc551034acce2f68ac1c96166, tree 5984807e7891b51624309b894bafb25ca571da77, adds guards.test.ts. No old test edits. Evidence only afterward.
- Complete deterministic input generator: live.test.ts, identical Git blob ea35b30bdc52f95483dfc21586a1c80bb92b0c69 on both visits. Not a human desktop or headset recording. night.later seed 1987, live byHands, no autoplay. Tick 30 shop.buy:ball via scripted input, not an injected purchase. Finger-only take (no named hold), move the input wrist and recompute joints over 60 ticks to carry the ball to [0.34,0.92,0.86], pause, open fingers, withdraw. Desktop Y 70°, pitch −0.28 radians through both hand gaps sampled by the cleanup rule (before the first hand and after hand one). No prop or ledger writes. Legal A, X, A shortcuts at their prompts. All isolated guard inputs are in guards.test.ts.

## Observed ticks

| Event | Before | After |
| --- | --- | --- |
| Order bought.1 served, grip, release | 850, 907, 1026 | 850, 907, 1026 |
| First floor, asleep at [0.34,0.03,0.86] | 1051, 1188 | 1051, 1188 |
| First ante, fold | 1189, 2064 | 1189, 2064 |
| First unseen hand gap, 120 gap ticks | 4821, not swept | 4821, away |
| Second ante, next player turn | 5083, 6349 | 5083, 6349 |
| Hand two | floor, still loose | away, no loose slot |
| Ledger | one ball order, $170 / 17 stacks | one ball order, $170 / 17 stacks |

No hit, catch, automatic return or skipped hand action on either visit. takeAway retires this physical object, not its purchase record. The pickup stamp is separate from the SHOP flight key. Guard fixtures cover claims, delivery, stock, other orders, partial visibility, invalid eyes, motion, mounting, end of night and a single freed loose slot. No shader changes.

## Results and reproduction

The four logs retain game and runner output with ANSI styling, local root path and trailing whitespace removed. Each vitest invocation used --maxWorkers=1 --no-color. TypeScript --noEmit exited 0 silently on the product and again with the guard file added before its commit. There is no per-tick raw headset capture.

~~~text
results/trial1.log  exit 1   vitest run tests/ball-tidy-b14935/live.test.ts
results/trial2.log  exit 0   vitest run tests/ball-tidy-b14935
results/controls.log exit 1  vitest run tests/ball-answer-b14927 tests/lighter-tidy tests/shop.ballback.test.ts tests/shop.ballplayed.test.ts tests/shop.bounces.test.ts tests/table.ballback.test.ts tests/shop.mounted-impact.test.ts tests/shop.darts-live-gap.test.ts tests/table.bought.test.ts
results/shader.log   exit 0  vitest run tests/room.shaders.test.ts
~~~

32/32 new, 92/93 adjacent, 2/2 room shaders. Rough compiled/linked 142/71 and film 216/108; zero shader, console shader or GL errors. The live darts turn at tests/shop.darts-live-gap.test.ts:229 printed its final MEASURED, then Vitest reported 31,343 ms against 30,000 ms with the shader job also running. This is a failure; the separate recovery row passed. No timeout change or rerun.

The exact darts file blob c8684c6f616cd81250309d782c1416ded18b533c matches B14860 c87d65f5f616c500ae0951dcf4ed21263a4119ac (deliver/looks/B14860/README.md and dartgap1.log: initial timeout, isolated 29,686 ms pass) and B14865 e020301bfc1408d227d952a84a58f4ecabbdf6c6 (deliver/looks/B14865/shop.log: 30,668 ms failed, outer exit 124 before the final diagnostic). Those earlier attempts were traced after the B14935 controls. Treat this route as exhausted.
