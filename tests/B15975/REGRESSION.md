# B15975 · Dry voice ownership at the highest sample

The [six-peak finding](PEAKS.md) exposed a diagnostic error: two expired files were still attributed to the highest sample. In the focused check below, the [correction](https://github.com/BrandonChurch93/VR-Poker/commit/1d8e2c889726695f42a71d37c3591251307f9002) removes those two names without changing audio. The original full visit and its receipt are preserved, not regenerated.

## Scope and proof

The [observer](owner.mjs) reads the [original B15970 observations](https://github.com/BrandonChurch93/VR-Poker/tree/1f82b0f427abf75f168b7fc15d08d1f79e472df1/tests/B15970/observed) from the local Git object database. It verifies the event and listener file hashes and the six unmodified shipped Opus files against [B15967](../B15967/receipt.json). It projects only the contiguous voice cohort E1.06–11 onto its original 0–30 s clock, keeping the next uses of all three keys and every input row unchanged. It calls renderMix directly with the game's room, levels, positions, offsets, rates and tick clock, not mixTake. No WAV is written. This is a diagnostic projection, not a second full visit.

The independent dry interval check uses exact decoded frame lengths and measured ticks for these unit-rate, nonlooping files with zero offset and no early stop. Each file ends before reuse of its key. E1.06 ends at exclusive frame 844320, E1.07 at 972640; E1.08 spans [982400,1099760). Only E1.08 covers the highest sample at 997199. Reverb is shared, not assigned to an individual voice.

Dec 21, 2026 MT. Same command in clean subject worktree, 15 s estimate per start, kill 30 s: `timeout --signal=KILL 30s node ../handpreview/tests/B15975/owner.mjs`. Frozen observer SHA-256 2919039347fede8293ae06b0b3f8e9caab91cfe86a1fb0413e8a0340464622bf; 1st start of B15975 was the separate WAV measurement. No stock suite or artificial tones. All three starts used, no new credits (25,407/25,000 historical).

| Start | Subject and stored output | Free disk B / RAM KiB | Wall s | Result |
|---|---|---:|---:|---|
| 2 · 01:39:35 | [J](0df5bb02224f0ceb82410a564d7eed6f2e5b9648.json) | 15,624,245,248 / 7,429,784 | 3.216 | Exit 1, final deep equality: E1.06, E1.07, E1.08 vs E1.08 |
| 3 · 01:39:54 | [Direct child](1d8e2c889726695f42a71d37c3591251307f9002.json) | 15,612,174,336 / 7,419,760 | 2.513 | Exit 0, E1.08 alone |

The equality comparison checked the observer, all spans, complete played arrays and each digest below. Only the highest.voices list changed among the stats. No changes to the reported played.seconds values, deadlines, output, gain, room or nonvoice predicates.

| Byte sequence | SHA-256 on both |
|---|---|
| Float32 left | 830fc26e157b0e3e3538d8362c0fe87938adc0e009e01843d8c9a609155e512f |
| Float32 right | 3a02388e9a4ac8a5834490187b82367083d6425596fdef398513d4e4487275c2 |
| JSON played | 482e44ef82ddd4adb1680e4f2a2862acd915bf9a491f8ef38af7d1b20f5b76c7 |
| JSON stats except highest | 6a08c3df001c51e6bfbef6685a632909f1384ac23a75c144e2137262a21fd9b2 |
| JSON highest except voices | 22a407c58005b49b0a8935de05bdac040f9fba9b1629af155ef0d690cb8ecd47 |
