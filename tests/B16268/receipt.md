# B16268: two paid floor deliveries, live 1060

The same-side controller took both original objects on the first close and lifted them, well after delivery. The window was sustained, not a need to catch Sal's shove. Both required a substantial downward lean in this probe; the bowl is near the edge. This is evidence of access under the game's seated geometry, not comfort, discoverability, headset tracking, or equal access with either hand.

## Reproduction and guards

- Clean test commit 067d4f5e1700280646c3a24b79cdbe6e34c555a9, tree 3ac557d2dace2ba4b96bc5ba0246302e52b0831c, on observer 19e716b2ed2729717e9491e388683116ffbd80be over B16262 bb8d190d1fb9e75cdea02b4c8dfb7ad86001c1fd tree 1904ed23c3fde09c46b6f860d1833220b23519f3. No product changes.
- Start 1 (10/20 s) switch, same UTC second. Start 2 (120/240 s grouped, fail-stop) 38 s wall: npm run typecheck 12.846 s; node_modules/.bin/vitest run tests/B16268/floor.test.ts --maxWorkers=1 --no-file-parallelism --retry=0 --reporter=verbose 24.234 s, one passed. External copy manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and all 15 checked before each operation; 8257957888 / 8257843200 / 8257900544 bytes free respectively. See [switch](switch.log) and [check](check.log).
- [Test](floor.test.ts): one uninterrupted night.later live hand, 1060. Same seven physical fingertip buys as B16265. Controller grip poses, trigger and squeeze only, no named holds, extra presses, world changes or forced turn. World 292–6114: pending You ante, hand 1 step 5. Seven debits, $200 to $120, $30 pot; no faults. Deck and ledger monitored. No further play after the pickups.

## Movement and window

Times below are post-step world numbers except the recorded native path ticks. See check.log lines 84–101. Both are Sal serveOrder floor paths (src/scenes/table/bought.ts:378–427,469–496): byFloor, side 0, no palm, zero arc. The objects are created away under the table and slide out, not dropped from the felt by another hand. No subsequent drift from first sleeping rest through 5064. The same coordinates are still present before the respective closes.

| Paid ID | Away | Native from → rest tick | First port candidate (m) | First asleep on floor (m) | Right close → held lift |
|---|---:|---|---|---|---|
| bought.2 whiskey | 1525 | 1571 → 1603 | 1573 (.2975,.140,.5938) | 1604 (.352,.140,.860) | 5265 fist → 5369 y=.518 |
| bought.6 full bowl | 4210 | 4266 → 4288 | 4268 (.3152,.025,.6049) | 4289 (.340,.025,.720) | 5790 pinch → 5894 y=.25858 |

Candidate means present in tablePort.all, not proof of a successful in-flight close. The right shoulder-to-center distances were greater when first exposed (956/1063 mm) than at rest (914/1040 mm). Neither had a better early opportunity at that first exposure. No loss of candidacy through 5064 after first exposure. At 60 Hz, even by 5064 they had already rested for 57.67 and 12.92 seconds respectively. The actual close edges and lifts, after the seventh purchase, are in check.log lines 106–111 and 123–127. Both hand.holds and thing.heldBy agreed. Whiskey was put back before reaching for the bowl. The bowl retained 30 peanuts throughout the lift. A loose floor bowl is not an open nut dispenser (src/scenes/table/peanut.ts:61–85); the test took the bowl itself.

## Reach limits

These are explicit probe bounds, not a claim the optional REACH or BOUND switches were enabled. Both are off. Shoulder follows head displacement; no added shoulder pull is needed. During pickup, peak head displacement was 349 mm against 350. Peak wrist from translated shoulder (both inputs and solid hands) was 492.32 / 526 mm against 540 stretch and 560 bone sum. Peak controller grips 505.41 / 594.79 mm against 600. Downward head displacement at close was 334 / 341 mm. The bowl is not a casual upright reach.

For each side the log gives an optimistic necessary distance test: lean + wrist stretch + local palm or pinch offset + max(radius, half-height) + 42 mm grab tolerance minus neutral shoulder-to-center distance (src/hands/system.ts:805–835). A positive result alone does not establish pickup. At rest right margins were +221/+55 mm; left +78/−68 mm. Even allowing 560 mm of arm instead of 540, the left bowl is short by 48 mm at rest. Only the right hand was used to close because both deliveries were on the right. Left whiskey is unproven. No product remedy proposed from this result.
