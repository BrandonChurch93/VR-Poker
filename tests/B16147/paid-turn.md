# B16147 · Where the paid Call went

On 38b065a970f7f1f2a908da40ab3e6cd4b804015d the second hand's Call already succeeded **215 ticks before the purchase**. Neither branch of the unchanged paid-call fixture reaches its intended overlap. This does not verify the overlap on that build.

## Comparison

Baseline 59aefcf96435339ec7f74831944a489a2c7aeede and candidate 38b065a9 have identical tests/table.paid-call.test.ts. A temporary observer outside the source tree used each snapshot's own engine, systems, config and shortcuts. Fresh seed 3 live night.first, seated, playerByHands, autoplay off, still inputs, a/ab/d/s/y once per new player step, lighter at 8572; immediate and wait-for-pickup separately. It recorded rather than asserted the first post-buy press, then followed the fixture's no-more-presses condition through tick 10372. Event ticks below are the ticks processed; the engine clock reads one higher after a step.

The first 54 game events are identical across all four runs. In hand one, the draw comes to You at 4826. The knock at 4827 is accepted, and Donnie speaks at 4838. Event 55 at 4928 is the first difference:

| Observation | Baseline | Candidate |
|---|---|---|
| Sal at 4928 | E2.04, then A5.31 at 5296 | A5.31 immediately |
| Vince exchanges three | 5476 | 5108 |
| Hand two betting opens | 8571 | 8203 |
| Donnie bets one; You to act | 8724 | 8356 |
| Actor at purchase 8572 | Donnie | Sal |
| Debit / collection | 8716 / 8840 | 8596 / 8720 |
| First player press after purchase, immediate / waiting | Call 8725 / Call 8841 | Knock 9645 / Knock 9645 |

B15510 (73a6655f319d92402915b6f74894a7fefa139b1b, src/talk/engine.ts, draw.swap) retires the unspoken draw question when the answer succeeds. tests/B15510/draw-question.test.ts protects this behavior. The removed 368 ticks account exactly for the advance through Donnie's bet, without a changed bet or card choice.

Both candidate traces match. Step 41 has one to call, 15 in hand and five in the pot. At 8357 a single push_stacks pays one; at clock 8358 Vince is next, 14 remain and the pot is six. Vince calls at 8555. The purchase has no card focus, records a one-stack hold at 8596 and an owed row at 8597; Sal takes it at 8720. Delivery is recorded at 9180. Step 46 opens at 9644 with 13 remaining and eight in the pot. The draw shortcut yields a knock, not a refused or swallowed Call. Baseline step 41 instead starts after debit with 14 and five, then pays one to reach 13 and six in both modes.

No evidence supports changing payment handling, restoring a stale lesson or inserting a compensating pause. The fixed purchase no longer selects the target event window. Leave the fixture and product unchanged pending a coverage decision.

## Identifying the original window

The recorded opening of hand two follows this order. Rows are processed ticks, not input timestamps.

| Game event or dealer action | Candidate | Baseline | Pending after processing |
|---|---:|---:|---|
| Hand starts, ante called | 7380 | 7748 | Donnie ante |
| Player pays one ante, 15 left and four in pot | 7513 | 7881 | Sal shuffle |
| Shuffle starts | 7573 | 7941 | Sal deal |
| Deal starts | 7813 | 8181 | Sal finish_deal |
| Deal done | 7814 | 8182 | Sal open_round |
| Sal looks at cards | 8115 | 8483 | Sal open_round |
| Sal idle | 8195 | 8563 | Sal open_round |
| Betting starts before draw, then Donnie's turn starts | 8203 | 8571 | Donnie turn |
| Sal finishes turning to a man | 8347 | 8715 | Donnie turn |
| Donnie bets one, then player's turn starts | 8356 | 8724 | You turn |

The baseline input was the first input observing the paired hand-two betting_round_started (before_draw) and turn_started (Donnie, zero owed, may bet) events. This is an observable game condition with 15 player stacks and four in the pot on both builds. No alternate purchase was simulated.

Measured from the fixed buy, debit / touch ages are 144 / 268 ticks on baseline versus 24 / 148 on candidate. In both modes on both builds, the owed row appears at debit + 1, Sal starts taking money at debit + 3, and collection occurs at debit + 124. The first 54 ordered event records match byte for byte; the question-retirement regression coverage was added in bc0a074ab14463f374fd96e09f4b21f01b69e367.

## Scope

Dec 21, 2026. Preparation and history reads within the 180 s estimate (360 s cap); external manifest verification 15/15, clean dependency install with scripts disabled, no lock changes. One sequential diagnostic, 13,180,964,864 bytes free before launch, 33.746 s elapsed (60 s estimate, 120 s cap), exit 0. This is an observational replay, not a passing test result. No third launch.
