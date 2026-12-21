# B16297 · Split-fold integration, 21 December 2026

On [456ebff3524fdad59d88a3081109f85f19966f28](https://github.com/BrandonChurch93/VR-Poker/commit/456ebff3524fdad59d88a3081109f85f19966f28), default typecheck exited 0 and **101/101 selected tests passed in 11 files**. Tree `f40ac7eb0ed720866d837270b55baff1affe9d54`, sole parent `a5cafe3f5b4ae578cb8ac774efe3182dc63be3f2`. Clean sparse checkout before and after; evidence added afterward. Times below are UTC, MST + 7 h.

| Start | Estimate / cutoff (s) | Free bytes before | Result |
|---|---:|---:|---|
| [Setup](setup.log) 11:25:12 | 75 / 150 | 14,727,159,808 | Matched SHA, tree, parent, unchanged package and lock files, existing dependencies. Finished 11:25:15. |
| [npm run typecheck](type.log) 11:25:16 | 35 / 70 | 14,726,926,336 | tsc --noEmit, 9.223 s, exit 0 |
| [Single serial selection](suite.log) 11:25:28 | 195 / 390 | 14,726,914,048 | Vitest 4.1.12, 143.32 s (145.762 s wall), exit 0 |

Setup verified the checked-out bytes of `kit/notes/third_reader/backed22.ts` and `public/faces/G5.15.json` against Git blobs in the log. Existing external Git-blob copy selected via `VRPOKER_REFERENCE_COPY`; its manifest was byte-identical to blob `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0`, and 15/15 SHA-256 checks passed. Logs omit terminal colors and trailing whitespace.

```text
npm test -- --no-file-parallelism --maxWorkers=1 tests/B16251 tests/B16267 tests/B16281 tests/B16242/refund.test.ts tests/B16247/slide.test.ts tests/B16254/slide.test.ts tests/B16270/flow.test.ts tests/B16277/motor.test.ts
```

The split-fold case refused one stack at tick 5886, accepted a fold at 6136 with card.22 separated and four retained, charged $40 for the camera at 6214 and recorded its receipt at 7460. The five-card control accepted the fold at 6079. The three fold groups passed 24, 23 and 31 cases respectively. Refund, live slide, replay slide, flow and motor checks passed 3, 10, 3, 4 and 3 respectively. These are selected automated checks, not human listening or hardware measurements. No retries, standalone seed runs, shader checks, build, full suite or gate.
