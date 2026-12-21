# B16307 — combined regression: red

Independent stock unit group at lead/join-b16305, e021abdcc50dc6de3d84a903b261fc0502514b12, tree c1985023b34f4e961de945a7b70ab92b5bb64c11. Typecheck passed. Vitest 4.1.12: 249 passed, 2 failed across 19 files (18 green). No retries, changed tests, assertion filters or test timing changes. This was not a hardware, listening, build or deployment check.

Both early cases (right and left) failed at tests/shop.xr-sal-payment.test.ts:123. Each logged buys at 129 and 1542, click at 1371, cutAt -1 instead of positive, use.clippers.skin.sal instead of the sides event expected on the next line. The latter assertion was not reached. Late, off and short passed on both sides. No baseline comparison: this does not identify when or why the discrepancy arose.

B16299 passed 80/80, B16281 (B16297 commit 456ebff) 31/31, B16267 23/23, B16251 24/24. B16298 passed 11/11 with zero logged live and offline position error. The seven B16298 neighbor files passed 68/68 unfiltered. Shop buying passed 6/6; XR Sal payment passed 6/8. No separate tape-key group or night replay.

## Starts on 2026-12-21 MST

1. Setup 04:33:57 to approximately 04:34:03 (last log write), 120/240 s estimate/cap, 5,945,528,320 B free. Exact sparse worktree created. Exit 2 on trailing `ls tests/B162{97,98,99}`: B16297 added the B16281 pair, not a B16297 directory. No test. Initial top-level node_modules link was untracked. The two historical receipts printed inside setup.log are not results of this run.
2. Authorized setup correction and typecheck 04:34:26–04:34:39, 30/60 s, 5,559,894,016 B immediately before typecheck, exit 0 in 12.756 s. Preserved only the new link outside the worktree, made an ignored node_modules directory with links to B16300's installed packages and .bin after byte comparison of package.json and package-lock.json. No install. Clean before and after.
3. Group 04:34:48–04:39:08, 240/480 s, 5,559,889,920 B before and 5,559,775,232 B after, exit 1. Real 260.098 s; Vitest 257.32 s. Clean before and after.

Each start verified all 15 hashes on the external reference copy only, manifest Git blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. Tape record blob 306af0cbdc7969dd0719a5f4510d2c8ce76b6045 checked verbatim. Fixture and test SHA-256 values precede execution in group.log.

## Test commands

```sh
npm run typecheck
node_modules/.bin/vitest run --project unit tests/B16299/felt-guards.test.ts tests/B16299/felt.test.ts tests/B16281/split-guards.test.ts tests/B16281/split.test.ts tests/B16267/row-guards.test.ts tests/B16267/touch-fold.test.ts tests/B16251/fold-guards.test.ts tests/B16251/fold-price.test.ts tests/B16298/carry.test.ts tests/B16298/owner.test.ts tests/B16270/flow.test.ts tests/B16277/motor.test.ts tests/clippers-dual/voices.test.ts tests/livesound.leastfade.test.ts tests/livesound.places.test.ts tests/shop.items.test.ts tests/shop.loops.test.ts tests/shop.buying.test.ts tests/shop.xr-sal-payment.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose --no-color
```

## Raw log SHA-256

```text
610a1ba71f1bb6edce38eaa5afc3139d7626be0db26e16982c0a3a2fa3c88a5e  setup.log
8b94ce78fc62827c4db4148bd21c00a39f2072d47658aa2ddd325872262a2f3b  type.log
c15f1283cfa24ce1d45595ad1d081306854daa75493311fed5b8f5c079815ad8  group.log
```
