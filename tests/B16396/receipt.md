# B16396 · Full project type graph of the motor candidate

MEASURED: the sole stock npm run typecheck (tsc --noEmit) exited 0 on 19324d016417b3c21ef600dbca1775afddd15cf4, tree 7025e964f8dbaf3ea18d919b54485eef7946e472. Clean before and after. B16386 457cd2e72cf32e5102dbb8ace374dcd413c9cbea is four commits back. The only change outside tests/B16393 is src/sound/player.ts; no change to root tsconfig, package pins or declarations.

The native compiler's configuration-only listing (96config.log) contains 2,691 roots. All 2,688 tracked .ts files in the stock include set are present, plus three tracked .d.mts files in tools/lib. The symmetric difference including those declarations is empty. In particular:

- src/scenes/sal/puppet/system.ts:64–66 augments ManState in core/world with heldBusiness. Both that module and src/core/world.ts are roots. The consumer src/scenes/men/gesture.ts reads it at 117, 168 and 247.
- src/sound/player.ts and tests/B16393/motor-return.test.ts are both included. 96stock.log names and verifies their blob IDs against HEAD. No use of the test-specific configuration and no custom augmentation.

This is static evidence only. No runtime test was repeated.

## Starts · Dec 21 2026, Mountain Time

1. 06:02:21–06:02:48, 4 min estimate / 8 limit, exit 0. Fresh sparse checkout by exact revision, Git ancestry and diff, stock copied references (15/15; manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0), parts and package hashes, locked install. See 96setup.log.
2. 06:02:54, 1/2 min, exit 1 before compilation. The legacy JavaScript config reader required ts.sys.readFile, unavailable in TypeScript 7.0.2. See 96types.log.
3. 06:03:02–06:03:11, 1/2 min, exit 0. Stock typecheck once, then native --showConfig for inspection only. Each operation started above 5 GiB. See 96stock.log.

Recorded by B16396. SHA-256:

    674cae5371fa605fd56dba4e928dc068876a5f1894055aaba3db9b096c63d8f3  96config.log
    4da9535ea0a122db179a3ea39c06d12e36305b960f2f1da364eb88318b7865ec  96setup.log
    bb9dbc3216da5b0afca134c671c9a711321883412a41a8e5b9aff7888dcf701e  96stock.log
    f096205fa2d5ef67b995922e6f3e203ddea9a194a6826400048f03bff7de0d11  96types.log
