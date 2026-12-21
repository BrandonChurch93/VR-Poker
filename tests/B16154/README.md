# AC integration — typecheck and 252 selected unit cases passed

[AC](https://github.com/BrandonChurch93/VR-Poker/commit/c4b370caa9c103e5b2dc5157e2d24d41e975150e) was tested detached, tree `367c8d410f92d77bace1a5f3452da77ed44283da`, sole parent [AB](https://github.com/BrandonChurch93/VR-Poker/commit/aab6751517657fbcda5e4b127ec3a47cd5178061). On 21 Dec 2026 all 21 selected files passed in **one** serial unit invocation: 252 passed, 0 failed, 0 skipped. Vitest duration 211.23 s. This was not a full suite, browser run or headset trial.

## Why 252

The 20 paths from [AA's B16138/B16141 run](https://github.com/BrandonChurch93/VR-Poker/blob/4efe845c12461a4cc08981f4ab827f653cd7dc1b/tests/B16138/README.md) previously contained 249 cases, including three failures. AC retained both formerly red files. Its revised paid-call fixture adds a third case, making 250 across those paths. The additional full-fan file contributed two more. Neither the separate guide-lift file nor other tests were added to this selection.

| Target | Passed | Observed |
| --- | ---: | --- |
| [table.paid-call](https://github.com/BrandonChurch93/VR-Poker/blob/c4b370caa9c103e5b2dc5157e2d24d41e975150e/tests/table.paid-call.test.ts) | 3 | Immediate Call 11.036 s, carrying 9.561 s, Call before original purchase 9.051 s. These are the AC fixtures, not an unchanged AA rerun. |
| [table.physics](https://github.com/BrandonChurch93/VR-Poker/blob/c4b370caa9c103e5b2dc5157e2d24d41e975150e/tests/table.physics.test.ts) | 5 | File unchanged from AA. The formerly failing fuzz case passed in 1.219 s. |
| [B16148/full-fan](https://github.com/BrandonChurch93/VR-Poker/blob/c4b370caa9c103e5b2dc5157e2d24d41e975150e/tests/B16148/full-fan.test.ts) | 2 | Controller 5.035 s, tracked 4.280 s. Both modeled inputs threw five cards, recovered them and lifted again. |
| Remaining 18 original paths | 242 | All passed. See the full invocation and individual results in [unit.log](unit.log). |

## Inputs and execution

The single preparation verified all 8,693 checked-out tracked files against their Git blobs. All 62 pipeline TypeScript files were present, including faces/lips_gap.ts and look/bench/hands_tools/card_fit.ts and hold_fit.ts. No TS omissions under src, tools or tests. The preparation log includes SHA-256 for the three named pipeline inputs and all 21 selected files.

After package and lock byte comparison, the existing locked install was copied without Vite caches with 9,806,249,984 bytes free. All nine direct versions checked, Node 20.20.2, npm 10.8.2, Vitest 4.1.12. The external copy under out/work verified 15/15 at setup and again before each command. Git status remained clean.

| Start and log | UTC | PGID | Free bytes | Estimate / cutoff (s) | Wall (s) |
| --- | --- | ---: | ---: | ---: | ---: |
| [Sparse checkout and verification](prep.log) | 10:12:46.856 | 7016 | 10,355,658,752 | 90 / 180 | 13.035 |
| [npm run typecheck](type.log) | 10:13:00.558 | 7415 | 9,349,476,352 | 60 / 120 | 9.384 |
| [Selected unit run](unit.log) | 10:13:10.670 | 7556 | 9,349,492,736 | 270 / 540 | 213.712 |

All three exited 0. Each had its own process-group SIGKILL watchdog and a fresh 5 GiB free-space gate. The typecheck used stock tsc --noEmit. Unit options were --project unit --maxWorkers=1 --retry=0 --no-cache --reporter=verbose, with stock test timeouts. No retries, changed tests, script changes or game edits. Unit log SHA-256: `262aa17937731f1985f1ff365b06dbabcbe8a5660082fd894bba093e72e52526`.
