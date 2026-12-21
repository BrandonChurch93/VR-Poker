# B16299 — four down first, fifth across, then buy

At base `456ebff3524fdad59d88a3081109f85f19966f28` (tree `f40ac7eb0ed720866d837270b55baff1affe9d54`), the accepted fold clears the wager credit without releasing the physical ten when neither hand still has the fan. Sal can collect only three of the four tens for the camera. The same two tracked controller inputs now yield a second collection, delivery, and no refund.

## Three starts, Dec 21 MT

1. Setup/pin, 04:27:16, estimate/kill 180/360 s, 2.511 s. Sparse workspace, existing dependencies, copied reference files verified 15/15 outside approved originals. See setup.log. The missing typecheck input from earlier work is present at kit/notes/third_reader/backed22.ts.
2. Independent red, 04:27:32, 120/240 s, 34.183 s. Test-only `b77b1dc51b01b5311e95cf201b1987cb2cde2892`. See red.log lines 39–50, 58–77. The right hand laid four behind the line by tick 6070 after the too-small offer at 5886. Left released at 6113. Slot 0 (card.22) settled past the line from 6123 through the accepted fold at 6195. Both hands were empty. Pot $60, bank $40, credit 1 to 0. Debit 6273; Sal took .17/.16/.15 at 6396 but not stack.You.18. No camera; $40 returned.
3. Serial group, 04:29:55, 240/480 s, 166.051 s including typecheck. Tested `debe05404734c33d706bf027ff263bd4431565d5`, tree `0f303998ecee14d9c09aee90a4778347f3b36c06`. See group.log lines 41–55, 164–242, 318–328. Same fold and debit. Sal took the first three, then .18 at 6696, debt zero. Served 6931, delivered 7519, receipt 7520. Night ended 9681 with keys kept and $0. No refund, outstanding order, referee problem, or seat/pot mismatch. All 158 tests in eight files passed; TypeScript exited 0.

The unit commands used the local Vitest binary with `run --project unit`, `--no-file-parallelism --maxWorkers=1 --reporter=verbose --no-color`. Red targeted tests/B16299/felt.test.ts. The group targeted tests/B16299 tests/B16281 tests/B16267 tests/B16251, followed by the local `tsc --noEmit`. Available bytes before setup, red, group, and typecheck respectively: 17740439552, 17739436032, 17739169792, 17739100160.

## Scope

Only src/scenes/table/index.ts changed in production. The existing foldOffer remembers a due physical read for one tick while the input and pending countdown are both visible. On the next tick the accepted fold must match it before normal discard handling. This branch never moves a card or creates money. It calls the existing refused-stack return at the existing time. X, full down row and held fan checks are unchanged.

The live test covers one across and four down. Constructed table-boundary tests, not controller replays, cover all 30 proper nonempty slot subsets and 49 conflicting or missing receipts. This is not a claim about other held splits, all five loose, or interrupted play.

## SHA-256

```
b8f04fe98e18ce08103b45932da4aca7cee2bc28a89cff17c3a8ee4b32d56cdf  felt.test.ts (both runs)
0b49859541fc19d8c3834b0d69867c9ea1fc2b8f8c257c8c7a9a59e913b4e8ab  felt-guards.test.ts
894c518e003f952d1f658a9fd8cdf0c18ceefd58b50c61fe9aacba5c92510d44  src/scenes/table/index.ts
d69f6144cc3a6a46a17542894764e5c3e091390ae0a7acc32cd718d85621000e  setup.log
05a8c771815c11a3f794665b5759690f76b20a2cfd07275da935268f5657dba0  red.log
087b30ef42971f7bb4b6b865e680431a108ce49e19675ed5592569cedda6bddf  group.log
```
