# B16306 · Room shaders on B16305

Both stock checks passed on [e021abdcc50dc6de3d84a903b261fc0502514b12](https://github.com/BrandonChurch93/VR-Poker/commit/e021abdcc50dc6de3d84a903b261fc0502514b12), tree `c1985023b34f4e961de945a7b70ab92b5bb64c11`, sole parent `0881f232f385379e7b8990ef32a987f95b320f8b`. Clean before and after; this receipt was added afterward. No other tests or retries.

| Tier | Compiled | Linked | Shader / console shader / GL errors | Wall RGB | Test seconds |
|---|---:|---:|---|---|---:|
| Rough | 142 | 71 | 0 / 0 / 0 | 117,84,60 | 29.696 |
| Film | 216 | 108 | 0 / 0 / 0 | 116,83,59 | 173.865 |

The [unchanged test](https://github.com/BrandonChurch93/VR-Poker/blob/e021abdcc50dc6de3d84a903b261fc0502514b12/tests/room.shaders.test.ts) reported six active print slots and developed print_1 (made.1) with picture true, share 1 and drawn 1 in each tier. The helper warned about deprecated inlineDynamicImports. These are the programs drawn in this stock 320×180 check, not a visual review or a release gate.

1. [Setup](setup.log), 21 December 2026 at 04:33:52–54 MST, estimate/cutoff 120/240 s, 14,719,537,152 bytes free. Verified pin, tree and unchanged package, lockfile and test. External Git-blob copy via VRPOKER_REFERENCE_COPY: compared the manifest to blob `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0` and verified all 15 hashes.
2. [Stock run](stock.log), 04:33:56–04:37:29 MST, estimate/cutoff 285/570 s, 14,719,242,240 bytes free. One command: `npm test -- --no-file-parallelism --maxWorkers=1 tests/room.shaders.test.ts`. Vitest 4.1.12: 2/2, 210.25 s; wall 212.738 s, exit 0.

Unfiltered logs in UTC, SHA-256:

```text
77538a34268994b301feed8587d41656aafd09a42118095ef55a25de2d5b1df9  setup.log
daed9828cdb621d0ea2be65338c495f7a455f0fa4f934cbd6a9cbb251496ef71  stock.log
```
