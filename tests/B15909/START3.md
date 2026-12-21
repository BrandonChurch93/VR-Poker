# B15909 · start 3 (final) · GREEN

All five cases passed. Detached product 464c7ac4e25de1810f74335c1531617468856957 (tree 76279ab8413194328904e1439b334c4a04e59b36), straight off K d8a0d5513b025d26397e7275f453e69c736a6820 (tree deca7a6a86e261053128cd1a0afae0b9549bda8c). Product delta only src/shop/system.ts (4c36637c42bdb01795c4ba198bd467e30d64b2f0) and src/shop/touch.ts (c6718f019f67b7b9caf86e4788ab6dae8127180d). The baseline for start 2 was bd10b962, not K; this is not a same-parent A/B.

Only the untracked observer from cc62fa4ef4c29fb048e2d6b354aa2f8818a1b2ad was added to the detached run directory. Verified SHA256 94401f9d1534d21cf6226dde41df27c5ca49df1a069d0ffd9d78d6fb3e71cc11. Same Node 20.20.2, Vitest 4.1.12, command and 35/70 s bounds as start 2. Free 8,395,419,648 bytes. Exit 0; wall 18.669 s.

    timeout -s KILL 70s vitest run tests/B15909/buy.test.ts --maxWorkers=1 --reporter=verbose

World ticks after stepping, Buy / debit / delivery:

| Case | Start 2 | Start 3 |
|---|---|---|
| Visible | 540 / 541 / 1072 | 540 / 541 / 1072 |
| Interrupted after acceptance | 540 / 541 / 1072 | 540 / 541 / 1072 |
| Hidden crossing | unintended 540 / 541 / 1072 | deliberate 626 / 661 / 1192 |
| Blurred crossing | unintended 540 / 541 / 1072 | deliberate 626 / 661 / 1192 |
| First visible crossing | unintended 540 / 541 / 1072 | deliberate 609 / 610 / 1188 |

On start 3 all three interrupted crossings registered physical contact at 540 without ordering. Neither continued contact nor an 8 mm rebound and return ordered anything. After 60 mm clearance a new tap produced one order, one $20 debit and one flare. All five ended at $180 with the ante decision pending. Browser-shaped session in Node, not a hardware, rendering or wager test.

Raw local SHA256 1485e8437802679ce366b51ec3eb68550352e39bd28c976e08f9aa45b1ffc373. START3.jsonl retains all 34 observer records in order: strip ANSI SGR then retain lines starting with `{"scenario":`; omit runner text and paths. Start 1 failed at CLI parsing, start 2 was red. No starts remain.
