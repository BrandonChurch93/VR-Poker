# B14942 — Vince takes the second beer, not the full spare

One passing controller-pair visit on isolated B14900, not a result for B14928. The first visit failed before either grip. This is simulated input through headsetSource, not hardware, a rendered observation or a replay of the old beer-source wrist.

Base 07fddeca7cceacc0bdf84c825ecbef0f880dc967, unchanged src 54726d5ed72f5a631d9683f92b01d23b4016afb7. First test 1c22307d41f0673f0d1a07374fc0a4d901be3376; passing test 8bc88338cb6a271b424408651a3d2c68fba8491a. Clean trees, external approved copy (15 manifest files, 14 configured keys), over 5 GiB before each check. No existing tests, production files, scripts or time settings changed.

## Input and evidence

Live night.later 1987, autoplay off. Two emulated controllers with continuous wrist positions, trigger and squeeze, no joints or named holds. Adapted B14920 controller card stroke, physical stack ante and fist. No command presses through the entire response; ordinary keyboard poker shortcuts only afterwards. No events, contacts, recipient, temper, poses of men or ledger values injected. Positions measured at controller input, shoulderOf plus lean; not rendered IK.

| Input tick | Observation in live2.log |
| --- | --- |
| 367, 1016 | Right taps the house card. Two beer debits to house, $10 each; $200 to $180. Distinct full beer bottles on felt. |
| 2184, 3226 | Left ante $10. Hand 1, You/turn step 11, $40 pot, $170 player; unchanged through the response. |
| 3278 | Left physical fist raises Vince to warning step 2. |
| 3431, 3618 | Right takes bought.1, left takes bought.2. The right bottle stays full and held under the same grip stamp through the next betting turn. No right-bottle flow. |
| 3734–3735 | First two left outflows: no man, zero delivered to a face. |
| 3736–3761 | Next 26 outflows to Vince, 21.340458 mL summed deliveryL. Both bottles held. One hands.drink.vince and liquid.poured at 3736, one temper.vince.3 linked to 3736. |
| 3942–3944 | Only bought.2 taken at 3942, away at 3943, left grip clear at 3944. No dodge. |
| 4331, 5196, 6005, 6746 | Keyboard B, D, B, S to continue poker. |
| 7844, 7845 | Hand settled, $0 pot. Only bought.2 in shop.back, then on table with the same 0.935639529 fill as at confiscation. Both original objects retained. |
| 8107, world tick 9498 | Keyboard A pays hand 2 ante ($10). You/turn step 43, $50 pot, You/Sal/Vince/Donnie $110/$170/$330/$120. Plus the $20 spent = $800; conservation checked every tick with a game view. |

Peak reach 0.555 m, lean 0.414947 m and speed 2.134 m/s rounded up (limits 0.56 m, 0.45 m, 2.2 m/s). First visit live1.log: failed at world tick 3419 expecting the right grip; spare moved from (0.22, 0.13) to (0.2541, 0.0413) in x/z by then. No drink conclusion from that visit. The second visit approached both tall bottles from higher up before descending. Same assertions and range limits.

In PAIR, flow rows are [tick, deliveryMan, deliveryL, wetOn, fill, rim, axis, left/right holds]. wetOn can persist from an earlier miss; current face delivery requires matching deliveryTick, recipient and positive volume. changes rows include [tick, state, pair, ledger]; pair order is source then spare. Ledger is [hand, step, stage, pot, You, Sal, Vince, Donnie] in dollars. answers records triggering ticks, not voice start times.

## Checks

Both commits passed the first two checks. The third failed on visit 1 and passed 1/1 on visit 2. Logs are numbered accordingly. These tests do not establish a release/retake outcome or waive any historical failure.

```sh
npm run typecheck
node_modules/.bin/tsc --ignoreConfig --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client tests/beer-pair-b14942/*.ts
NO_COLOR=1 npm test -- --maxWorkers=1 tests/beer-pair-b14942/
```
