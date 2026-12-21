# B16564 — native listener on a live zero-tick XR callback

One local observation, Dec 21 2026, 08:13:36–08:14:27 MST. The latest XR pose and native listener disagreed on frame 17. On the next callback, the same XR pose and listener agreed. No explicit stepping, forced hold, audio/context writes, clock overrides, interception, product changes, builds or reruns.

## Evidence

Read [raw.jsonl](raw.jsonl) lines 4, 7 and 8. Each row records a real emulator pump; a and b are CDP samples **after the final row of each group only**, separated by a wait without pumping. stable verifies the frame and tick after both. One game AudioContext, running at 48000 Hz. Yaw is in radians; forward X for this pure yaw is −sin(yaw).

| Sample | Frame | Tick | XR x / yaw | World x / yaw | Native x / forward X |
|---|---:|---:|---|---|---|
| live-control | 2 | 4 | +.045 / +.23 | +.045 / +.23 | +.045 / −.227978 |
| live-burst-2 last row | 17 | 31 | −.045 / −.23 | +.045 / +.23 | +.045 / −.227978 |
| live-control-after | 18 | 35 | −.045 / −.23 | −.045 / −.23 | −.045 / +.227978 |

Frame 16 already had tick 31 and the positive pose. Frame 17 reported presenting, seated and 154 draw calls. Its listener readings remained at the old pose over 2304 audio samples of clock advance with the emulator waiting. The interval is not a real-world latency measurement. No panner, source, PCM, perception, device, cadence or physical display claim.

At production 3b019415c5284aa799a15e670c8e1b92620ef874 see src/capture/headset.ts:339–372 (fresh pose each callback), src/capture/api.ts:683–714 (follow then draw), src/hands/system.ts:1567–1572 (simulation head), src/sound/player.ts:1332–1358,1521 (listener from world). The trace concerns presentation between simulation steps, not a request to advance simulation early.

## Receipt

Ran node tests/B16564/run.mjs once with a 360 s cap against the unchanged standalone dist from B16505. Localhost only, stock muted Chromium, shipped controller emulator, real Sit click. The 16-file out/work copy was selected by absolute VRPOKER_REFERENCE_COPY; manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15 hashes rechecked. First and last log records show site identity. Natural callback timing varies; if no live zero occurs, the driver's distinct forced diagnostic cannot support a live conclusion.

| File | SHA256 | Git blob |
|---|---|---|
| raw.jsonl | 6156c1b6dee75094091ab867d931d84291dab124d169fe128725774ad89fef17 | cf47ff91688a0831b0415e52ab9195cf3b499d5e |
| run.mjs | abff3a6ef55698df8b464b567990dc7dd6d8a1d84cbc57a53fa16afbcef88738 | 2d7bf7463b369ad2373dc5fa885f4e656c720c25 |
