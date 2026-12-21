# Natural Vince returns on the ordinary table

Two first hands, not two throw trials. Neither lost the purchase. Both chose the existing short roll, so neither answers whether the new velocity preview ever helps a player in a normal game.

## Method

Base 54ab6300284c337c0d9959061fbf501214d6288f. Live mode without rendering, night.later memory, game-selected deck, full systems with no stand-ins, no list edits, stock starting money, 137 starting objects. One shop.buy:hairspray press, scripted finger poses without holds, nozzle feedback using the moving drawn head, then stamped desktop poker keys. No hand event or purchase outcome supplied. Tick numbers are the system input ticks, not the post-step counter.

First.log (lowercase filename) is the initial 409-only test at 4cb4cc5a75669311a344d7922c86a4c7c7663ed8. The second command selects only 613 in the parameterized file; 409 was not run again. The commands including focused tsc are in the logs; select a single seed on the final tree with the corresponding Vitest filter. The test is diagnostic: it logs pickup separately, not a promise that every seed reaches a grip.

## Measurements

| Observation | [409, ante and fold key](first.log) | [613, showdown](second.log) |
|---|---:|---:|
| Vince took bought.1 | 2092 | 2125 |
| Natural hand end T | 6692 | 5944 |
| Ball lane obstacles / active objects before shop | 77 / 0 | 85 / 0 |
| Moving card paths at T+1 | 26 | 26 |
| Max Vince head travel from T through sleep | 2.13 mm | 37.03 mm |
| Asleep on felt | 6719 | 5971 |
| Right hand grip first reported | 6791 | 6046 |
| Shop at T / preceding 120-tick median | 27.26 / 0.132 ms | 32.16 / 0.125 ms |
| Extra reference planner call outside shop | 25.84 ms | 29.39 ms |

Both chose the right hand at (-0.5504, 0.79, 0.1689) and the same 0.38 m short roll. The first gate is how === "throw" in src/shop/vincekeeps.ts, not the activity veto. The released row matched the original planner. Its endpoint (0.11110, 0.26426) is a ball prediction. The can actually slept at (-0.15100, 0.8275, 0.04433), a horizontal miss of 342.14 mm but still inside reach. The same bought.1 was gripped with blend 1, one purchase, no skipped take. The test stops there, not after another spray.

Timing is wall time, not a budget or a benchmark. Two shop observers bracket the real step. The whole T measurement also includes an extra ballBackOf call and diagnostic logging; the shop measurement excludes them. The additional call can affect warm-up; tsc ran concurrently. No clone or throw-preview latency can be inferred here. The 26 moving cards at T+1 were absent from the active set at T.

Do not change a successful ordinary roll based on its endpoint error. To establish a live need for a throw change, first find an authentic player-created obstruction that defeats both roll searches, then check clearance during the actual gather and through sleep and pickup. Neither log is evidence for that case.
