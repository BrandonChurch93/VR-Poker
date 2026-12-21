# B15620 · One browser night on AS

The player left with $660 after 16 settled hands. The game emitted `night_ended` at tick 94,203, observed at 94,204, with reason `left` and $0 returned. The last pot went to the player for $190 at observed tick 93,314. That payout and the end of the night are different moments.

| Seat view | Observed tick | Result |
|---|---:|---|
| [Opening](opening.jpg) | 0 | $200 per seat |
| [First payout](pot-1.jpg) | 12,755 | Sal $280 |
| [Eighth payout](pot-8.jpg) | 51,368 | Vince $280 |
| [Last payout](pot-16.jpg) | 93,314 | You $190 |
| [End](end.jpg) | 94,204 | Left with $660 |

## What was tested

The [build pin](../build/pin.json) identifies AS commit `3951dcf5c745f6f0b6b1adb306f50587f3d40ad5`. The [driver](../build/driver.py) ran the verified play build in browser capture mode, rough tier, night.first, seed 1988. The [observer](../build/observer.js) switched autoplay on once, then advanced the simulation one tick at a time. This tests named moves, not manual input, a headset, real-time performance, continuous rendering, audio playback or the stock suite.

The WebGL renderer reported ANGLE (NVIDIA Corporation, Tesla T4/PCIe/SSE2, OpenGL ES 3.2). All 18 seat views had a draw and pixel readback: opening, every pot push and terminal. No context loss or driver-recorded browser errors occurred. The five retained JPEGs are full-frame 1280 × 720; the other 13 have measurements and hashes only.

## What the ledger shows

At opening and after every one of 94,204 ticks, all 52 distinct card identities matched their expected ranks and suits, and the cash total balanced. Two $200 top-ups brought $800 to $1,200. Final balances were You $660, Sal $90, Donnie $130 and Vince $320, with $0 in the pot or house. Each push matched the contributions, carried stacks, shares and post-payment balances.

The observer recorded 1,335 events and 498 step-number records. Ten moves were refused: eight out of turn, one for too many cards and one knock facing a bet. All are included below in the data; play continued. The longest stretch without a game event was 779 ticks. There were 506 line starts without adjacent repeated line IDs, and 150 distinct once-only IDs with no repeat.

## Reading the evidence

[Measurements](measures.json) include the checks, frames and night ledger. [SHA256SUMS](SHA256SUMS) covers this report, the measurements and the five JPEGs. Run `sha256sum -c SHA256SUMS` from this directory.

- Events: game tick, observed tick, hand, event name. Refusals use the same first three fields, then attempt and reason.
- Decisions: observed tick, step number, hand, pending actor and pending action. These are observations, not evidence of human gestures.
- Balances: observed tick, You, Sal, Donnie, Vince, pot, house in dollars. Only changes are stored.
- Payouts: opening and after are seat dollars in that same order. Put, shares, carry and odd are $10 stacks. Push is the event tick; observed is the frame tick.
