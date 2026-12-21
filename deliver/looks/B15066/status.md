# B15066 — a paid peanut thrown from the player's side

21/21 named first hits: Sal, Vince and Donnie in each of seven active hand stages. No substitute catch, assigned outcome, named use, injected collision, direct velocity or object edit. F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0 and test 2c6b4c2bee49ddabc323a8c949ff43cfa70d9592 have the same src tree 1866ee5e9f6b26568dc5021e9e258a13f9acbb61.

Each case starts night.later, seed 1060, live engine, autoplay off. Scripted finger inputs tap through the house card during ante. One $10 house debit at 700; bought.1 is a full bowl asleep on the table. Closing the fingers in the bowl removes one serving and makes peanut.0 from bought.1. The hand grips it, lifts and draws it back, swings and opens. Extraction follows B14895; stroke adapted from B15065 e67b954, stage convention from B15059. Poker uses ordinary legal shortcuts, not physical poker gestures.

Stage means the pre-step view at first contact, not at release. The single input tick of deal requires a throw during shuffle: pickup to contact measured 167 ticks in ante, so start 167 ticks before the predicted deal tick. All times below are simulation ticks in hand 1.

| Contact stage | Release | Hit and dispatch | Game receipt | End Sal / Vince / Donnie |
|---|---:|---:|---:|---|
| ante | 1506 | 1520 | 1521 | 6028 / 5852 / 5864 |
| deal | 1640 | 1654 | 1655 | 5684 / 5684 / 5684 |
| before_draw | 1808 | 1822 | 1823 | 5684 / 5684 / 5684 |
| draw | 2914 | 2928 | 2929 | 5980 / 5840 / 5844 |
| after_draw | 3651 | 3665 | 3666 | 5876 / 5684 / 5880 |
| showdown | 4564 | 4578 | 4579 | 5704 / 5524 / 5524 |
| pot | 5094 | 5108 | 5109 | 5704 / 5524 / 5524 |

Every last-held centre was (0.16, 1.05, 0.46) metres. Release wrist z ≥ 0.4619 m. There were 14 unheld air samples including the release tick, then a first hit on the intended man, exactly one matching heard throw and dispatch, and one matching thing_done next tick. No refused presses or moves. Each $160 pot went to You; final balances You $310, Sal/Vince/Donnie $160 each, plus the $10 house debit. The per-seat ledger and physical money check are at settlement. The total with debit and pot, and all 52 card IDs and faces, were checked every step (120,477 across the 21 cases).

## Limits and attempts

- pea-ante1.log, pea-ts1.log: 6589d9e. Typecheck green; three ante calibration failures preserved. Directly lifting above the bowl left the wrist 0.694 m from the fixed seated shoulder at the start of the stroke, outside the 0.60 m test bound. All three had actual named impacts but these are not counted as passes.
- pea-matrix.log, pea-ts2.log: 2c6b4c2. Lift for five ticks, draw toward player for ten instead of only lifting for fifteen. No test bound, timeout, physics or product change. All 21 passed in 214.49 s and TypeScript passed. Maximum swing distance 0.5582 m or less, peak requested wrist speed under 4.56 m/s. Commands and results are in the logs.
- **Not an unleaned reach proof.** Picking up from the served bowl itself requires 0.731 m from the fixed shoulder, separate from the stroke. This simulation proves input, flight, dispatch and playability, not headset ergonomics, visible animation or delivery of spoken responses. No render or live deployment.
