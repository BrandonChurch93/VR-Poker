# B16300 — stock room shader checks on B16287

Both tiers passed in one stock browser-project run on a5cafe3f5b4ae578cb8ac774efe3182dc63be3f2, tree 8ff94b7304a1f567dd63456a6a474b8ec25b9c32. The checkout was clean before and after. This evidence commit follows that exact pin, not B16288 or a later gameplay join.

| Tier | Compiled | Linked | Shader / console shader / GL errors | Wall RGB | Print slots | Time |
|---|---:|---:|---|---|---:|---:|
| rough | 142 | 71 | 0 / 0 / 0 | 117, 84, 60 | 6 | 35.605 s |
| film | 216 | 108 | 0 / 0 / 0 | 116, 83, 59 | 6 | 227.387 s |

Both saw night.later print_1, made.1, picture true, share 1 and drawn 1. The output includes an inlineDynamicImports deprecation warning, not a shader error. This is the stock local software WebGL2 check of the joined source, not a hosted-page, device, visual-quality or later-commit result.

## Run record

December 21, 2026, Mountain time. Raw logs use UTC. The external manifest blob was 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0; all 15 SHA-256s matched at setup and before testing.

1. [Setup](setup.log), 04:28:29–40 (120/240 s). Separate no-checkout sparse worktree and npm ci --no-audit --no-fund. Free 6,816,796,672 bytes before checkout, 6,397,247,488 before install. The stock test blob was 2fb2084325d3d290102f5b715d45ab35b1020eef.
2. [Stock run](shaders.log), 04:28:43–04:33:16 (270/540 s). Command: node_modules/.bin/vitest run tests/room.shaders.test.ts --reporter=verbose. Free 6,030,868,480 bytes immediately before, 6,023,745,536 after. Stock tier limits 180 s rough and 360 s film, no overrides. Vitest 270.47 s, process 272.900 s, exit 0. One file, two passing tests. No retries or extra launches.
