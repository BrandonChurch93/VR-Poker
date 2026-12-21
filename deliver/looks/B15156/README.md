# B15156 · Purchase and camera stock checks on L

77744960e84f712b58a7f8d3af8bb9789b1d02b8, tree f68a03791206c5a835b3e041dae07288944e29f9. Clean before and after. No test, code, clock or threshold changes. Both processes ran with one worker and nice 19 during a separate K capture; no shared build. The logs contain the command, UTC start, free bytes, revisions and timings; working directory shortened to a dot.

- 38229, a.log, 130 s estimate, timeout 260 s, exit 0 after 152.427 s. 32/32 across six files, including release/loss/return and trigger edges of camera handover, purchase return speech, tracking return, Sal's lift and both pot tiers.
- 35969, b.log, 150 s estimate, timeout 300 s, exit 124 after 300.254 s. **Incomplete and red.** 14 passes: all eight lens cases plus lean right re-aim, left still, left re-aim, no lean, moved back and lost pointer. The right still lean case exceeded the stock 30000 ms test timeout at 32256 ms. Released E and switched back have no outcome; do not infer whether they started. No final Vitest summary, no retry.

Totals recorded: 46 passes, one per-test timeout, two without results out of 49 selected. Command B used 72.621 user seconds over 300.254 wall seconds. A time limit is not evidence of a failed grip or shutter assertion and is not a passing result either. No product inference, no change to the gate.
