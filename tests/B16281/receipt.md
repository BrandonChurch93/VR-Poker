# B16281 — one-card fold, four still held, then a camera

The physical fold was legal. The missing action was returning the refused ten once the fold cleared the wager credit. Before the fix Sal could collect only three of the four tens for the next purchase, so the camera never arrived and the price was refunded.

## Observation

Base c521ee4f69f042eacaba0cb380694af01b2f4fa4, tree 4b359dc3cc31308f0fb13b6911c463282bf65912. Test-only 62b19a5d75e24c4eb717744f6d6122a597177f92. Same split.test.ts on both runs (SHA-256 2439735e9645ea51f72c73581b75bf8df46416b6d364647c246e5b085ecd099e). Live night.later 1987 via two emulated tracked Touch controllers, not hardware. B16267's shop and betting prefix: three boombox receipts, camera selected, $40 left, $20 to call. No named moves or X.

- Both runs: stack.You.18 refused at 5886. Left hand released card.22 at 6029. Only that face-down loose card rested past the line, slot 0, from 6064 to 6136. Fold at 6136, no wager, $60 pot, credit 1 → 0. Right fan retained card.10, card.3, card.6 and card.14 through the fold and Buy. Left finger tapped Buy at 6190. One $40 camera debit at 6214.
- Before: repro.log lines 90–100, 9,341 frames. Sal took .17, .16 and .15 at 6336. The fourth remained past the line, with one still due at the keys prompt. Refund at 8921, night ended at 9160 with $40, no camera. Line 266 failed on the missing original stack ID.
- After: group.log lines 43–54, 9,802 frames. At step 6138 the ten was already on its way home. Sal took the same three at 6336 and .18 at 6636. Serve at 6871, delivery at 7459, receipt tick 7460, one camera on table. No debt, credit, queue, refund or referee problem. The terminal bank was $0.

## Scope and checks

Only src/scenes/table/index.ts changed in 24e6061c52485a1c542607408031544f93f95a47. The observed split is an additional receipt for the existing single return call, not a new card or money action. Require a matching settled single, exact dwell and reader IDs, one tracked fan opposite an empty tracked hand, and four matching held fan cards from the same deal. The full row and shortcut predicates are unchanged. The 30 constructed guard cases are separate evidence, not gameplay: both orientations on either side and 26 malformed cases.

1. Setup estimate 120 s / hard stop 240 s. Missing parent of the intended copy folder stopped mkdir before fetch, 0.107 s. Free 17,867,218,944 bytes.
2. Combined setup and observation estimate 150 s / hard stop 300 s. 39.002 s. Sparse checkout, unchanged installed dependencies and lockfile, verified external Git-blob copy under ignored out/work/b16281 with VRPOKER_REFERENCE_COPY set. All 15 digests checked. Free 17,740,890,112 bytes before Vitest. Original combined output in repro.log.
3. Final grouped run estimate 175 s / hard stop 350 s. 135.504 s. Same explicit copy checked again. Free 17,740,648,448 bytes before Vitest and 17,740,595,200 before TypeScript. Vitest 4.1.12 run --project unit tests/B16281 tests/B16267 tests/B16251 --no-file-parallelism --maxWorkers=1 --reporter=verbose --no-color: 78/78 in six files passed, 123.88 s. Full tsc --noEmit exited 1 with one TS2307 in tests/faces.backed22.test.ts:13: the sparse patterns excluded kit/notes/third_reader/backed22.ts (tracked blob 0e921c5404c8fd21f358e156e7cce8c532d90499). Combined exit 1. No retry.
