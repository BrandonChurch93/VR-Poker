# B14930 · Controls and grips, Dec 20, 2026

Clean detached c7b76b5f02d38d0390f1b47365a909325e90fa76 tree 6ab437634d7f057d3e702de812cf3728d9702368 before and after. A separate worktree holds this receipt. Inputs from the sparse checkout, approved tree archived to an external out/ copy; verifiedNames 15, configured keys 14. VRPOKER_REFERENCE_COPY set. 12 GiB free before npm ci --ignore-scripts --no-audit --no-fund; 11 GiB before each check. No production or test changes. One invocation each, stock timeouts and zero retries. Two unit processes overlapped, one worker each.

## Results

- Stock hands: 17/17 measured, passing, in coreGrips order with heldIn matching each name. 3,887 summed ticks, 2,436 held. Right hand: 15 scripted bench fixtures plus the table fan and room chain. Maximum logged skin depth 3.89 mm and thumb offset 7.333 mm (limits 4 and 8).
- Controls: 15/15, 121.11 s. QA5 throws 8/8: cards to Vince back in 39 scripted / 43 mouse ticks; cash to Vince or Sal spent once at impact + 1; die to Vince. At the live turn the tests check both ledgers and the unchanged deal. QA5 bluff 4/4: voluntary show or keep private by script and mouse through hand end. QA5 all-in 2/2: shortcut setup, physical calls, two hands, 14,989 / 15,005 ticks with deck and money checks. Desktop listener 1/1: simulated focus losses interrupt three watch holds; accepted leave at 9672, next night's ante at 396. No DOM or browser.
- Controller group: 102/102, 109.47 s. B12367 grips 58: 28 bench kinds per side plus one combined scripted fan / mouse chain case per side. B12367 shop 44: each arm, 18 paid objects plus four seat objects, 7,109 held ticks, no lost tracking or wrong hold. Peaks in these 44 rows: reach 542.182 mm, skin 3.083 mm, thumb 7.977 mm (left quarters), resting error 1.09 mm. Purchases by shop.buy press, then simulated controller pickup, inspection and set-down, not each item's special use.

Both JSON reports count zero failures, pending or todo. These 117 unit cases and the separate grip gate are not a full night without shortcuts, all moves on every device, actual hardware, or a substitute for known red tests outside this selection. No overlap with the B14875 nights paths.

## Commands

R is the external output directory. All three exit codes were 0. The six untouched outputs are in raw.tar.gz (SHA-256 0b66ac67a31ea82506efbbc662abce8492979c1ff2cf5f1e7031493568f5e8be); compared against originals with tar -d.

```sh
export NO_COLOR=1
timeout 60 npm run hands -- --out "$R/hands.json"
timeout 480 node_modules/.bin/vitest run --project unit --maxWorkers=1 --reporter=verbose --reporter=json --outputFile.json="$R/controls.json" tests/hands.{qa5-throw,qa5-all-in,qa5-bluff,night-key-cycle}.test.ts
timeout 480 node_modules/.bin/vitest run --project unit --maxWorkers=1 --reporter=verbose --reporter=json --outputFile.json="$R/grips.json" tests/hands.{b12367-grips,b12367-shop}.test.ts
```
