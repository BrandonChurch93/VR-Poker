# B16788 · Fixed answers in a separate moment

Base f858c0f90e9729ef947e154260d57f461a612acc. The talk planner appends reply_to moments to the same play (src/talk/engine.ts, raise). Its linesSetOff reader covers the first entry of unstarted plays. pageWants also asks for fetched coming lines, and the player asks for later entries within a speaking moment. None names a separate reply moment in the interval after the opener starts but before the answer is emitted.

The live page now offers the current speaking slice to the existing post-sync idle check. Only a fixed, checked singleton answer whose bytes are already fetched can borrow unused decoded space. Existing gesture admission comes first. No transfer, ordinary want, hold, widened cap, game wait or simulation write. At most one attempt per answer per loader. If an answer is skipped or the play is stopped later, the borrowed file remains disposable. A full cache, busy loader or unavailable bytes can still mean a late start. Waiting bytes are deliberately untouched: completing their fetch can change lineReady and thus the talk's choices.

| Script opener → answer | Lead available | Before at due tick | After at due tick |
| --- | ---: | --- | --- |
| A4.07 → A4.09 | 124 ticks | one waiting, not started | tick 224, offset 0 |
| A10.22 → A10.22a | 195 ticks | one waiting, not started | tick 295, offset 0 |

The witness uses real shipped Opus bytes, a subset of the shipped manifest, real page draw, loader and player, and scripted speech rows. The decoder matches bytes and returns buffers of measured length; the clock and output are fake. A small test pool (5.9 seconds of mono at 48 kHz) reproduces eviction and idle space. These are scheduling results, not browser latency, observed frequency or a rendered mouth-sync measurement. A12's chance and A13's multiple answers remain outside the policy.

## Chronology · Dec 21, 2026 MT

- Setup at 10:17: 60 s estimate, 120 s cutoff. Detached approved tree, 14 configured names and 15 hashes checked.
- 10:18:50–56 at 6272d08909d27bfe529adcaa5d2b95491c4e6927: 60/120 s. Six red, nine controls passed. Two cold starts plus four missing early-decode behaviors.
- 10:19:13–28 at b7290f4be6e3244a24db5be82718f64d092e8052: 90/180 s. Same 15 tests passed; full TypeScript exit 0. More than 15 GiB free before each start; projected growth below 1 GiB per start. No fourth start.

Both runs: node_modules/.bin/vitest run tests/B16788/lead.test.ts --reporter=verbose --no-color. Final run also: node --max-old-space-size=4096 node_modules/typescript/bin/tsc --noEmit.

Raw output including terminal controls and trailing blank lines, SHA-256:

- red.log: 4492a26240b6c084bc2f074b55abd3feda7e6bd181b0d15f71aa9e9343acd0db
- green.log: a75bc6c62ada77db7cabaf2ae2a152ca593b1edffa86fc94e9b8cecd4ea48feb
