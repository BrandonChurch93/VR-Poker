# B15125 — joint throws and desktop regression

K 12ae87145f6eddabe405728a8561f56d80172ce5, tree 5c39898ec8db97ecf1abb2a0f23d6d1fd754d7cf, clean before jobs. Only evidence added. Logs include exact arguments, UTC start, bytes free and revision; terminal escapes, local directory and empty lines removed. No browser, renderer or full gate here.

## Prior coverage and limits

The six new Vitest paths since J 838a3ca0 came from separate changes. No prior K run of these files was identified. Five eligible paths exercised together; **not** one end-to-end test of a browser keyboard and a throw. Prior durations below are from the historical B15105 and B15113 logs at d2728a31305900086a8ddb3563ace218dff08b0e, not K counts.

- tests/B15105/drink.test.ts omitted. P1 8.15 s failed setup, P2 10.40 s reproduced loss, P3 10.46 s passed with 37 tests across four files. Three attempts spent. From P3 3b4f1ec384c9dc83d9ca9afb4117f40a424d4949 to K the tests/B15105 tree is 78bb9d9937414cb48c3b3de43a5ec8b0533aeb87 and drink blob f322158340f16a6f2086cb852b6d32cf4fc040ca. The reader product changed after P3 (ba81b8d290b95910ce7c5c8738c748187f008575 to 3dc29b75c8a1afd19fc7672fc4d47276d8c77346). Only the latter is identical between d2728a31 and K. This does not prove a K live intervening glass throw.
- tests/B15105/reader.test.ts first exercised in P3, then C2. Camera C1 failed in 10.87 s, C2 passed in 16.95 s including whole and reader. Special passed separately in 2.99 s. K consumes the third camera and reader attempts. tests/B15113 tree 14f02e96e1621141723868dcfeb5cb194d0a4612 unchanged from d2728a31.
- tests/hands.desktop-letters.test.ts had one prior run at f202f8b2; blob 0838ebe5cfb431d7f586d26bd7a7989c384b5119 unchanged. No repeat of browser routes letters (spent) or reverse-tab (separate owner). tests/desktop-layout tree 26d7ec005ad0cbf89f8e2ac40e533604189c05ee from 9494a687169e6551bda4331ce96d19579fcb047c matches K: letters.mjs ce62a81c908a1779922fc59b4b70d2253b17a5ea, reverse-tab.mjs 04a7e68032587f4ebc7116de3eba47402413ed24. Same src/main.ts 1a4fa07ced00b63ad7586e29b53cc056af96e3eb, src/hands/desktop-letters.ts 4be8114466723f81d95e24e611250e8d5c3bb81e and src/hands/mouse-keys.json 3355da596b6b1539a8a27269f9036ff9d5b606c3 from 9494a687. These three are the only src changes from d2728a31.
- B15117 stock 232 and separate 17-grip package were on d2728a31, not rolled forward as K results. Selected distinct desktop input, contact, grip and return paths. No B15027, crowded, darts-live-gap, ignition, haircut or broken-cap attempt.

## Exact K

Joint 24361 (40 s estimate, 80 s cap): exit 0, 17.46 s, 59/59. Reader 3, camera 1 paired, whole 45, special 7, desktop letters 3. In both camera trajectories Sal took one hit at tick 1094, speed 1.600894 m/s, temper 0 to 1, one throw dispatch, one $40 debit, ante step 5 and 16 stacks unchanged during flight. In the variant the intervening release replaced lastHeld with glass.You at 1090. Controlled reader fixtures are not additional live throws.

Stock 78776 (150 s estimate, 300 s cap): exit 0, 237.28 s, 139/139. Desktop shortcuts 67, mouse lean 5, Tab switch and single-card trade to show 10 (both hands, all five slots), mouse drink 8, returned keys 4, B12367 controller card returns 4, closed tracking returns 3, table glass throws 4, release intent 1, mounted impacts 33. These use game-level input or controlled states, not the browser's DOM focus traversal.

K total: 198/198 across 15 files. Two overlapping jobs, no failures or retries. Per-file paths and every case are in joint.log and stock.log.
