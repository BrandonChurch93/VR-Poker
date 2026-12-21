# B16318 — relaxed trigger, sustained fan squeeze

On the B16309 controller route, the fan hand's trigger changed to 0.30 with squeeze 1 twelve ticks after the opposite hand released its second loose card. The right hand never released the fan. The table had been checking only the trigger. The product change validates the pinch and exactly five curl values, then uses the hands system's existing isOpen predicate. The receipt's matching logic and accepted card counts are unchanged.

## Three starts, Dec 21 MT

1. Sparse pin setup 04:40:16, 0.505 s (estimate/kill 60/120 s). Base `9df52d5eea710162a6613f668d11c4c5095acc09`, tree `f480a4a01eaf18b0f6ab5098d7465a206f381a02`. Each start verified the external copies 15/15. See setup.log.
2. Independent live red 04:40:31, 35.782 s (120/240 s), `8b2fe2521128c7408f4a65b00856a9f3abe613ee`. The right fan was acquired at 1329. Release 6209, relaxedAt 6221, 94 ticks of matching poses, pending count 6241 to fold 6313, next turn Vince, pot $60 unchanged. Original stack.You.18 never came back. Sal took three at 6516, $40 refunded at 9101, no camera in 9521 frames. See red.log:42–61. Raw proof committed at `42f8b86e1449ee2a3761e6505c870213dbee477a`.
3. Serial group 04:41:56, 228.829 s (260/520 s), `64a63b594638b18e7a518a20d5d45621b70c8346`, tree `f620ab033bebd902a091d49faabf498e42f8a3fb`. Identical live test. The original ten came to rest at 6344. One debit at 6391. Sal collected three at 6516 and the fourth at 6816. Serve 7051, delivery 7639, receipt 7640, terminal 9801, $0, no refund or referee issue. See group.log:44–59.

Local Vitest used `run --project unit --no-file-parallelism --maxWorkers=1 --reporter=verbose --no-color`. Red targeted tests/B16318/squeeze.test.ts. Group targeted tests/B16318 tests/B16309 tests/B16299 tests/B16281 tests/B16267 tests/B16251. Available bytes before setup, red, group and typecheck: 17737236480, 17737244672, 17736949760 and 17736794112.

## Verification limits

Vitest passed 624/624 in 12 files, 218.26 s. All 535 earlier tests were unchanged. The new 88 table-boundary cases include both sides, held-grip hysteresis, the exact release boundary, a sparse curl array, invalid values, drift, tracking loss and injected holds. See group.log:683–770.

TypeScript did not pass. The grouped `tsc --noEmit` reported only TS2783 at squeeze.test.ts:124 and :132 (group.log:846–857). The spread of stats() supplies the post-step tick in two diagnostic notices, overwriting a same-named sample tick. Use the outcome record's explicit relaxedAt and returned fields for the event ticks, not those notices. No retry. Only the live controller case demonstrates the physical route; the boundary cases are constructed guards.

## Tested SHA-256

```
659c2565a85cf3cd5ffdec8f55c83bf83bcd40e48e4ea3523edcefde824d5f0d  squeeze.test.ts (both runs)
f44b5dd9569c27660de38b4b7024ff0ebec860b57de63822f86408076ededc72  squeeze-guards.test.ts
ecb5bfa908774ed71352a96c177cbb789fea142b3401c561485bb14c1aaba051  src/scenes/table/index.ts
a74a162771b7a105d281f8493bdc71bbb7da6a596c655ec2473125bf7cb2751d  setup.log
f130a0fd3421b8dda049d20f2464ffa87973954d763d92b37598752aefa30741  red.log
2c5d7706c2970efde8c15d14ddcf38070a14c1a3bf91b0edafa8d05fe0d46288  group.log
```
