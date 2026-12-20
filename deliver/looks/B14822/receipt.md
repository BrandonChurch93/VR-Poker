# B14822 — B14816 independent stock checks

Tested detached d5fe7e2f6a21610dec5d3b4ebc1711878df8294f (tree 3af59edb00bb6b89ee82fc558a1339cdb6ed2c63), not this evidence branch. B14816.bundle SHA-256 bce202dac76fc8e163c6508960ba0a23cf2512b56889a0e6b84714ef9cad1e44 verified, ref lead/b14816-proof, prerequisites ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9 and 802f114e207b3ee382032ad9355de4de2dd112cf. Evidence starts at the latter. Clean and 17 GiB free before runs; verified external approved reference copy. All nine selected test files unchanged against B14781 target e3d4a7570ba19a99133d120d137a8199e99e67ba.

Sequential single worker; one invocation per group. Estimates 4/6/8 min. Commands from detached checkout:

```sh
export VRPOKER_REFERENCE_COPY="$(realpath ../out/refs)" TZ=America/Boise NO_COLOR=1
timeout 8m ./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --reporter=verbose tests/cash-takeback/withdrawal.test.ts
timeout 12m ./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --reporter=verbose tests/hands.mouse-readhand.test.ts tests/men.handback.test.ts tests/hands.qa5-scripted-whiskey.test.ts
timeout 16m ./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --reporter=verbose tests/men.reserve-payment.test.ts tests/hands.buycard.test.ts tests/hands.mouse-cash.test.ts tests/hands.mouse-cash-sweep.test.ts tests/table.rankingput.test.ts
```

## Cash and hand results

- cash.log: 10 pass, 1 fail, exit 1, 25 s wall. Same as B14781 direct.log: withdrawal:135:24 live seed 96, stack.You.14 released into air and excluded from player money, immediate unchanged-pointer down with left empty, then 120 ticks. First failing observation is grips [house_card] instead of [ranking_card]. Explicit move to card and settled-stack cases pass. No earlier incorrect pick tick recorded. In mouse.ts, rankReach requires an already targeted ranking_card; this receipt does not establish a change to initial selection.
- hand.log: 9 pass, 3 fail, exit 1, 59 s wall. Whiskey 3/3. Mouse-readhand 4/6: all ranking cases and no-Tab house pass. House Tab+0 and +6 correctly held by nearer right hand after 22 ticks, but maximum pre-hold movement 1.6149376029896476 mm exceeds 1 mm at :104. No-Tab right grip after 16 ticks with 0.00 mm. The log records a maximum, not its tick.
- Handback 2/3. First failing assertion :132, night.later 1987, left stack.You.12 released 1152, floor 1179, taken 1186, landed 1262. Elapsed 76 vs 180 from pickup. Right 1243→1323 also logged but not asserted after left failed. The stock test expects a full interval after pickup; src/scenes/table/queries.ts:1392–1426 budgets from stackExit, with carry allowance. b18582823 changed pickup-based timing to first exit before B14781, followed by 08afa71b2 and 73d236675. This is a clock-definition mismatch, not evidence locating the first red build. No matched B14781 hand run found.

## Stock

Started 15:00:33 MT; pending at checkpoint.
