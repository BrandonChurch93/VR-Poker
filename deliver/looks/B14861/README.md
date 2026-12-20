# B14861 — physical purchases, felt fuse and return to play

**RED. No joined ignition, retirement, recovery, payout or second deal proved.** Clean base 802f114e207b3ee382032ad9355de4de2dd112cf, branch agent/fuse-comeback-b14861. Only a new test and these receipts. The physical nights use night.later, seed 1987, live, byHands true, autoplay false. Only production mouse/keyboard events enter the game. No input presses, poses, moves, game state, ignition or jolt supplied. No headset or browser coverage.

## First failure before use

18969b4078690d7543cae372980b5bdd996238a1, first-red.log. Physical ante from stack.You.14 accepted at 768. The player had five real cards at home on tick 1703 and $190 with $40 in the pot. The mouse picked up the house card, turned it, switched hands and pressed the category, item, Buy and Back on each order. Two money_spent events to the house: firecrackers $20 at 2291, lighter $10 at 2884. $160 remained. Both items were served and asleep by 3417. The 1 mm row check stopped this first test there, before any fuse inputs. Do not run that historical test beyond the failure; it contains an unexecuted held-string continuation.

The final test retains the 1 mm check as a failing soft assertion so later observations are possible. CONTACT in right.log includes post-step tick, right hold, right wrist, house card, card.3 and card.6 positions in that order. At 1757 both cards were at home. Card.3 first moved at 1758; card.6 at 1759. Both reached their displaced positions by 1764, **before** the first house_card hold at 1765. At 1770 both were asleep, 23.779 and 23.480 mm from their homes. This was not a jolt or a charge effect. Both failed the same check at 3417. The log also includes table event rows filtered for hands, those two cards, the house card and bought items.

## Three distinct resting-string observations, all red

Every felt run used the same paid items and physical placement. The stock section7 target (−0.12, 0.36) was not free. At 3695 the independent standingLayTest returned false and freePlaceNear returned (0.163018, 0.231075); that diagnostic is not a claim that the mouse used this alternative. The first released centre at 3711 was (−0.001005, 0.359988), 118.995 mm from the goal. At 4117 the string rested on felt at (−0.117753, 0.408346), 48.399 mm from the goal. Its end was at (−0.090655, 0.748652, 0.478280).

| Test commit | Receipt | Result |
| --- | --- | --- |
| 0911d392426a0d685fd078677482737e5641f685 | offscreen.log | Left paid lighter taken. Fuse projected to y = −1.070013. In-view assertion stopped the test before sending any out-of-view input. |
| c526dde02dbc37c6b76b37170dd8a8f0e17bb46c | left.log | Empty-space look down, then left paid lighter. Fuse in view (−0.13819, −0.87317). Flick 4578. Wick gap at the aimed endpoint 57.110 mm, both unlit and lit. No jolt at 4808. |
| f8c14a1a81b61b44a269525c8622c76c11d3097a | right.log | Same look and resting fuse, right paid lighter, left empty. Flick 4566. Minimum recorded lit gap 137.128 mm. At 4796 wick (−0.108732, 0.892232, 0.470361), in view (−0.17601, −0.52301), 144.930 mm away, including 143.580 mm vertical. No jolt. |

The hand choice followed a static check using the stock lighter's production gripFor and carryPose with its centre 30 mm above normal resting height, directly over that fuse. Left wick height missed by 51.08 mm. Right nominal gap was 33.13 mm, wrist reach 472.63 mm. That bare pose is **not** the live result; the measured right wick stood much higher. The logs do not isolate which constraint raised it. No range, tolerance, seed or clock adjustment. The felt detector in src/shop/hears.ts requires the lit wick within 40 mm and the opposite hand empty. The logged independent fuse point uses the same built model dimensions as hands.mouse-string.

All FUSE rows preserve the input sequence: tick followed by point (screen x, y, interpolation ticks, rest ticks, smooth flag), look (screen x, y, linear ticks), button (down flag), or key code and down flag. The failed out-of-view target is logged as a request before its guard. Event ticks are the events' own; marks use the world tick after a step. The final test contains strict checks for real returns, retirement, physical fold, payout, next ante and deal. They were not reached. No fourth felt attempt.

## Independent stock controls, not one continuous route

stock.log contains the original control batch on the clean base, exit 1, two passing tests and one failing. The existing guide failure is closed for further trials; do not rerun that batch.

- hands.mouse-string passed. One printed firecracker purchase; stock lighter in right hand, off hand empty. Actual felt ignition at the served position (0.21, 0.74715, 0.15), jolt tick 1942, gap 39.552 mm. One heard use. No second purchase or poker continuation.
- shop.section7-joined passed with supplied shop.buy:firecrackers and light_string, scripted take/put/rest and autoplay poker. Four real row cards, twelve stacks and one roll moved over 50 mm. All 17 returned; last home 224 ticks after the bang, each within three seconds of its came_back row. Hand ended at 5299; next hand lay dealt at 6491. This proves recovery under those supplied actions only.
- shop.seated-18 used supplied orders on calls 30 and 40, actual two-hand mouse inputs. Closest 159 then 155 mm vs the separate held-string 150 mm range; no ignition. No repeat after the issue limit was identified.

Final candidate: npm run typecheck passed. The isolated command was `npm test -- tests/fuse-comeback-b14861/night.test.ts --reporter=verbose`, exit 1. Logs have terminal formatting stripped. The first diagnostic compile needed a GameEvent type narrowing before the first input run. All checks used the external verified reference copy.
