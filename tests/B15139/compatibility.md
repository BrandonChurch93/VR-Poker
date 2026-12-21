# B15139 · Unchanged inputs and the paired reader

Compared 53d91f1e540a0181350d5c3e2d768d84efa8cf0e with 210c10b41a91186a7ecd2489ff24dc256e3f659e. No B15121 route was run again. The former commit retains tests/B15121/after.log (3 passed) and live1.log (2 passed). Identical test blobs on both trees, from git ls-tree -r:

- draw.test.ts de3a9514a6923a104dea9d0b48c0c9ccef9a0c6e
- mouse.test.ts c4fb49873dcbeafa5ae30ad7d0aa094cccd40b96
- rear.test.ts 80f72b9610e8ac20ed447d0809e4c86124834b4e

Only five src paths differ. core/CONTRACT.md and core/world.ts have no changed executable code. The live stage in capture/api.ts:308 supplies desktopView (explicit null if ineligible), but none of these three test paths uses the stage. No other production path adds a desktop pair to fresh inputs. capture/views.ts:167 invalidates a forwarded truthy pair, which none of these tests supplies.

1. rear:41 uses stillInputs plus stereoView; draw:63 uses headsetSource plus stereoView, initially null. Neither supplies desktopView. The added hidden-cash.ts:139 guard is false. The stereo validation, null rejection and four clearsEye tests are unchanged.
2. mouse:24 uses mouseHands.at and desktopEyesInput directly via setSource. No desktopView is present, so the new guard is false and previous undefined. Both outside calls retain the exact X and Y from input. The removed headsetField check in outside cannot change this path: restoreUnseen already rejects a truthy headsetField without stereoView before outside can run. Thus the same current poses, field angles and exclusion arithmetic determine the first eligible tick.
3. These results are compatibility evidence, not proof of a prior submission. Neither a missing field in legacy input nor an invented previous pose is a valid substitute for a live browser's explicit null. B15128 covers explicit missing, skipped and paired submissions. The separate B15139 exercise uses physical mouse input from the actual opening stake and the desktop submission adapter, not prior B15121 placements or a browser.

## Single preflight, not browser proof

No product changes on 210c10b. Command 37229 caught two missing owner arguments in this new test only (strict.log). After correction, 50362 passed strict TypeScript for B15121 and B15139 (strict2.log). Options: --ignoreConfig --strict --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client. 15 GiB available before each command.

Command 12299, vitest run --project unit tests/B15139/flight.test.ts, once. No fixture or world writes. The unit test delivers mouse events and reports the current eyes to the adapter after each step; this is not evidence of actual GPU submission. Opening ante seed 15138, 600×500. A live simulated left grip on stack.You.14 lifted and released it with four moving samples. Flight rows: world tick, where, stack position, stack velocity, left wrist velocity, stack asleep, beyondSeats.

- Tick 611: in hand at [−0.108262, 0.912468, 0.409407] m. Wrist velocity [0.007209, 0.646644, 2.140636] m/s.
- Tick 612: airborne at z 0.440827 m; stack velocity [−0.045634, 0.119243, 1.878944] m/s. Tick 642: first floor at z 1.212071 m.
- Tick 649: stopped at [−0.129049, 0.003, 1.265303] m. Tick 654: ordinary man pickup. Tick 866: table at [−0.3276, 0.785, 0.2859]. The air count includes the ordinary handback. Observed ledger rows remain step 5, player 20, pot 3 with matching physical counts.

The measurement passed its air and floor checks, but the actual throw did not reach the rear exception. Its stop is roughly 83 mm short of 1.274 m plus the full stack sphere radius. No hidden landing, reset, payment or live desktop browser claim follows. No repeat. Other routes have not been ruled out.
