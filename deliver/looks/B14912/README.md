# B14912 · Phase 6 stock shop checks

At 16:17:48–16:19:31 MT on 20 December 2026, the exact clean B14900 commit 07fddeca7cceacc0bdf84c825ecbef0f880dc967 (tree 6558cc81396c505f5fa04a864d5effa230dda070) ran the six files together once. No filtering, exclusions, project selection, worker override or timeout changes in Vitest. The outer 600-second limit was not reached. The reference directory was copied whole, manifest checked and the configured keys verified externally. Free bytes and input hashes are in shop.log. The report was outside the tree until committed here.

    npx vitest run tests/shop.items.test.ts tests/shop.comeback.test.ts tests/shop.gags.test.ts tests/shop.disposal.test.ts tests/shop.flow3d.test.ts tests/shop.buying.test.ts --reporter=json --outputFile=/home/user/workspace/out/sweep/phase6.shop.vitest.json

Exit 0; 163/163, 0 failed, 0 pending and 0 todo. Items 8, comeback 4, gags 135, disposal 7, flow3d 3 and buying 6. Report SHA-256 ad1974b8491d30ebf25f771492de317fcc1fd6387db5f405282450b848fc2ea7. Prior B14871 (529490a38c) ran grouped batches on 2e4a0c8c, not this checkout. No exhausted prior attempt at this exact run located.

## What the gate reads

Applied testsOf and namedLine exported by tools/lib/gate3.mjs:182–196 to the report using its five Phase 6 shop expressions at 680–685. All matched names passed, not just one per expression. The independent configured item count is 18. The event list has 125 entries.

| Named line | Required matching assertions | Passed |
|---|---|---:|
| Buyable | buys all 18 items, decrements bankroll accurately (disposal:530); audits all 18 catalog items: purchase validation (flow3d:438) | 2/2 |
| Usable | can raise every single one of the 125 events declared in script/shop_events.json (items:209) | 1/1 |
| Acts | there is one gag for each of the 125 events of script/shop_events.json (gags:32) | 1/1 |
| Come-back | kit/13-SHOP.md section 7 gauntlet: fires items at every man mid-hand, recovers all protected objects, and finishes the poker hand cleanly (comeback:89) | 1/1 |
| Deadline | automatically returns all 5 shop.alwaysComeBack kinds within shop.returnSeconds (comeback:15) | 1/1 |

The direct buy and use calls test accounting, wiring and props. Gag presets use supplied presses; gags:112 checks event dispatch and required speech, not physical performance. The gauntlet runs a separate seed-101 Game and shop engine with seven named items, three hand actions and a minimum of two stages. The five returns use explicit displacements and Sal as the reachable man, with the clock advanced to three seconds. These are not first physical exit-to-handoff measurements. GPU disposal is not between-hand room cleanup. No full gate, hand-grip tool, parts check, sheet, judged views, build, shaders or headset run here.

## Highest-priority missing interaction at inventory time

B14899 (445d3c5c6e) cited B14828 (764fc40bce): 43 of 48 keys-offer pairs not established in that survey. B14867 (b59a5903b8, check.tsv and README) subsequently recorded supplied dispatch and game receipts for those pairs. Its 71/72 result still has the missing boombox Play G3.m17 start. Its Donnie peanut was named in plan.ts:58 at 6193, received 6194, with C6.11, stake at 6493 and terminal night 12279. That is not a physical launch.

B14895 (f1b6015a4) instead measured one real nut from a paid bowl hitting Donnie and returning safely but not during a keys decision through settlement. Combine those boundaries: hand-buy the bowl, throw one nut at Donnie during stake_keys, require a single actual reply, safe landing, unchanged pending offer and pot, then stake the same ring and reconcile payout. This is missing proof, not a demonstrated bug. It is not the exhausted B14887 drink/last-step trial. B14916 is the separate follow-up, not part of the 163.
