# B15228 · Post-draw betting at the public guest table

MEASURED: Same guest tab, night 2 hand 1, continuing the stand-pat recorded in B15194. No new seat, navigation, game setting or clock change. Times below are Mountain Time on December 20, 2026.

| Live game tick | Observation |
| --- | --- |
| 2713 | Vince drawing. Five player cards, $180 player, $80 pot, $800 total. |
| 3057 | Sal next to draw, same funds. |
| 3249 | Stage after_draw, waiting on Sal to open the betting round. |
| 3337 | Donnie first to act, $80 pot. |
| 3477 | Donnie bet at 3473. Player to act, $20 to call, $100 pot and $180 behind. |
| 3509–3574 | The left hand held stack.You.12, then let go. Mouse drag from (289,378) through (318,362), (346,346), (371,331) to (394,321). |
| 3611–3695 | Second $10 stack of the same $20 call: held stack.You.10, then let go. Mouse drag from (292,381) through (318,369), (347,355), (371,347), (397,340) to (426,331). |
| 3771 | Last move You call at 3768; Vince next. Five cards, $160 player, $120 pot, $800 total. This was one committed $20 call, not two bets. |

All amounts and turns were read from live game state. Adjacent browser screenshots show the visible scene, not the exact sampled ticks.

| Original JPEG | MT | Dimensions | Git blob | SHA256 |
| --- | --- | --- | --- | --- |
| after-draw.jpg | 19:43:36 | 858×458 | 448501065a9a6b0746a26375865121fe335df3f2 | 7c7d0e5388957883707be571d3d1b074514f2456ace9f2f9fa9bb6cb967b027f |
| facing-twenty.jpg | 19:46:51 | 858×458 | ecebc3e1c553ca703f1cffa18d67203867467fde | 7fde9e3df4d612194061871513c0370b235790ef87d7dbb15d3efe7e9efa1c77 |
| called-twenty.jpg | 19:51:04 | 858×458 | 68244b0a55d2ef0704ad2f526034a14053bcbebf | aebeeb316492a629b194640cb881fa00442bd3f190e40432d9a144950376af44 |
| facing-raise.jpg | 19:55:54 | 858×458 | a2366c7a8cf8ce973551ac4a844a5372048e93f3 | bbbedf258efee0d9b301f93430a14b2e44902074a87b0f3602aa77f0b432d402 |
| show-turn.jpg | 20:03:58 | 858×458 | 49bb592d402346e76e6019c64935d104af29dc60 | f2c08f8e4e9712e3927340edff2e3d1d6b99e3537f274be6a39a9a9d767f2576 |
| player-fan.jpg | 20:05:41 | 858×458 | 481581937fe7f0db9c60c0e91704e157af0f8d78 | 64be09571a3d561b818bd4c79f84a192839be305781599c8c6b26b838c93b50a |
| shown.jpg | 20:06:58 | 858×458 | 6f788ccfd691b9be6eb870fe3a7d12961113242f | a7a81f2ed61e9e0770728975b42577cebe8705db9e089795baaf1db9c3a32405 |
| player-pair.jpg | 20:07:26 | 858×458 | c41befd40352683868b3473c353409d821cf2f12 | 67669facb1468b7b7d980ba4b74b469a74354cfb77b7011779853d8fcd7307d0 |
| winner.jpg | 20:18:39 | 858×458 | 1ce5444d55b706f8dd8b0c9eace21126773e0c29 | 1b46d9f04df97d8d53e5b8601abb651227c14c61985f2a42d0ab744093f4e50a |
| kid-takes-it.jpg | 20:19:17 | 858×458 | 9cefbb7c6a6e1a51d173d6e4c9c9be34fd303c1c | 00e027c829b79eee004357d2a8a8cf7569f82d926e8880ff5d1c15cf470d3b0f |
| reaction.jpg | 20:29:32 | 858×458 | 7e92cb6aebe75a1d427b3115d6a5ac9d1804319d | 44a31bb0bedcf4ccf0b159856353eb81b8899316dcccf1126bb7dcc32ad8149e |

## Facing the raise and showing

MEASURED: Vince folded at 3879, Sal raised at 4002, Donnie called at 4105. The player faced a new $20 decision at 4107, with the pot now $180. For this second call the left hand took stack.You.8 (4147) and stack.You.6 (4248), separately. The first drag went from (292,398) to (398,332), and the second from (289,381) to (412,315). At 4396 the last move was You call at 4394 and Sal was pending call_for_cards. Five cards, player $140, pot $200 and total $800.

MEASURED: At 4556 the showdown was waiting on Donnie, and at 4668 it was explicitly waiting on You to show. The player pressed on the middle card at (427,431), holding fan.You in the right hand by 4693. Moved to (466,385), lifted with Up, turned with F to the player (player-fan.jpg), then with F toward the men (shown.jpg). At tick 4881, the player cards had been seen by Donnie and Sal and the next pending action was Sal to show. Released the mouse at (466,385). No additional input was needed to advance to Sal.

## Hand result and announcement

MEASURED: At 4910 Sal said “Pair for the new guy.” At 5210, after all three live hands showed, Donnie had a pair of nines, the player a pair of threes and Sal ace high. Vince folded. At 5394 the game recorded showdown, sole winner Donnie, 20 stacks and $200 pot. At 5750 Sal said “Kid takes it.” The announcement did not itself settle the pot. At 5946 the pot was still $200, Donnie $140, You $140, Vince $180, Sal $140, total $800.

MEASURED: At tick 6462 the table was still reacting to the result, with Sal's line “Ohh, that one stung. I felt it from here.” At the last passive read (2026-12-21T03:30:38.952Z, tick 6546, hand 1), the pending step was end_hand, pot $0, Donnie $340, You $140, Vince $180, Sal $140, total $800. The $200 transfer was confirmed. No second ante was played. Of 98 frame resource timings, 0 were HTTP 400 or above. App failure flag: false. This is not a console audit. The same browser remained open without further input.
