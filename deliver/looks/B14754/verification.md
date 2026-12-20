# B14754 — independent joined return verification

December 20, 2026, Mountain Time. This branch starts at public ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9 and contains evidence only. All candidate checks used a separate clean sparse worktree at b97633f7cc0f7a36bbd3d3faf1212b8134a8ce0a, tree a9fd21dc52c97a92d38c8965bd18067d3263a182.

## Inputs

- Bundle SHA-256 62fa8b89e261457a2049e1ce4558855b92112c47a80de9566f0d1067f1f51c5d. Git bundle verification succeeded against 829d2e05386e10d86e8c17aabca164c74467c51c and a951fb86ba51bd598e413539e071c51be9aacb1d.
- External archive copy under out/refsCopy, tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798. Strict SHA-256 manifest 15/15; configured distinct basenames 14/14. Consulted V1, T, H3–H5 on copies. VRPOKER_REFERENCE_COPY pointed outside the test worktree.
- Node 20.20.2, npm ci --ignore-scripts --no-audit --no-fund from the root (123 packages), Vitest 4.1.12. No test, script, pin or product edits. At least 5 GiB free before each run.
- npm run typecheck passed. First sparse setup omitted seven required JSON files (TS2307); included original body, Sal, Vince presets, FORMAT and PARTS JSON and reran without changing source.

## Focused run

`./node_modules/.bin/vitest run --maxWorkers=1 tests/floor-cash-visible tests/return-lift tests/shop-under-live` passed 38/38 in four files, 24.25 s. Counts: visible 5, lift 13, schedule 10, reach 10. A preceding unsupported --silent invocation stopped at argument parsing before running tests.

The two table tiers checked the original stack ID and one drawn instance at each of ticks 1509–1601, matching its physical centre within 1 micrometre. The fixture checks unchanged pending action, step, pot and player value. The last held pose is world tick 1557 (path step 1556); 1558 is airborne. A simultaneous unstamped top-up at the same coordinate was not drawn at release. These are instance checks, not pixel visibility or headset checks. Shop scheduling used fake audio, not a listening test.

## Independent path probes

Node with --import tsx, in memory, seed 1987. Started one loose player pile stack at height 0.003, exit 0, pickup 100, horizontal coordinates (1.667, 0.97), (-1.177657, 1.218568), (0.717031, -1.350301). Launch L was 140, 150, 140 respectively. From cloned pickup snapshots, direct stepPaths to L, L+1, L-1, L, end, L+1, L-1, L, end matched the complete stack after sequential stepping in 27/27 comparisons. The release flag was true at L only. A grab was denied through L and accepted after L. Each pre-grab balance was one stack and zero pot. An initial ad hoc assertion used dollars instead of stacks; corrected the probe's units, not the product or repository tests.

At each of L-1, L and L+1, tested payment, direct placement and forced dark terminal settlement independently: 27/27 left no stackLiftEnd. **Cleanup caveat:** six prelaunch placements (direct or terminal) retained stackLiftTicks and wait coordinates with path false. On the first start, forced placement at L-1 and a fresh grab retained the inert fields until payment. The same probe on unchanged ee3ba0e0a lacked those fields. Both kept stack.0, moved table to hand to air and shifted one stack from player to pot, with identical positions after payment through L+1. The replacement path cleared the fields. No demonstrated visible or accounting fault; this does not establish how often forced settlement coincides with a lift in normal play.
