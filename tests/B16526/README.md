# B16526 — moving empty-hand thumb query

Base 46cf713ddaf242ac243096cc37d2b82741c65f49 (lead/join-b16524), tree 8527121cd2e4d9feca7961f76691031aabbe955e. Regression written and committed first in 2147eeb91a63a1e6169e000bfcd3819850886579.

On every changed empty wrist pose, the original thumb loop requested the entire near list before excluding all non-wrap shapes. Only a maximum over wrapped candidates affects readiness. The real port now excludes non-wrap kinds and flat objects before shape construction. A player fan and individual cards cannot contribute. The shared nearby implementation still calls followShoves once before the scan; stacks and prints can only promote another member of their own kind. The same availability, airborne-path exception, dealer reservation, carried pose, distance, sorting and finite checks apply. Copied ports and replaced near methods fall back to their own near. No cross-tick results, pickup policy or timing changes.

The [control](thumb.test.ts) compared the old expression and specialized query in process. On eight consecutive moving points on the 137-object setup, non-stack, non-wrap position reads fell from 128 to 0 (16 avoided per query). Stack positions are deliberately excluded because shove tracking needs them; the test separately counts one stack's stamp read once per tick. This is a lower bound on avoided work, not CPU timing or an autoplay claim. The hand-system control requires nonzero thumb preparation, full frame parity, and the custom override suppressing that preparation.

## Starts, 21 December 2026 MT

Each start required 5 GiB reserve plus 1 GiB projection. No installs or retries. Reused the sparse dependency tree and independent out/work copy from tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, VRPOKER_REFERENCE_COPY set there. Verified manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and all 15 digests. The two npm commands used process-group watchdogs and direct log files.

| Start | MT | Free bytes | Estimate / cap | Result |
|---|---|---:|---|---|
| Switch and verify | 08:00:29 | 8068661248 | 1 / 2 min | 0 |
| [Focused Vitest](vitest.log) | 08:01:05–08:01:14 | 8068513792 | 3 / 6 min | 0, 42/42 in 7 files |
| [Stock typecheck](typecheck.log) | 08:01:14–08:01:23 | 8068505600 | 2 / 4 min | 0 |

```sh
npm test -- --project=unit tests/B16526/thumb.test.ts tests/B16518/settled.test.ts tests/hands.wrap.test.ts tests/hands.covered-stack.test.ts tests/hands.glass-side.test.ts tests/hands.clearance-and-parity.test.ts tests/hands.twohand.test.ts
npm run typecheck
```

Raw SHA-256: Vitest f8e0c47089d695e9321ef0c898201b85cc4798dfde89b7ba30c7270084a1171b; typecheck 898ed995a22fbf0d3179f4c1c73c769925cf6b4e6c10a32da5ee7cbcd567e6e1. No unfiltered suite, night, full-hand replay or headset run.
