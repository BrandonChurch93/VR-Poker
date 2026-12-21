# B15191 · Last ten dollars while a discard is pending

**Pass, one paired test.** L 77744960e84f712b58a7f8d3af8bb9789b1d02b8 plus only tests/B15191/pending-draw.test.ts at c1c59886623e8edcaf54b21b495c2cc28bcb9e4d. Strict TS 24465 exit 0 in 2.308 s (25/50 s); clean P1 14020 exit 0 in 48.269 s (110/220 s). Logs include UTC, free bytes, revision, command and timing. Working prefix and terminal colors removed. No second trial.

kit/13-SHOP.md:37–40 and kit/02-SUBJECT.md:87–95 require a purchase that empties the wallet in-hand to make the player all in, not to erase the draw or prompt for keys. Unlike tests/engine.last-stack.test.ts, the last purchase here is made during the player's own pending draw after the opening call, not facing a bet.

## Paired inputs

night.first seed 6, live by-hands, autoplay off. Scripted fingertip taps on the house card for three boomboxes and hairspray ($170), then playerHands places the ante and pays the opening call ($10 each). At 6810 both reach step 16, the player's draw, with $10. Both revisit Fun and games → quarters with the left hand, maintaining the previous right-hand sample. Same 390 ticks allocated to card navigation: wait instead of Buy for the control, Back in both. A one-card pull and the showdown use the game's playerHands script. No direct game input, cash or card replacement, or writes to world state. This is script-driven input including named holds, not physical headset evidence.

| Milestone | Back without buying | Buy quarters, then Back |
| --- | --- | --- |
| Charge | None during draw | 7223, $10 once, all in by spending, draw pending, pot still $70 |
| Player swap | 7734, one card | 7734, one card |
| Next betting round | Bet 8340; all in by call 8859 | Skipped 8112, player_all_in |
| Player shows | 9770 | 8730 |
| Sal awarded pot | 10146, $100 | 9106, $70 |
| Pot pushed / hand ends | 11000 / 11120 | 9420 / 9540 |
| Physical stacks Donnie / You / Vince / Sal | 17 / 0 / 19 / 27 | 18 / 0 / 19 / 25 |

The buy charged 23 ticks after leaving the menu input sequence and 511 ticks before the swap. The pending step stayed intact. Both hands replaced card.37 with card.2 and showed identical fives. Logical and physical player IDs agree at entry and show. At every tick, 52 distinct expected card identities and faces, and $800 in seat balances plus pot and cumulative spend. At hand end, the physical pot was zero, each physical balance matched its logical value and the payout ledger, unique receipts matched the purchases, and there were no refunds, queued orders or remaining holds for an order. Neither branch received a refused move or a keys offer before hand end.

p1.log contains DRAW91 summaries and EVENT91 selected rows [tick, resulting stage, pending action, player dollars, pot dollars, event]. The four first-error fields are −1 in both runs. No red stage, no proposed product change. The next ante, a different seat order or a tracked-controller draw are outside this case.
