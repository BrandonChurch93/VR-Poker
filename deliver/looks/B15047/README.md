# B15047 · Paid debris, intact returns and cleanup on E

MEASURED Dec 20, 2026 MT. The new paid-shards case and its two intact control files passed 14/14. The broader batch was **red: 84/85 in 13 files**, with the existing seed 7 fresh-order failure. A distinct funded-expiry test passed alone. TypeScript and the stock scripted whole-night check passed.

## Exact input

Clean E cffc38bfc16d8275e5797dab0b920258e7bda684, tree 4d4db48b828002d92b10d843e447f7f2405b56ec, before and after each job. Relative to D df7cd43343ac660a526380394ec247e0c1c9a1b0 the source and test changes were src/shop/laststep.ts (b2ec93cb3f9e03e8e8ca795a50a95beb0db807b0) and tests/B15034/paid-shards.test.ts (6a22041e966e860cb05effce66f0dd650bb17bb1). Both match 46228fe460c736fee9bb2e95d2c58fc3bdd78517. The twelve neighboring test files and the separate funded test match G 802f114e207b3ee382032ad9355de4de2dd112cf.

Node 20.20.2, npm 10.8.2, npm ci installation from B15021 with unchanged package and lock. Sparse checkout; external reference copy verified by prepareReferences against tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798. Over 17 billion bytes free before each run. Output saved externally until all jobs finished. UTC logs dated Dec 21; Vitest output has ANSI styling stripped. No test, source, timing, threshold or pin changes.

| Job | Time MT | Estimate / cap (s) | Command and receipt |
| --- | --- | --- | --- |
| 76829 | 18:02:24–18:02:33 | 60 / 120 | npm run typecheck, exit 0, E-ts.log |
| 96390 | 18:02:36–18:04:23 | 360 / 720 | npm test -- --maxWorkers=2 --reporter=verbose plus 13 explicit files and blob IDs recorded in E-regression.log. 103.44 s, exit 1. |
| 26772 | 18:04:31–18:05:37 | 120 / 240 | npx tsx tools/lib/gate-night.ts --mode capture --seeds 1987 --out ../out/E-phase7.night.capture.json, exit 0, E-stock.log |
| 42618 | 18:05:39–18:06:15 | 180 / 360 | npm test -- --maxWorkers=1 --reporter=verbose tests/buy-again/funded-expiry.test.ts, 33.37 s, exit 0, E-funded.log |

## What the batch showed

- E-regression.log:385–386. One paid beer became shards at tick 1293. Still present through tick 7953 while watched, including the first hand end at 6625. No take or return; once unseen the shards went away on 10914, after hand two ended on 10913. The test uses scripted pickup and throw, followed by anonymous stock uses, not three further physical throws.
- Original shop.vincekeeps 8/8 and shop.wetglass 5/5. Intact hairspray take 1955, away 1956, back at hand end 5825 and resting 5852. Full glass hits registered as drinks, dry ones as throws for all three men.
- Other passes: shop.laststep 16, shop.temper 5, shop.tracking-return 9, shop.closed-return 3, table.glass-return 8, table.breaks 13, shop.finewallet 11, table.shards-tidy-mouse 2, shop.paid-bottle-after-check 1 and two shop.broken-cap cases.

## Unresolved original assertion and separate control

E-regression.log:373 and final stack trace. In tests/shop.broken-cap.test.ts:152 calling order at :85, three ticks after the fresh lighter press the plate was BUY, expected ORDERED. The first expiry, no extra payment and subsequent cleanup checks through :151 passed. Later delivery, zero-balance and glass assertions were not reached. This is not a timeout. No rerun. The same failure and same test blob f6e89c2ba96d7d2e39954144033890d8678a6b60 predate E in [B14871 group B](https://github.com/BrandonChurch93/VR-Poker/blob/123ca2b1f7e5797b19575c35d9d9a15e3eea6441/deliver/looks/B14871/README.md). The ordinary player's exact cash trajectory was not separately measured here.

Isolated original tests/buy-again/funded-expiry.test.ts e4a379a76f34921af75bbc252fe741db46405a81 uses seed 7 and a legal fold after expiry. Unpaid order_9 expired. Only fresh order_10 paid 10 dollars and delivered one resting lighter, still present through the next deal. Refusals before expiry: knock_facing_a_bet 3259, out_of_turn 3638, too_many_cards 10362. This alternate input does not clear the original failure.

## Stock scripted night

The original gate3.nightLine evaluator returned pass. The list-timed night ended left after 23 hands, player 840 dollars, 1,729 happenings. All 121,132 ticks had 52 distinct cards. Longest quiet 779 ticks; 645 lines without prohibited repetition. E-phase7.night.capture.json is byte-identical to the C stock record from B15031 (SHA-256 d5e7d6090523e2f234af5aaa9c2cab9e6aa0435400c5caa3a71506ed0c94d470). This stock gate uses named moves, not byHands. No separate balance replay, full suite, hardware, rendering, deployment or release approval.
