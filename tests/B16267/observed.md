# B16267 — physical five-card fold and camera

Exact base bb8d190d1fb9e75cdea02b4c8dfb7ad86001c1fd, tree 1904ed23c3fde09c46b6f860d1833220b23519f3, parent d74a3f10bc02ed780de90fa1eb8cd9e8fa3f7580. Test-only ac17b50cb6105df207262ee20b676712f22e5566. Live night.later, seed 1987, 9,285 tracked frames from two emulated Touch-style controllers, not hardware. Only head pose, controller grips, triggers and squeezes. No X, named commands, injected targets or skipped clock.

Three distinct boombox receipts left four tens after the ante. The camera detail was selected but no camera was ordered before the fold. Input ticks below are one less than post-step counts.

| Tick | Observation |
|---|---|
| 5814 → 5886 | stack.You.18 stable for 72 ticks; one too_few, $20 call pending |
| 6001 → 6007 → 6079 | Right hand released; five face-down cards settled, then committed after 72 ticks. Slots 0–4: card.22, card.10, card.3, card.6, card.14 |
| 6079 | Accepted fold, no shortcut, zero staked, $60 pot, Vince next. The game dropped the credit but the ten stayed across |
| 6132 → 6157 | Buy contact, order_4 / bought.4, one $40 debit; same UID in held and priceDue |
| 6280 | Sal collected .17, .16 and .15; still one owed |
| 7664 | Next hand's keys prompt appeared; dealer not busy, price still owed, .18 asleep and unheld beyond the line |
| 8865 → 9104 | One $40 refund for bought.4, night ended with $40 and the four physical tens, no camera or receipt |

No player input to rescue the price. No claim of poker lockout or permanent cash loss. No referee problems. The final held field in the outcome log is the current empty list; the debit and next snapshots show the held UID, and the prior-held assertion passed.

1. Setup 60 s estimate / 120 s hard limit, 8.872 s elapsed. Pinned sparse worktree, 15 external archived hashes, npm ci --ignore-scripts --no-audit --no-fund, lock unchanged. Free bytes 8215740416 / 8215388160 / 7724929024 before fetch, worktree and install.
2. Reproduction 150 s estimate / 300 s hard limit, 34.281 s elapsed. Vitest run tests/B16267 --no-file-parallelism --maxWorkers=1 --reporter=verbose. Exit 1, line 259 missing stack.You.18. See repro.log (working path replaced and trailing whitespace removed).
