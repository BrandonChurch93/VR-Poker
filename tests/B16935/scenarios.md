# B16935 — unchanged witnesses versus lost scenarios

The last change to both tests/shop.nomoney.pins.json and tests/shop.nomoney.test.ts was d2b7a20da9b4e20d0e23cdb27e35713d281a2c9f (B12303), a test-only change on 39b70ae7efc0b27df78324b0515bf306c8cf735b. The earlier B10877 clippers row originated at b7ff07ebfe699d3f92797ca773f5492e8f95ddc2. The left column below is the contract at d2b7a20, not a claim to have replayed those long nights. The right column is build_suite_operator's B16889 stock stdout at 0e86e8c17a4c5ebd8f35701ef03ed5b5e4a8e523 (before.log, no final assertion diffs). B16919 6014e28c2245da555f566378dcb454a063e066d0 has the same shop, game, table, talk, list and no-money tests. Its changed hand and sound sources mean B16889 is not itself a B16919 run.

## Inputs

tests/shop.nomoney-nights.ts:116–146 reads the same stock rotating input for all of these: readTheList beforehand, startNight night.later, autoplay, stillInputs each tick, shop.buy:<id> at relative tick 30 + 300n, SHOP_ITEMS[(n + seed) % length]. The first queue observation is one tick later. For 35, 22, 7 and controls 6 and 9 use the sweep at :22–30: 600 ticks facing the table, 8°/tick to 170°, 60 away, back; pitch −35° × (1 − yaw / 170°). Others use the still head. Rows :309 and :767 use the very same cached play. An immediate rejection is stamped on the input clock; settlement of an existing queue entry is on the shop step. They must not be counted as the same event.

## Four failing rows with unchanged orders and truncated tails

- 41 (:309 and :767): boombox 1531, $40/$50, G1.02 2632, departure 5705 → 5709. At 5887 the stock window sees 179 ticks, not an early transition.
- 52 (:414): darts 7831 guarded, ball 8131 and quarters 8431 short on the very same tick, 18732 → 18756. Stock sees 159 ticks. Two buy.short, none for the guard.
- 122 (:414): whiskey, glass, beer and dice 5968 → 5988; camera short 19135 → 19155; quarters 31777 → 31869; guard camera 36137 → 36229. Stock sees 91 ticks of the final plate.

## Other 14 failing rows, not permission to accept new outcomes

| Seed and row | Earlier required behavior | Operator output and why a longer tail is insufficient |
|---|---|---|
| 18 :309/:767 | Hairspray 8731 → 13524, $0/$20 | Boombox 8431 → 13280, $40/$50 instead. G1.02 still 12342. |
| 198 :309/:767 | Hairspray 3331 → 9392, $0/$20 | Same identity and G1.02 3201 but 8781, 611 earlier. Full 180/BUY already visible. |
| 35 :309/:767 | Quarters 2731 and camera 3031 → 8640 | Extra ball 2431 → 7900; pair now 8352. G1.02 3342. |
| 22 :309/:767 | Extinguisher 19531 → 22508 ($20/$40), quarters 22831 → 23906, extinguisher 24931 → 28781 | Only clippers 25231 → 28816, $0/$30, 148 ticks observed. Same G1.02 21342 cannot replace the three lost orders. |
| 7 :309/:767 | Lighter 3331 → 6988 | Firecrackers 1831 and lighter 3331 both short at 6941; G1.02 2184. |
| 93 :367 | Darts 931 served 3476, 14 served, zero guard or short, game over 19565 | Darts 3480, end 19685. Same counts; not an incomplete plate. |
| 51 :414 | Guard darts 8131 and short ball 8431 at 18367 | Dice 7531 and peanuts 7831 short at 15403. No guard in measured window. |
| 30 :443 | Darts tap 9030 refused immediately at $10 free/$20; five standing, $50 in hand. Two shorts 5732, no guard, 13 served, end 19173 | Darts 9031 actually queued, guarded 16854; end 49835. Not a refusal on the press. |
| 166 :785 | Clippers 19831 → 22255 short, after darts tap 22230; Sal's sole reply raised by tap and begun 22254. End after three farewells 30924 | Clippers short 22151, **before** that tap. End 30972. The order of causes changed. Operator summary does not identify which farewell assertion fired first. |

The two unaffected controls were seed 6 (firecrackers 8416, G1.02 2442) and 9 (glass 11869, G1.02 11238). These are differences in observed cases, not a single-commit causal attribution for every seed.

## Smallest separate fixture plan

Keep the rotating integration probe. Reuse the real player and its existing explicit menu input path (playMadeNight / playNight only), adding event-driven triggers rather than artificial balance or queue writes. Bound setup by ticks and reject missing prerequisites. Keep each item, number of distinct orders, gaze path, dollar margin and exact event side; the goal is not finding another random seed.

- Use an actual poker turn to spend through a reserved price while Sal is occupied. Keep one, two simultaneous, and three sequential orders, including repeat extinguisher, and distinct preceding G1.02 lockout ages. Require one short per unpaid order and no second line or pending reply through the entire plate tail.
- For 51 use a visible full table with no eviction, darts first and ball behind; verify 1800 eligible ticks, no guard charge or voice, and one short for the ball. Do not count ticks Sal is kept.
- For 30 queue five real orders with $40 reserved out of $50 before striking darts. Require one tap refusal, no order, no debit, no handoff, both lighter/glass shorts, and the original complete ledger/no-guard control.
- For 166 arrange a legal bet leaving $20 against clippers at $30 with nothing free to spend. Strike darts just before the next genuine gap, outside G1.02 lockout. Track raised, begun and observed clocks, sole reply attributed to tap, both unpaid, 1200-tick observation and the full 17-sale/$390 ledger. Preserve lost-keys end and all three uncut farewells as a separate required sequence.
- For 93 keep the real player-turn and 14-service sequence, a bounded actual completion, specific darts receipt, zero guard/short and no 26131 order. Check receipt and completion against independent service and end-of-speech checkpoints, not the failing output itself.
