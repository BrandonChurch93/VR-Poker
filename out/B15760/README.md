# B15760 final attempt | B15768 candidate

PASS. All 20 arms completed, no failed assertions. Command: `timeout -k 1 60 node tests/B15760/candidate.mjs /tmp/B15760-third.json` from clean 974d34e499dda7449f65966ee814c0bfd1796968. One worker, 8.227 s real, exit 0. Chromium 159.0.8154.6. Minimum per-arm free space 17,795,006,464 bytes. No further starts.

[Raw third receipt](third.json) SHA-256 9d58cf2da3bc7e322081a8091384025a06fbb2b5b4fedafc12006a828d54f139. The [candidate runner](../../tests/B15760/candidate.mjs) verifies the runtime-only commit c69f231d063abafb53430f3dfd9cfc36d78a1c8b, its tree and parent b35812455096452a26e38f4b16f55222e0c9b11b, the two runtime blobs, format, and original [protocol](../../tests/B15760/PROTOCOL.md), runner and sample code. The candidate's base includes the separate B15762 loose tap change; this was not a one-file comparison. All media and manifest hashes matched attempt 2. No changes to measurements or limits.

[Earlier BF receipts](https://github.com/BrandonChurch93/VR-Poker/blob/25d280a31158f34bb497f0c8fc90368afcaf5755/out/B15760/README.md): attempt 1 sparse dependency failure before rendering (0.903 s, exit 1); attempt 2 stale feed and stereo on both routes and timings (8.010 s, exit 1). Neither timed out.

## What changed in the samples

On the direct feed, the expired pair minus its matched Vince control was exactly zero from the first returned frame 76800 in all four cases. The six-tick delay targeted 100 ms and reached frame 81664, or 101.333 ms on the native quantum. Peaks below are maximum absolute stereo differences after subtracting matched history, in linear full-scale units. The limit is 0.00017783 (−75 dBFS).

| Route | Draw | Early L | Early R | Worst ear after 650 ms |
|---|---|---:|---:|---:|
| Opus | Immediate | 5.961e−7 | 5.153e−7 | 5.542e−7 |
| Opus | Delayed | 5.365e−7 | 5.086e−7 | 5.365e−7 |
| MP3 fallback | Immediate | 5.104e−7 | 4.843e−7 | 6.361e−7 |
| MP3 fallback | Delayed | 5.141e−7 | 5.160e−7 | 6.039e−7 |

The current cut retained the full 3200-frame fade, donor correlation above 0.9999999999998 and absolute gain error below 0.000002 dB. Current direct peaks remained 0.561469 Opus and 0.530471 MP3. Natural expiry, unrelated Vince, counts, siren, room continuity (zero drift), guard and route checks passed. Worst full-render true peak −1.29 dBTP.

## Interpretation

The production request API generated the measured unmarked stop, not an ordinary bet. A plausible separate in-game path is a due level-2 response during Sal's 2.28 s D1.r03 laugh in the level-3 D1.m04 exchange. See [trigger selection](../../src/talk/triggers.ts#L424), [interruption](../../src/talk/engine.ts#L1211), [instant wordless end](../../src/talk/captions.ts#L350), [spoken-only forwarding](../../src/talk/system.ts#L271) and [writer](../../src/sound/system.ts#L196). A cue can thus be unmarked at the sound layer although the engine marked the interruption. This path is static reasoning, not a witnessed hand. Normal spoken priority cuts are marked.

This is native offline PCM with injected permission failure, not live play, listening or headset evidence. No separate regression suite, held-word, same-key reuse, or live browser recovery test was run. B15750's still-current cut was reviewed statically. The runtime branch contains no evidence files.
