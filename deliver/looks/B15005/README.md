# B15005 — Seven late departures, historical B14875

**Six recorded shop shortages; one probable shortage, unresolved in the full room.** No guard expiry among the seven. No direct per-order dollar ledger in these reports. The established failure is time in line, not demonstrated loss of money.

Historical game `2e4a0c8cf539cc4177abd76f31b5770db9599a67`; all source lines below refer to that commit. Evidence: `5e60bb0a00d9c1d98239785981ad5b16cfa0bedf:deliver/looks/B14875/`, P2.log and P2.json. Run `node deliver/looks/B15005/receipts.mjs` with the evidence objects already local. The reader joins the two reporters of the same run, not independent repetitions. No new gameplay or tests; not proof on L. Main journal's B14936 note adds no separate transaction record.

## What the receipts show

P2.log line numbers: failure / full-table longest stand / full-table totals / separate stand-in. Ticks are relative to each night. “Short” is the shop's refusal, not a game-level spend rejection. For each direct row, unpaid and no refund due are code implications, not measured wallet balances.

| Seed/order | Item | Queue → exit | Behind + first | Shop result | Payment / refund | Stand-in last phase + event | Lines |
|---|---|---|---|---|---|---|---|
| 1/10 | boombox | 2731 → 11166 | 7980 + 455 | Short | Unpaid / none due | waiting + short | 1278 / 23 / 24 / 373 |
| 1/33 | flare | 35731 → 42883 | 6649 + 503 | Probable short | Unknown / unknown | waiting + short | 1314 / not printed / 24 / 373 |
| 2/10 | hairspray | 2731 → 10460 | 7233 + 496 | Short | Unpaid / none due | waiting + short | 1350 / 27 / 28 / 377 |
| 3/10 | lighter | 4531 → 11868 | 7201 + 136 | Short | Unpaid / none due | waiting + short | 1398 / 31 / 32 / 381 |
| 4/9 | flare | 2431 → 9758 | 7248 + 79 | Short | Unpaid / none due | waiting + short | 1434 / 35 / 36 / 385 |
| 5/8 | flare | 2131 → 7732 | 4841 + 760 | Short | Unpaid / none due | waiting + short | 1446 / 39 / 40 / 389 |
| 6/8 | firecrackers | 2131 → 8416 | 6281 + 4 | Short | Unpaid / none due | queued + short | 1470 / 43 / 44 / 393 |

- Full table: `tests/shop.takeoff-table.test.ts:99–124,799–819` checks UID and item on departure and guard by order ID. P2.log:64 counts 123 orders, 105 served, 18 unserved, zero guard drops. The six “left for want of dollars” labels actually query `shortOrders` by order ID and require no sampled phase beyond queued/waiting (`tests/shop.stand-helper.ts:31–61`). No observed payment request on these six. The label alone does not identify a wager, a spoken answer or a game refusal.
- Mechanism: `src/shop/system.ts:363–364,971` defers spending. Orders start unpaid (`src/shop/buying.ts:420–439`); a shortfall can drop them before asking at :710–716,734–747,766–794. A refused or unconfirmed spend also produces short (:580–589), but needs taking_payment first. See `src/shop/engine.ts:640–652,725–740`. No per-order money_spent, move_refused or givenBack measurement here.
- Seed 1's longest unserved stand was 1/10, so :23 cannot classify 1/33. Stand-in :373 matches seed, item, entry, exit, order count and last tick; it assigns buy.short by tick count, not by ID (`tests/shop.takeoff-night.test.ts:127–145,262`). Even a struck Buy can produce that event (addendum 001:94). Departure 42883 before final tick 47533 does not by itself exclude cleanup: `src/game/game.ts:271–273,954–975` separates nightOver from the later announcement. At closure, unpaid orders disappear and paid undelivered ones are returned (`src/shop/buying.ts:594–609`). Do not claim a refund or its absence on 1/33.

## Actionable failure

Six of seven were already over 5,400 ticks before reaching first place (all except 5/8). Each reached first on its preceding delivery tick (P2.log:1266,1302,1338,1386,1422,1458 respectively). Even instantaneous refusal then would leave 1/10 late by 2,580 ticks. For 6/8 only four ticks remained after the preceding flare. The guard excludes time behind others (`src/shop/buying.ts:658–691,818–826`); it is not the queue-to-exit bound. Nothing here identifies a missed legal gap, skipped turn or a specific talk block. Preserve `kit/13-SHOP.md:37–39` and the original red assertions.

Smallest diagnostic change proposed, not applied: in `tests/shop.takeoff-table.test.ts:104–120,812` retain each order's last phase, ever-paid flag, spend request and confirmation ticks, and on departure print order-keyed short/full, current nightOver, and newly appended refund by UID/item/tick. Record explicit spend refusal separately from no confirmation. To locate the backlog, count blocked ticks for the **preceding** order by the gates at `src/shop/buying.ts:695–705` before changing scheduling. Shortening only final refusals cannot fix this cohort.
