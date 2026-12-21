# B16265 · Seven orders before the ante

One paid menu sequence completed in FIFO order with **no unexplained eligible stall** in 4,610 consecutive queue-active ticks. Sal began two puffs and a sip as he requested three prices. The corresponding prices were outstanding for 558 ticks during those actions. That is an observed scheduling overlap, not proof of a missed eligible reach, an amount of time guaranteed recoverable, or a reason to cut a gesture.

## Scope and reproduction

- [B16262](https://github.com/BrandonChurch93/VR-Poker/commit/bb8d190d1fb9e75cdea02b4c8dfb7ad86001c1fd), tree 1904ed23c3fde09c46b6f860d1833220b23519f3, parent d74a3f10bc02ed780de90fa1eb8cd9e8fa3f7580. Clean [observer commit](https://github.com/BrandonChurch93/VR-Poker/commit/018f45df27350889af3234c23d4f6600512f52eb), tree 7149b70845f278166301e8c17dfe4a2623ce17da. Only [fifo.test.ts](fifo.test.ts) added to base.
- 21 Dec 2026, [setup #1](setup.log), 45/90 s estimate/stop, 11:12:49–56 UTC, exit 0. No-checkout sparse worktree; manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 by Git blob API, external copies matched all 16 tree blob IDs and 15 SHA-256s. Package and lock matched before local dependency reuse, 8,340,492,288 bytes free.
- [Test #2](check.log), 90/180 s estimate/stop, 11:13:37–11:14:09 UTC, 32.367 s wall, Vitest 4.1.12, **1/1 passed**, exit 0. Clean before and after. Manifest ID and 15 external checks repeated; 8,258,158,592 bytes free. Absolute external VRPOKER_REFERENCE_COPY, GIT_NO_LAZY_FETCH=1, NO_COLOR=1. No third start or product edits.

```sh
timeout -k 1s 180s node_modules/.bin/vitest run tests/B16265/fifo.test.ts --maxWorkers=1 --no-file-parallelism --retry=0 --reporter=verbose
```

## What the player did

Live night.later, seed 1060, autoplay off, shipped timing list. The simulated controller's right fingertip opened the card on the felt and used each tile, Buy and Back, switching to Fun and games for the ball. Poker paths were converted to controller poses, trigger and squeeze. No supplied presses, named destinations or holds, synthetic queue, time manipulation, browser, display or headset.

The ante stayed pending for You, hand 1 step 5, from world 292 through 5064. The pot stayed $30 at those endpoints. Seven charges took the player from $200 to $120, one per order, zero shortage, full-table rejection, outstanding hold or refund. Queue depth peaked at seven. Tap is the input tick; request is the published world containing the spend; debit is the game event stamp, visible one world later. Reach, slide and delivery are published shop ticks. Age is delivery minus tap, not the guard clock.

| UID | Item | $ | Tap | Request / debit | Reach | Slide | Delivered | Age |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| bought.1 | lighter | 10 | 394 | 395 | 700 | 849 | 928 | 534 |
| bought.2 | whiskey_bottle | 20 | 472 | 988 | 1375 | 1524 | 1603 | 1131 |
| bought.3 | glass | 10 | 550 | 1604 | 2120 | 2269 | 2348 | 1798 |
| bought.4 | beer | 10 | 628 | 2408 | 2712 | 2861 | 2940 | 2312 |
| bought.5 | dice | 10 | 706 | 3000 | 3468 | 3617 | 3696 | 2990 |
| bought.6 | peanuts | 10 | 784 | 3756 | 4060 | 4209 | 4288 | 3504 |
| bought.7 | ball | 10 | 888 | 4292 | 4776 | 4925 | 5004 | 4116 |

At 5064 all eight physical pieces were present and asleep. Whiskey and the peanut bowl were on the floor, the rest on the table including both bought.5 and bought.5.2. Location is not proof of reachability. The player anted at 5261, called at 6464 and 8172, stood pat and showed. The $160 showdown pot went to You. Hand ended at 10132 with $240 for You and $160 for each opponent. Piles and pot matched the ledger, with no skipped motion or deck-identity fault.

## Eligibility and interpretation

The passthrough spy read arguments and return of the single native shop step per tick after it ran. No substituted implementation. The observer compared pre/post queue states with the actual gate, take-off field and room result. It separated FIFO, hand returning from service, outstanding price, busy hand, speech, deal, table, pose holds, active reach/slide and transitions. A front order staying queued or paid but not advancing without an observed reason is diagnostic; elapsed age alone never fails a case. No claim about optional early-price opportunities, cap saturation or the ten-night test.

The [gate](../../src/shop/system.ts#L311-L320) can ask a price as the prior serve ends even when a new rest pose starts. An outstanding price then [prevents reaching](../../src/shop/buying.ts#L537-L547). In the log, the glass price overlapped a puff in worlds [1606,1820), dice a sip [3002,3164), and ball another puff [4294,4476). Those intervals total 214 + 162 + 182 = 558 ticks at 60 Hz. During them priceOwed was true while busy, deal, level-one speech and table wait were false. This separates choice of an idle action before collection from a failure to advance after collection. No counterfactual was run.
