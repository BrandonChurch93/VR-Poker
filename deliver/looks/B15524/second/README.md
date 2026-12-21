# B15524 | Keys deadline, start 2 of 3

Red on [645d98779](https://github.com/BrandonChurch93/VR-Poker/commit/645d98779d6927ca553d59b7ac6ef5c32fe4eea6) at [the event comparison](https://github.com/BrandonChurch93/VR-Poker/blob/645d98779d6927ca553d59b7ac6ef5c32fe4eea6/tests/B15520/keys-deadline.test.ts#L109-L110). Two failed and five passed, exit 1. 2026-12-20 21:38:59–21:39:02 MT, 3.115 s wall, 856 ms Vitest, 212 ms tests. Estimate 45 s, cap 90 s.

Same runner and frozen test as [start one](../first/README.md), explicitly exporting the already verified reference directory. No tracked changes. Seed 1552001, real night and talk adapter with stacked LOSE_H1 and WIN_KEYS, starting money 10, zero rolls and one stack. Not a live headset test or audio playback.

| Choice | Game events | B12.19 | Result |
|---|---|---|---|
| Stake one tick early | Staked 7867, won 11080, kept 12867 | Trigger 12867, line 12926–13082 | Pass |
| Stake at deadline | Staked 7868, won 11074, kept 12861 | Trigger 7868, line 7868–8024, absent at real expiry | Fail |
| Leave at deadline | Left 7868, never kept | Trigger 7868, line 7868–8024 before E9.03 | Fail |
| No input | Kept 7868 | Trigger 7868, line 7868–8024 | Pass |
| Refused knock | Refused and kept 7868 | Trigger 7868, line 7868–8024 | Pass |

Both separate timer bench controls passed. The two failing traces show pending true, but the failed comparison stops the subsequent pending assertion.

[Raw ANSI](raw.log) SHA-256 833474378f92c286609b05e9d3309142914ba90d8babad5b11a14ce1ab4c4285. [Command and guards](gate.log), [timing](timing.log), [exit](exit.log).
