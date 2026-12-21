# B15326 — exit while Sal is fetching a paid lighter

Passed once on X, 20 December 2026 MT. All three starts spent; no rerun.
Base `39a6153eb82cbdbd89e0dfbcfd0e8b23f7c702eb`, tree `b43211cc19dd5d9dfa30b6544a0f7c2d03e57933`.
Only this folder changed. The passing test blob is `4453adb5fd574b70245ec0ceac16f7e71e06f824`.

This crosses two previously separate checks. B15307/B15315 concern the watch.
`tests/engine.refund-return.test.ts` uses a last-stack route and
`tests/controller-exit-windows/windows.test.ts` starts from a beer press.
Here the buyer is solvent, orders by fingertip, folds Help by moving only
the viewer, clears the dial and holds Leave before delivery. Two live
synthetic visits use night.first, seed 1, both controller frames and
sessionInputs; no named presses, requests, forced grips, autoplay or world
edits. The second visit is started with the same keeper and final poses,
not by driving a browser lobby. This is not a headset or audio quality test.

## Observations

Controller times below are post-step world counters; event and cash stamps
are the ticks on those records. A step at tick t gives world t+1.

- House card open 3819, Buy it again 3845, lighter 3871, Buy 3897.
  Order bought.1 cost $10 at game tick 3897. Sal took stack.You.14 at
  4020. Only buy.card, the card opening, appeared among buy cues.
- Help 3999. Dial down 4037 and back up 4078. Peak 46.137 degrees;
  sheet folded to under 25% and rose to full height. During the head
  excursion the shown index drifted 0 mm, stayed within 19.014 mm of
  the 22 mm dial target and left the interlock waiting for withdrawal.
  Minimum of hand/hand and hand/head clearance was 4.978 mm. No reclick,
  pad hold, premature exit or early refund.
- After withdrawal and a full one-second pad hold, one Leave at world
  4226. player_left at 4225 restored $200. One shop refund at 4226
  for bought.1 in reaching_under, one actual return of stack.You.14
  stamped 4226, back on the pile. No delivery or purchased prop.
  night_ended at 4948 reported the same $10, reason left, not a
  second return. Dark lobby at 4984. One storage write.
- Night 2: no bust, $200 in seat and pile, empty shop, Donnie E3.04 at
  12 and Vince E3.07 at 220 with matching non-silent play events and no
  cuts. First You ante at world 378 with $30 from the men. No late order.

## Start ledger

Vitest 4.1.12, unit project, only `tests/B15326/order-exit.test.ts`,
no cache, verbose reporter, 120-second outer limit. Disk gated above
5 GiB before each start. The first two failures were fixture failures,
not evidence of an incorrect order, refund or exit.

| Start | Commit | Result |
| --- | --- | --- |
| 1 | de132e93d9a128d1f746ce6f18830860b7ee6b24 | 7.45 s, failed before ordering: initial 3000-tick ceiling reached at Donnie's ante. |
| 2 | 01902a09bd848082dcd4eeaf0e6ece30b856dd92 | 8.45 s, failed before ordering: line 86 incorrectly treated all activity as poker moves. Move name not logged on this start. |
| 3 | 7eee119dc9dbfd5ebf405df3c3af52c14195d83f | 11.57 s, one test passed. Same approach logged stare.start at 3769. Activity recorded separately; any sale or any poker move other than the one intentional Leave fails. |
