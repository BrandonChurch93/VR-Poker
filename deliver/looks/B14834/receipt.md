# B14834 — two pours in one grip

On 802f114e207b3ee382032ad9355de4de2dd112cf, the second distinct pour reaches Vince but raises no second hands.drink.vince event. New test only; no product, pins, clocks or existing tests changed. Rule: kit/addenda/001-shop-lines.md:86–87,120. A pour is start to stop. Two starts less than 90 ticks apart count as one; an event is not a spoken line.

## What was observed

night.later seed 1987. The scripted left hand took the stock whiskey_bottle once (grabbedAt 981) and retained it through each observation. The wrist input follows tests/whiskey-source/pour.test.ts, without the fist or any use press. No world writes. Each case starts fresh. The test reads the displaced share from spill rows, the target via manAt on the held position, and actual positive outflow from data.pourTick (src/scenes/table/pour.ts:279–306). Spill share is not volume delivered. A dry tick between runs requires no flow, less than 0.05 rad tilt and an empty neck.

| Case | Vince spill ticks | Flow ticks inclusive | Upright dry gap | Expected event ticks | Observed |
| --- | --- | --- | --- | --- | --- |
| Sustained | 1160 | 1160–1269 | — | 1160 | 1160 |
| Below spacing | 1160, 1214 | 1160–1171, 1214–1225 | 42 | 1160 | 1160 |
| Separate | 1160, 1292 | 1160–1171, 1292–1303 | 120 | 1160, 1292 | 1160 |

In each case liquid.poured sounded only at 1160 for Vince, temper went from 0 to 1, and wetUntil went from null to 1640 at 1160. Neither second flow changed those values. These are separate observations, not expectations about dialogue. The separated case passes physical assertions and fails the event array at pour.test.ts:98.

The two distinct starts are 132 ticks apart. In src/shop/hears.ts:1401–1419, poursHeard skips the second spill because the same whiskey_bottle@981@Vince key is already in mem.poured. There is no stop or elapsed-time check there. This is upstream of the 90-tick spacing check in src/shop/temper.ts:205–210.

## Commands

17 GiB free before each run. Verified external approved reference copy. One run per command, no retries.

```sh
export VRPOKER_REFERENCE_COPY="$(realpath ../out/refs)" TZ=America/Boise NO_COLOR=1
timeout 4m ./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --reporter=verbose tests/pour-episodes/pour.test.ts
timeout 120s npm run typecheck
```

Vitest exit 1 (2 passed, 1 failed, 10.34 s). Typecheck exit 0. SHA-256:

```
cbeaf28c98515db09a8a1f6ba72ab2aed312a80d616592eb39238943e4ebe3d8  tests/pour-episodes/pour.test.ts
b880ccb6910bc4c1a847f6c10815cac9180a56ee67055128b3c6ef2030d2b245  pour.log
```
