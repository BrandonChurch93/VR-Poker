# B16229 — merged room shader check

The stock browser file passed 2/2 on clean detached lead/join-b16228 commit 28c8f077106f8551c58dfe5393d882bbdcfe0182, tree 3b4204d70774acb1c5a1bcf2af34c9b6a6d6fb20. The proof branch was created afterward. No stock changes, skips, case filters or retries.

| Dec 21 2026 UTC | Start | Estimate / cap | Wall | Free bytes before |
| --- | --- | --- | --- | ---: |
| 10:48:10 | Sparse checkout | 45 / 90 s | 1.706 s | 17313091584 |
| 10:48:14 | `npm test -- tests/room.shaders.test.ts --maxWorkers=1` | 270 / 540 s | 215.012 s | 17312940032 |

Both starts checked all 15 hashes in the external VRPOKER_REFERENCE_COPY and the package and lockfile identities. The logs record the commit, tree, reference tree, package, lock and test blobs in order. The checkout remained clean with 17312935936 bytes free after the run.

| Tier | Compiled | Linked | Shader / console shader / GL errors | Test time |
| --- | ---: | ---: | --- | ---: |
| Rough | 142 | 71 | 0 / 0 / 0 | 30.185 s |
| Film | 216 | 108 | 0 / 0 / 0 | 174.968 s |

Both tiers reported six print slots and one developed picture drawn at full share. The temporary local build emitted an inlineDynamicImports deprecation warning. This is software WebGL2 evidence only, not a headset or join.shaderconsole result.

## Original combined logs, SHA-256

    64678fc5262dd292777d44990424c9bf587bb2fbbcee2cf33ab2d3cf06560354  b16229-setup.log
    86b5a570f8740e7af5d069f0da7895abd55d05af9c3e646e543f96b5be7e5ca2  b16229-shaders.log
