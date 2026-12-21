# B16203 — Consent on the release edge

The change in 736ff183311634a89946716ba701c7e607339eed, parent 04558ed03a54a82bb3687d14c869b74be0e0c641, limits the visibility check to a transition from holding the keys to releasing them. No later tick turns an ambiguous release into a stake. A grip kept closed and a previously deliberate release remain valid.

Ten independent live offers used seed 7 with the existing short-bankroll fixture and only the five player's cards from LOSE_H1. The game reached the offer at 9108 with deadline 10308. At 9191 the left hand acquired the ring. The controller and 25-joint reader yielded identical event ticks in all five comparisons. The tests drive the actual session adapter with simulated device callbacks, not physical hardware.

| Input | Visibility block | Accepted release | First reading | Sole stake |
|---|---|---:|---:|---:|
| Normal opening | None | 9257 | 9276 | 9348 |
| Already open before interruption | 9258 | 9257 | 9276 | 9348 |
| Held through interruption, opened later | 9257 | 9269 | 9288 | 9360 |
| Opened while obscured at 9257; later regripped | 9257–9260 | 9579 | 9598 | 9670 |
| Returned open at 9257; later regripped | 9257 | 9576 | 9595 | 9667 |

For both ambiguous releases, 200 additional ticks passed without intent, reading, move or stake. The same ring rested beyond the line and the offer stayed unchanged. The shortcut parser and table eligibility guard accepted a fresh Y in this state, without sending it to the game. The subsequent stake came solely from picking the ring back up and releasing it visibly. No missing hand, viewer gap, inserted move or key press occurred in these sessions.

| Dec 21, 2026 UTC | Group | Estimate / ceiling (s) | Elapsed (s) | Free bytes before | Result |
|---|---|---:|---:|---:|---|
| 10:35:16 | Setup | 30 / 60 | 1.706 | 17313873920 | Exact parent, 62 pipeline TS files |
| 10:35:43 | Focused | 180 / 360 | 90.941 | 17313665024 | 10/10 |
| 10:37:19 | Typecheck and unchanged keys offer | 50 / 100 | 18.422 | 17313640448 before each | Typecheck 8.903 s; 6/6 in 8.735 s |

The three raw logs preserve command output and terminal codes. All commands used the verified external copy, 15/15, with no retries. The original longer B16188 diagnostic was not rerun. Its incomplete baseline and this shorter fixture have different lead-ins; compare consent and events, not absolute ticks between fixtures.
