# The cap over the ten played nights, counted again with an order told by its orderId

A CORRECTION of `pipeline/look/bench/shop_pass49/e7dc2fee/nights/`. The tool at e7dc2fee told an order by its `uid`
(`bought.<n>`). The uid of an order dropped unpaid goes to the next order pressed (src/shop/buying.ts,
`nextOrderUid`), so a dropped order and the later order of its name were counted as one row: drops were missed
and the two orders' waits were added together. The tool at 8c8e7ce8 tells an order by its `orderId`.
Nothing in src/ differs between e7dc2fee's shop and this commit's as far as an order's way goes (the commits
between cut three kinds' triangles on the rough tier and changed bench tools).

Four runs, each from commit 8c8e7ce863736137e426a28a7ded6c6eb18c9137 with a clean tree, the list read. MEASURED:

| run | orders | served | gone with no serve | served orders that waited | wait of a served order, s: median / 9 in 10 / longest | of those that waited, s: median / 9 in 10 / longest |
|---|---|---|---|---|---|---|
| nine buys, first 3,600 ticks, the night's own head | 68 | 68 | 0 | 0 | 0 / 0 / 0 | - |
| nine buys, to the night's end, the night's own head | 68 | 68 | 0 | 0 | 0 / 0 / 0 | - |
| whole menu round and round, to the end, the night's own head | 110 | 102 | 8, all on the last tick of seed 1's night (peanuts after waiting 783.83 s, seven queued behind it) | 0 | 0 / 0 / 0 | - |
| whole menu round and round, to the end, the made-up look-round head | 130 | 124 | 6, each with the player's dollars under the price on that tick | 55 | 0 / 8.73 / 31.35 | 7.33 / 18.7 / 31.35 |

What differs from the counts written at e7dc2fee: only the look-round run. There: 127 orders (now 130), 3 gone
with no serve (now 6: seed 2 lighter; seed 4 flare, ball, quarters, peanuts; seed 9 lighter), 56 served orders
that waited (now 55), 9 in 10 of a served order's wait 9.08 s (now 8.73), median of those that waited 7.55 s (now
7.33). The other three runs' counts are as written there.

These nights are before the guard on a wait (B907, 2a); no src/ file of the guard is in this commit.
