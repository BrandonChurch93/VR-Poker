# B16941 — first eligible gap after a real bet

Tests only, from B16919 6014e28c2245da555f566378dcb454a063e066d0. This branch adds four independent first-gap cases. It does not edit or replace the rotating-menu integration rows, their pins or production. The previous B16935 migration matrix is separate.

## Reproduction and scope

~~~sh
node_modules/.bin/vitest run --no-file-parallelism tests/B16941/first-gap.test.ts
npm run typecheck
~~~

Stock typecheck exited 0; four of four passed in result.log. Setup was start 1. The timing probe at 0e4c767a4888595600549f9374fb15f1f5b4843f was start 2 (probe.log and type1.log). All four diagnostic stops saw the player bet, then a still-blocked queue 60 ticks after the lesson ended: B1.m02 was active, age zero, 360 ticks behind. The final tests use eligibility rather than estimating an idle interval from one line. Start 3 produced result.log and type2.log. The original probe belongs to the earlier commit, not a separate passing result.

## Input and oracle

Read the shipped timing list. Start night.first, seed 2, live by hands without autoplay. At the player ante prompt use real shop.buy presses and wait for each delivery. A matched pair buys camera twice, boombox and extinguisher for $170. The lighter case also buys a $10 ball. The boombox case instead buys camera twice, tonic and clippers for $140. The locked cases press an unaffordable boombox and observe the real G1.02 before ante; the fresh cases do not. No game state, wallet, queue, speech, gate or clock is set by the test.

Use live pokerKeys A to ante. On the player's first free turn under E2.m02, reserve the entire remaining cash on a single item, then use B to put $10 in the pot. Require the real wager at press + 2, the order still unpaid and marked short, no loss of turn to the shop, zero eligible ticks while queued, and removal exactly at input + behindTicks + 1. A 1200-tick outer limit cannot make one missed eligible tick pass. The refusal must name this order and UID once, debit nothing, deliver nothing, refund nothing, and agree between engine and world on every observed plate tick. T is the shop settlement tick; dispatch T−1, game T, event read T+1. A rejected earlier tap has a distinct clock.

| Target | Cash before → after wager | Input | Bet read | Blocked ticks | T | G1.02 began |
|---|---|---:|---:|---:|---:|---|
| Hairspray, locked | $20 → $10 | 7908 | 7910 | 485 | 8394 | 6332 only, 2062 before T |
| Hairspray, fresh | $20 → $10 | 7743 | 7745 | 485 | 8229 | 8260, T+31 |
| Lighter, locked | $10 → $0 | 8443 | 8445 | 436 | 8880 | 6868 only, 2012 before T |
| Boombox, fresh | $50 → $40 | 7598 | 7600 | 485 | 8084 | 8115, T+31 |

Each case has a $40 → $50 pot at the wager, ORDERED before T, NO MONEY on T through T+179, BUY on T+180, no other transition through T+1200, zero plate disagreements, and no guard take. Both locked cases are inside 9000 ticks with no repeat begun or pending. Each fresh case has exactly one line raised by the queued refusal. The absolute numbers above document this play; the assertions use causal ticks so a different valid length of an earlier speech cannot silently weaken the first-gap or plate rules.
