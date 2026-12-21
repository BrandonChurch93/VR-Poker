# B15096 — free rear slip, no visible hand substitution

Product 121010726ab5ac0d10c58a7d948fd909bc93b05d on 3b9b2bfc. Before: bf29f58, deliver/looks/B15093/{facing,away}.log, attempts 1–2. Facing jumped 2.172 m to a supposed Donnie pickup only 3.58° off axis. The nearest man's seat was farther than his standing height plus the card's radius by 269 mm. Looking away did not change the assignment. A visible snap is not a handback. Waiting for a gaze change would let a stationary player block their own hand.

The table now uses its existing eased, distance- and turn-limited way home for this geometric class. It rises on the same side of the chair, clears the rail, and descends face down. It does not claim human contact. The sleeping free floor sweep must find a loose player-owned dealt card behind the seat within table half-width, beyond the reach outline and every man's full height plus card radius, in the live slot of a player turn or draw. No fresh grip, active card toss, script or take. Other cases fall through unchanged. No camera, clock, hand input, game, tracking-loss or renderer code changed.

## Remaining attempt 3/3 — closed

Focused strict TypeScript passed twice (86550 initial, 23578 final). One unit run 66471, tests/B15096/continuous.test.ts, facing only. Existing B15093 controller motion, real headset source, no world writes. No retries. First held exit 1540, open 1576, floor 1605, managed path 1613–1682. First displacement zero, max 49.933 mm, floor settlement turn zero, max managed turn 7.555°. First exit to home 142/180 ticks. Old pickup target stayed within 3.58° of both sampled head axes; closest card center to tracked head 432 mm.

Same card.6, slot 3, exact row, 52 unique ids and values, four held left. No man credit, game move or accounting change through recovery. After a deliberate knock Vince had the turn at 1814, pot $40, player $190. Log includes every fourth position plus transitions; assertions sample every tick.

Limits: one physical right-side slip, before draw. No headset render or stereo grading. Head distance is not per-eye pixel testing; continuity is in shared world pose. Not a general solver for dynamic clutter, crossing simultaneous returns, head motion into the lane, mid-flight turn changes, or arbitrary multiple-card releases. Left mirror and draw guard reviewed in code, not independently exercised. No old routes rerun.
