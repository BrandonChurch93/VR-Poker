# B16309 — three held, one parked, one across

The live controller test completes the $40 camera purchase exactly once after the mixed fold. The $60 pot stays unchanged at the fold. The $10 stake unit, payment, shop and game code are unmodified.

## What changed

B16281 keeps all four remaining cards in the fan; B16299 sets all four down. Here the left hand parks card.22 behind the line, then offers card.10 while the right keeps card.3, card.6 and card.14. The headset source supplies controller poses and finger values without authored holds, release destinations, or injected presses.

Only src/scenes/table/index.ts changed in production. The existing pending and accepted receipt now also recognizes one physically gripped fan plus loose settled cards on both sides of the line. It predicts the fan carry from the due tick's grip and compares that with the actual cards before the next carry. The ordinary refused-stack return handles the ten. The existing fold logic discards the two loose cards and leaves the three held cards alone.

## Three starts on Dec 21, MT

1. Setup, 04:34:36, 1.608 s (estimate/kill 180/360 s). Base `e021abdcc50dc6de3d84a903b261fc0502514b12`, tree `c1985023b34f4e961de945a7b70ab92b5bb64c11`. Existing sparse checkout and dependencies. External copies verified 15/15 before each start. See setup.log.
2. Live red, 04:34:54, 36.253 s (120/240 s), test-only `fa6ea25bdac18b372662214ada5f4f128bf128ee`. In red.log:39–52, short stack.You.18 at 5886, parked by 6052, second release 6209, exact read 6241–6313, fold and turn at 6313. Camera debit 6391, three tens taken at 6516, missing .18 at mixed.test.ts:292 (red.log:60–69). Refund at 9101; no camera in 9521 frames. Raw red pushed separately at `bcf044d493fb3b717ca87f47a48487e02ee928c8`.
3. Group, 04:36:26, 196.456 s (240/480 s), `9df52d5eea710162a6613f668d11c4c5095acc09`, tree `f480a4a01eaf18b0f6ab5098d7465a206f381a02`. In group.log:41–57, same sequence and single debit. Sal takes .17/.16/.15 at 6516, .18 at 6816. Debt zero. Serve 7051, delivery 7639, receipt 7640. Night ends at 9801 with keys kept, $0, no refund or referee issue; 9982 frames. Seat and pot reconciliation passed.

The local Vitest binary ran with `run --project unit --no-file-parallelism --maxWorkers=1 --reporter=verbose --no-color`, targeting tests/B16309/mixed.test.ts for red, then tests/B16309 tests/B16299 tests/B16281 tests/B16267 tests/B16251 in the group. Available bytes before setup, red, group and typecheck: 17738899456, 17737895936, 17737605120 and 17737478144.

Group.log:195–570 and 725–735: 535/535 tests in 10 files, Vitest 185.42 s, local `tsc --noEmit` exit 0. The 158 existing tests are unchanged. New coverage: one controller test, 300 table-boundary positives (150 assignments per hand), and 76 exclusions. Only the three-held, one-parked, one-crossed arrangement is controller-confirmed. The mixed receipt requires a parked loose card. The no-parked fixtures test that scope, not a rule about what folds are legal. A fan displaced from its predicted grip pose does not qualify.

## SHA-256

```
202b86d81eeeba1a96578033260f911b8e4aaf594c9a5cd9e93c16e6fe8d858b  mixed.test.ts (both runs)
c679f0bb591be7908d7260b921b0286ca1b11e4d41d03a7b98df840022a64a09  mixed-guards.test.ts
c9c5ced8290c05214ccc35716f76f8e8ac3e228d80d0e37162d257a7731cff68  src/scenes/table/index.ts
1a9b0f325f9f1aee510b957f1a05609db41a63e7d11acabedcedb1c237910a1b  setup.log
d98d0d235ea41914d02bf6cfb935c1e6ce43b7dca2f4cbe2bda690f8d9a49fba  red.log
62f7cfdac92878c24de5550c6b2dec780750176c84e713dc5b42acb607d537a8  group.log
```
