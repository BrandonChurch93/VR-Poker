# B16301 · Room shaders on B16297

**2/2 passed** on [456ebff3524fdad59d88a3081109f85f19966f28](https://github.com/BrandonChurch93/VR-Poker/commit/456ebff3524fdad59d88a3081109f85f19966f28), tree `f40ac7eb0ed720866d837270b55baff1affe9d54`, sole parent `a5cafe3f5b4ae578cb8ac774efe3182dc63be3f2`. Clean before and after. The evidence commit came afterward.

One [stock room shader selection](https://github.com/BrandonChurch93/VR-Poker/blob/456ebff3524fdad59d88a3081109f85f19966f28/tests/room.shaders.test.ts), 21 December 2026, 04:28:30–04:32:02 MST. Vitest 4.1.12 took 209.26 s; wall 211.688 s, exit 0. Both tiers used the test's own headless browser and 320×180 viewport.

| Tier | Compiled | Linked | Shader / console shader / GL errors | Wall RGB | Test seconds |
|---|---:|---:|---|---|---:|
| Rough | 142 | 71 | 0 / 0 / 0 | 117,84,60 | 29.053 |
| Film | 216 | 108 | 0 / 0 / 0 | 116,83,59 | 173.759 |

Both reported six print slots, developed print_1 (made.1), picture true, share 1 and drawn 1. The build helper warned about deprecated inlineDynamicImports. This check covers the programs drawn by this test, not a visual review, production deployment, headset or full gate.

1. [Setup](setup.log), estimate/cutoff 120/240 s, 14,726,701,056 bytes free. External Git-blob reference copy via VRPOKER_REFERENCE_COPY; manifest compared with blob `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0` and 15/15 SHA-256 entries matched. Test source and required files matched the checked commit.
2. [Stock log](stock.log), 270/540 s, 14,726,750,208 bytes free. Only `npm test -- --no-file-parallelism --maxWorkers=1 tests/room.shaders.test.ts`. No retries. Raw logs use UTC.

```text
6a63e82d8d58afa1ad227edec3465a4963006121d3514658aafbcd9e8755083c  setup.log
39d90d10db712c8c3938ca98de7b01c2fc816fb544ee7fb6eb1b00e4e0b16915  stock.log
```
