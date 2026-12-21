# B16063 · The guest's paid stacks

In a live-mode, non-rendering simulation, the guest paid one ante, called twice and raised four tens. On [V](https://github.com/BrandonChurch93/VR-Poker/commit/619f39edf7fe4176b8e9b39d88a35fed4cba5e40) all four money.push rows used the fixed seat at [0, 0.74, 0.40] m. On the [direct sound-only child](https://github.com/BrandonChurch93/VR-Poker/commit/5ca14a9a225317f5ee9ebfea832f401e537fb703) all four coordinates equal the respective centers exactly. This measures the event log, not loudspeakers, headset playback or perception.

| Raw tick | Accepted cash | Paid stack IDs (stack.You.) | V error, mm | Child error, mm |
|---:|---|---|---:|---:|
| 4614 | $10 ante | 14 | 341.553 | 0 |
| 6445 | $10 call | 12 | 340.730 | 0 |
| 8160 | $10 call | 13 | 341.107 | 0 |
| 12120 | $40 raise | 8, 9, 10, 11 | 345.037 | 0 |

The [isolated test](paid-place.test.ts) runs startNight with seed 5 and only the existing [1024 × 576 guest samples](https://github.com/BrandonChurch93/VR-Poker/blob/619f39edf7fe4176b8e9b39d88a35fed4cba5e40/tests/fixtures/gather-mouse.json), blob 62c81edd63da6b53317247b57dcba0fca72b390e. It reads the list, delivers mouse and key samples through the raise and never writes a pose or game decision. Each time the reader is due, it saves the actual stacks lying across the line before commitment. Of those, only stacks that changed from You to the pot count. The raise center was [-0.003828775, 0.776, 0.0568676] m. The test requires one player push on each paid tick, each axis within Vitest's 10-decimal tolerance, a singleton and the four-stack raise.

After both runs I compared the four JSON observations in the logs in tick order: identical after omitting only rows[0].at, including the game events, amounts, positions, source, gain, take, ticks, shown prefix, batch, moves and reader IDs/counts. No claim about unrecorded rows. The child changes serialized coordinates by design. It reads but never rearranges the world list. No tests of NPC, keyboard payments, surplus, roll or mixed batches were run here: those and missing receipts keep the prior fallback by inspection. Static review: existing modified lines 28, 497, 518 and 879 are not referenced in either PLAYED file, and the helper follows the prior end of file. No inventory, typecheck, determinism or full-suite command was run.

## Supervision and provenance

Dec 21, 2026, UTC. Same [test commit](https://github.com/BrandonChurch93/VR-Poker/commit/c5254866be9d97f522d8cfb095ed0e5f8b35fa07) file blob a9a908e03c330da10ae70a3422e2598dc4b1d17e both times. One worker, no retries, cache disabled, group SIGKILL deadline 180 s on a 90 s estimate each. External reference copy 15/15 verified before each. Neither process group remained after completion.

- [First run](red.log), 09:29:50, 16,491,474,944 bytes free, clean V plus only the committed proof. 33.960 s, exit 1, failed solely the 12 coordinates. The log label PGID=30142 is the child shell PID; actual timeout process group was 30141.
- [Second run](green.log), 09:31:05, 16,413,192,192 bytes free. Clean product before restoring the identical proof as the only untracked file. 33.008 s, exit 0, one test passed. Timeout process group 31407.

Prep 1 (90/180 s, 17,247,711,232 bytes free) acquired V tree 0db1e33e0db48615703f0c63b5b766670559820d but an explicit object batch included three files outside the sparse scope. Exit 1 after 1.604 s: bad revision ba0cc02ea28c030ca4ed485d7e759c6472dcd52d. No repeat request. Prep 2 local only (30/60 s, 17,247,678,464 bytes) 1.208 s exit 0, pinned package and lock byte-identical to retained install; the evidence workspace had an untracked dependency link. Prep 3 local only (30/60 s, 17,013,661,696 bytes) 5.464 s exit 0 created a separate clean working tree and real directory copy of retained dependencies, verified by recursive comparison. Both invocations ran there, not through the link. No install. Static import review found the apparent missing relative import only in a comment in listread.ts; manifest and fixture on disk.

SHA-256:

    6b419dcda13ff7cdef7e64a999b6fff9d5996b8f82855d9a5c0cc6fa76179bb2  red.log
    e188b657e14ac165ffd86ddf245f6f863699bcfcd63bdcf38ddd99d69a5453c4  green.log
