# B15524 | Keys deadline, final start 3 of 3

Green on [B15529](https://github.com/BrandonChurch93/VR-Poker/commit/b483f71ed2784d8f062d1a52a968e32b0b950bb7), tree aac340ca0b62edbe0c1026811bc13fa04db57090. Only src/talk/engine.ts changed (blob 76d2504c5e5d8ca26a4a812c5eda0dbdc983d377). Same fixture, helper, lock and runner as [the red](../second/README.md); [startup failure](../first/README.md) counted. 7/7, exit 0. 2026-12-20 21:40:33–21:40:36 MT, 2.807 s wall, Vitest 803 ms, tests 175 ms; estimate 45 s, cap 90 s. Exhausted.

Seed 1552001, shortBrokeConfig with stacked LOSE_H1 and WIN_KEYS, real night and talk adapter. The two bench controls separately checked the independent timer. This was not physical input, playback, a hosted night or a full regression.

| Decision | Pending | Goodbyes and outcome |
|---|---|---|
| Stake 7867 | False | Won 11080. Later kept 12867 triggers B12.19 at 12926–13082. |
| Stake 7868 | False | B12.09 at 7880–7964. Won 11081. Later kept 12868 triggers the only B12.19, at 12927–13083 before end 13108. |
| Leave 7868 | False | No B12.19. E9.03, E9.04, E9.05 from 7913 to 8530. |
| Timeout 7868 | True | Kept 7868. B12.19 at 7868–8024. |
| Refused knock 7868 | True | Refused then kept 7868. B12.19 at 7868–8024. |

[Raw ANSI](raw.log) SHA-256 dcc4758e95fc124e3d570470415d68e2e67fe6bc901eb971e3939d6bd04b35a2. [Command and guards](gate.log), [timing](timing.log), [exit](exit.log).
