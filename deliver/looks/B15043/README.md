# B15043 · Private D · 20 December 2026 MT

Base df7cd43343ac660a526380394ec247e0c1c9a1b0, tree ac53c98b5351fca394098a4934f3709a4f5bcaf0. Local joined simulation, not a deployed site, renderer, browser or physical headset. No paid work.

## Why the floor path was missing

The stock below-table release of a guide could not fall: letgo.ts checked even the zero-velocity candidate for staying over the felt, then computed a return. floor-pickup.ts reserves the old footprint of a bought item, not these two guides. The floor sweep had no view or reach check, and moved an ordinary guide directly to a man's hold before the timed path.

Only an actual player release of the original player-owned guide already entirely below the felt and beyond the rim over bare floor falls here. Existing gravity, speed cap and floor contacts apply. On/above-felt tosses, tracking loss, cards in play, money, purchases and thresholds are unchanged. A reachable floor guide now uses the existing guide lift and throw.

For a settled free guide outside the player's reach, exclude a man only when even his whole configured standing height from the seat cannot span the horizontal distance minus the guide's bounding radius. This is a sufficient condition for impossibility, not a new estimate of arm length. Ambiguous cases retain the ordinary handback. The far case reads both live head samples via sight, checks both ends and the destination outline, and lays the same piece at home. No fake actor, timer, duplicate or queue. While looking at it or its place, it waits rather than popping in. A player who never looks away can continue play but does not get an in-view teleport. Table initialization sets out the guides anew. No separate exit/reentry run.

## Final observations

J3: four live night.later cases, seed 1987, hands on, autoplay off. Stock script plans poses only; headsetSource takes controller grips, trigger/squeeze and head. No direct world writes or named inputs. The right hand takes the house card, carries it over the near rim and lowers it by the seat. From [0.22, 0.56, 1.25] metres the moving hand opens; maximum measured wrist-to-shoulder distance during the carry and opening is 0.701565 m rounded up (BOUND.reachM 0.71). The guide rests at [0.22, 0.0005, 1.8714555]. The seated reach line ends at z 1.274. All three men fail the generous full-height test.

- Watched: exit 326, floor 384, rest 394. Home visible for over 180 ticks; source in view with home behind at 717; undisturbed until both hidden, back 809. No man cue. Turn back, free at centre, pick up with left, put down. Two physical antes, fold, payout and new deal by 6563. Twenty distinct cards, physical piles and pot match game: $160 + $180 + $260 + $160 + $40 pot = $800.
- Early turn while still holding: floor 420, home 430, no exposed settled floor tick.
- Blocked: die set down at [0.005, 0.748, 0.2859999] over the home. Still on floor while both places hidden; remove die, turn away again, back 1032.
- Near: exit 326, floor 373, Donnie 380, airborne 424, settled 456. One handback, 130 ticks from exit against 180 allowed, peak 56.186 mm per return tick.

All four check unchanged money, pending action and pot, no wager/spend/knock, no duplicate and actual opposite-hand reuse. The guide inspection event buy.card is not a purchase. Head turns can start and end a stare at Sal. Stock regressions cover both guide kinds; only the house card has live far-drop evidence. The lift follows existing piece motion; this is not rendered proof of finger contact or a look.

## Logs and attempts

Raw logs include UTC start/end and exit. No stock timeout changes. Commands from the repo root:

- J1 (26788, 60/120 s), J2 (38904, 45/90 s), J3 (41094, 60/120 s): node_modules/.bin/vitest run --project unit tests/B15043/guide-floor.test.ts
- T1 (38534) and T2 (31124), 30/60 s: node_modules/.bin/tsc -p tsconfig.json --pretty false. Both exit 0.
- R1 (71500, 60/120 s): node_modules/.bin/vitest run --project unit tests/table.letgo.test.ts tests/shop.section7-joined.test.ts -t 'THE BAR, the (house|ranking) card:|the (house|ranking) card let go beside|takes and returns all three things|returns a house card shoved outside reach'. Six selected tests passed, 37 not selected. Includes 120 + 24 clean releases per guide.

J1 failed 4/4 at initial reach, ticks 279/283. J2 logged the actual buy.card inspection at those ticks. Aiming at the ranking card physically picked up the adjacent house card twice, so two cases failed. Two house-card cases passed but the empty withdrawal rapped the felt (420 far, 414 near), uncharged at ante. J3 explicitly takes the house card, raises the empty return above the rim, meters the opening stroke too and asserts no unintended actions. All four passed. No further attempts.
