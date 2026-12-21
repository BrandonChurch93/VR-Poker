# B15371 · tracked first-hand visitor

Prepared only, not executed. This is an external input and observation helper for an unmodified, separately identified private static player. It is neither a game change nor evidence that a hand succeeded. It must not be bundled in the player.

- Base Z: `5a9c9c423abbccf161af9fd7eac26e97108ce085`. Record the actual player revision and package hash separately.
- Script: `out/work/B15371/probe/device.js`, SHA-256 `ed2ef785e79ca9104719ae0828cc4ee5a7ba2d03e9d59dc15c75c9879ee22c78`.
- Operator reported zero previous managed starts of this specific route at commissioning. No start, test, build or GPU use here. Prior script, controller and mouse work is not a new entitlement to repeat any of those routes.

## Operator contract

Use IWER 2.9.2 before this init script, the stock real-time player (seed 2, no preset), a fresh visitor and a real trusted Sit click. Do not pump frames, modify game state or simulate time. The device always uses hands. Verify the initial seat transform is approximately [0, 0.4, -0.9] metres with identity rotation. Save early checkpoints, including errors, under an external deadline. Do not retry a rejected step inside this visit.

1. Await tracked hands and hand 1, actor You, ante. Capture the baseline. Await `visitor.path('pick')`; require left holding stack.You.14. Await `visitor.path('pay')`; check empty hands and actual $10 debit. Pot changes may include other players.
2. Wait for You, turn, before_draw, hand 1 and rowCount 5. Allow the row to settle. Await `visitor.path('fan')`; require right holding fan.You with fanCount 5. Preserve the five IDs. Await `visitor.path('fold')`; require release and actual folded state. A release alone is not a fold.
3. Observe the remaining players without input. Require actual hand 1 result and payout: compare all seat balances at push_pot and end_hand against the winner list, pot decrease and any remainder. Stop at the next You ante request, hand 2; do not stake again or Leave.

## What to retain

- Save `visitor.read()`, `await visitor.grips()` and whole frames at milestones. The latter API samples a subsequent XRFrame, not necessarily the same tick. Check two hand sources, both sides, 25 finite position/rotation tuples each and the game's tracked source kinds. Named poses contain local-floor xyz, quaternion xyzw and radius. Wrist is also reported in room space. A hand gamepad is not a controller switch. The optional playByJoints bit is meaningful during applicable holds, not at rest.
- Save `visitor.summary()` even on failure. Observed frame counts are not simulated tick counts. Check skippedTicks, maxTickDelta, rowsOmitted, event gaps (inclusive missing indices), kindCounts, notBothAfter and faults. Entries in events have observation tick and native event, including its own tick. Absent entries are unknown. Rows keep at most 160 changes; intervals retain at most 24,000 samples. Dedicated release, fold, payout and next ante snapshots are independent of that row cap.
- For samples with a view, compare totalDollars and the independently summed four seat balances plus pot with $800 virtual. Check cardIds (all physical cards), deckCount (unique IDs), indexCount (unique physical card indices) and myCards (seat You). All three deck measures should be 52. putIn is hand contributions in stacks; seats, cash, pot and toCall are dollars. No unobserved balances or events are filled in.

The observer and left trajectory adapt [B15333](https://github.com/BrandonChurch93/VR-Poker/blob/e9f339a0081a370e7af0aaa83afa7cca832f999f/out/work/B15333/probe/device.js) and [B15273](https://github.com/BrandonChurch93/VR-Poker/blob/e9f339a0081a370e7af0aaa83afa7cca832f999f/out/work/B15273/probe/device.js). The hand mapping follows [hands-map](https://github.com/BrandonChurch93/VR-Poker/blob/5a9c9c423abbccf161af9fd7eac26e97108ce085/tools/emulator/hands-map.ts). The flat right-hand carry adapts [B15016](https://github.com/BrandonChurch93/VR-Poker/blob/22248275fb8e25d08de77d1e2e5c7bd2373d5be5/tests/B15016/fold-streak.test.ts), a synthetic test, not a prior successful static visit. Actual wall-clock performance, acceptance, event coverage and physical headset behavior remain unverified here.
