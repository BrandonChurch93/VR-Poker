# B14906 · Nobody could collect the money

**§7 failure reproduced.** Vince gets the handback while the stack is still on the floor 1.678 m from his nearest wrist. When its home first clears the camera, it remains in transit for another 57 ticks. This is not a late three-second toss, a demonstrated wrist teleport or a demonstrated instant cash snap.

## Decisive visit 3

Clean e548a5ac8d5f5dacaea62b614346263c5e59421b, product 07fddeca7cceacc0bdf84c825ecbef0f880dc967 (tree 6558cc81396c505f5fa04a864d5effa230dda070). Live night.later 1987, no autoplay. Finger-only ante and first pending turn, then scripted 25-joint inputs through trackedHand on both sides, no named holds or button presses. Not a human headset recording. From 1297 before take to rest, both player wrists stayed within 0.500540 m of their sleeve shoulders every tick (limit 0.56 m). The 145 mm forward lean ended before the swing. Same turn, step 11, $40 pot, four pot stacks and 19 player stacks before/after.

| Input tick | stack.You.12 |
| --- | --- |
| 1328 / 1381 | Left grip / first crossing of table edge, still held. Start clock here. |
| 1421 / 1423 | Real release / outside seated reach boundary. |
| 1449 | Floor. Through last floor sample nearest man wrist 1.665523 m, player wrist 1.289233 m, most generous remaining arm shortfall 0.930722 m. |
| 1458 | came_back on Vince, handback assigned; location unchanged at [−0.396531, 0.003000, 1.640878]. Home entirely inside camera frustum. Vince looks at Donnie. |
| 1499 / 1504 | Home partially then fully outside. At 1504 its centre is 97.388 mm past the plane (stack bounding radius 75 mm); stack still marked man at [−0.457543, 0.818699, 0.663865]. |
| 1532 / 1561 | Launch, Vince looks at You / asleep at home [−0.3276, 0.779, 0.2859]. Exactly 180 ticks from edge, 103 from assignment. |

At assignment the closest shoulder is Vince R [−0.883684, 0.998110, 0.221927], 1.800273 m away. Wrist [−0.634445, 0.809620, 0.188685]; nearest finger bone 1.629435 m away. Straight shoulder–elbow–wrist plus longest descendant bone chain 0.683543 m. Allow 100 mm more grip and 75 mm stack radius: still 0.941731 m short. Other shortfalls: Vince L 1.307, Sal L/R 1.843/1.744, Donnie L/R 1.351/1.603 m. Rough rigs drawn at resulting world tick (input tick + 1). Desktop player eyes at 16:9 with game FOV and planes, frustum not occlusion; complete exclusion is sufficient. No per-frame wrist-speed claim.

## Scope and attempts

kit/13-SHOP.md §7 calls for home on the next unseen opportunity when no man can reach. src/scenes/table/index.ts:978 calls queries.ts:1379–1471 without the view. Nearest seat in x/z wins without an arm test. cards.ts:257–258 lifts this stack; src/scenes/sal/puppet/handback.ts consumes the event. The smallest fault is choosing a man instead of waiting for unseen home. No extrapolation to keys or changes to clock, money or acting.

- visit-1.json · 57fff01a1aa460d58a0fb14463fa1eb27a3085dd · keys released, no floor or came_back, failed route assertion. Negative sentinels are not elapsed durations.
- visit-2.json · dbb6ef266b7bb9461d1a374b6bc4e77b5cc23afd · right cash reached floor and Donnie was assigned, but cross-body pickup 0.747313 m; not relied upon.
- visit-3.json · e548a5ac8d5f5dacaea62b614346263c5e59421b · left cash above. Earlier 0584aafc had an unsupported source label at typecheck only, corrected before playing. Final tsc --noEmit clean. Three visits total, no repeats. Vitest keys.test.ts checks route and ownership, not §7 compliance. Each JSON is the game-only console object from that revision; no product or existing test changed.
