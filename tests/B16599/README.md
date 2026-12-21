# B16599 — joined sound inventories

The two stock generators exited 0 on December 21, 2026. Product `a3cf7692910629e75205e77fb316a5aaf5b1c3dd` (tree `c7aa90d312a5f5721512e89809151e39b13e056c`) changes only the generated documents from parent `64bcf7c103cbdcbdee651bc2f995cb88c736fc29` (tree `55e25e96d5bc76cbc19c1e26f371f73f78238614`). The product branch is agent/b16599-played. This separate receipt is not part of that product.

## Inputs and execution

Fresh detached non-cone checkout of /.gitignore, /package.json, /package-lock.json, /config/, /sound/sounds.json, /script/, /kit/, /public/audio/ and /src/. All tracked paths in the input groups were present and nonempty, including 3,163 public/audio paths. No node_modules, install, original references, browser, tests, or tool edits. Node 20.20.2 and npm 10.8.2. No seed, acceleration, rendering or listening applies.

Times UTC. Each guard required 5 GiB free plus the growth budget. Three starts, no retries of any generation step.

| Start | Time | Estimate / cutoff | Growth | Free before (bytes) | Exit |
| --- | --- | --- | --- | ---: | ---: |
| [Setup](prep16599.log) | 15:30:13–16 | 90 / 180 s | 1 GiB | 14,884,081,664 | 0 |
| [npm run sound:played](played16599.log) | 15:30:17–19 | 30 / 60 s | 128 MiB | 14,707,056,640 | 0 |
| [npm run sound:played -- --shop-music](shop16599.log) | 15:30:23–26 | 30 / 60 s | 128 MiB | 14,707,048,448 | 0 |

## Review

Both tools report 563 source files read. Compared table IDs, groups and verdicts to the parent: no changes. All 89 game rows play; 48 of 49 shop/music rows are PLAYED. The existing exception is tape.load, PLAYED BY THE CODE, NO FILE. This inventory does not establish audible quality.

After normalizing line numbers, coins.single has the additional landing writer at src/sound/quarter.ts:61 and its named ID at :54, in addition to the existing shop hook. That shop-only ID does not resolve in the non-shop writer scan, which lists the call among 29 unread writer calls. The new named references for hit.body and ball.head at src/shop/impact-at.ts:31 and tonic.open at src/shop/engine.ts:980 are not additional writers. The shared shop handoff moved to engine.ts:2115. No documents were hand-edited.

Git diff --check passed. An initial thin Git push needed an unavailable delta base with lazy fetching disabled. The same product commit was pushed without thin deltas and verified by git ls-remote. See [checksums](checksums.txt) for Git blob IDs and SHA-256 of both products and all three raw logs.
