# B16531 — lamp.chain only

Base `34a19feea38c2bc63abf79c4d2563dff8c438bf4`; tested code and test committed as `5ee67814abc7d0c22d1c1aba1b90e88d131218a7`. The accepted pull at room.ts:305 still draws once from room.lamp. Only a collision with the most recent lamp.chain sound play rotates to the next piece. No new state, player remap, or change to existing log entries.

Seed 1987 begins with raw draws 1,1,0,0 and now emits 1,2,0,1 (zero-based indices; shipped filenames end in 1–3). The test compares 24 scripted pulls in live and capture, rejected cooldown attempts, and the full resulting sound logs and rooms. Across seeds 1–96, a right-hand pull after a scripted pull and JSON round trip of the sound events exercises collisions at 0, 1 and 2, unrelated events, non-play rows and the next release draw. The raw stream is an independent comparator, not a second run of the base.

## Three starts, 2026-12-21 UTC

Each estimate was 120 s with a 240 s hard limit. Reserve 5 GiB plus projected growth. Copied reference manifest: 15/15. No retries.

| Start | Time | Projected growth | Free bytes before → after | Outcome |
| --- | --- | --- | --- | --- |
| Setup | 15:03:55–15:04:13 | 2 GiB | 15864680448 → 15077888000 | Independent checkout and dependencies |
| Vitest | 15:04:42–15:04:54 | 1 GiB | 15077879808 → 15077847040 | 41 passed, 1 failed |
| tsc --noEmit | 15:05:02–15:05:13 | 1 GiB | 15077847040 → 15077847040 | Wrapper exit 1, empty diagnostic log; typecheck not certified |

`vitest run --project unit --maxWorkers=1 tests/B16531/lamp.test.ts tests/room.test.ts tests/livesound.played.test.ts --reporter verbose` — see [raw output](lamp.log). All lamp and room tests passed. B206 report equality failed only for stale citations already on the base: src/sound/PLAYED.md:38 player.ts:1615→1636, :46 index.ts:302→304, :101 player.ts:1609→1630. Static comparison to `99852cea494cc8643517859340c9c6b13539765f` shows exactly those three report lines corrected there. Line 92 still cites room.ts:305 on both commits and remains accurate with this patch. No report, pin or stock test changes.
