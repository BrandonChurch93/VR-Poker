# B16422 · One visible desktop cash gift and one positioned native start

MEASURED: 12/12 recorded checks passed in a single fresh desktop visit. One trusted Shift+T while holding stack.You.14 gave Sal $10. The stack remained visible in front of his tie in the catch frame, under his fingers in the later palm frame, then in flight to his pile. The initial screenshot shows an important limitation: the stack appears suspended before the fingers arrive. This does not establish finger contact at the instant of the catch.

## Player-eye evidence

These are full 1280×720 seat frames without a camera change. The [trace](gift.json) records SHA-256, start and end tick for each PNG. Snapshots are worlds following the named simulation step, so catch step 647 appears in world 648.

| Frame | World | Observation |
| --- | ---: | --- |
| [Catch](01-catch.png) | 648 | One thin banded stack at approximately (640,364) in front of Sal’s tie, visible gap to fingers. |
| [Palm](02-palm.png) | 691 | Fingers now overlap the same stack, still at (0,0.94,−0.499) m. |
| [Flight](03-flight.png) | 743 | Stack moving left of the hand, after the final held world 736. |
| [Rest](04-rest.png) | 766 | Stack now part of Sal’s pile near (516,437); ID and sleep established by state, not distinguishable by pixels alone. |
| [Continued play](turn.png) | 2112 | Five cards and a live before-draw turn after a separate physical ante. |

The gift hit Sal at 645. One money_spent at 646 took the player from $200 to $190 and Sal from $190 to $200. The pot stayed $30 and the player’s ante remained pending. At rest the physical piles matched both balances. Sal’s C10.01 line started in the world at 791, with its own native source at world 802. A separate stack.You.12 paid the ante at 1218. Deal completed at 1519. By world 2112 the player had $180, pot $50 and $10 to call; the original gift was still in Sal’s pile.

## Audio and timing

One catch.palm play at 647 and one successful native AudioBufferSourceNode.start at world 648. The 4,169-byte packed Opus member audio/opus/sfx/catch.palm.1.ogg matched the decoded buffer by SHA-256 d5ea10adfa6a3ccb5133c33d6d08d5a19491841481f16d024bbea91affd7f158. Duration 0.18 s, offset zero, not looping, context running. The source’s gain connected to a native HRTF panner whose scheduled X/Y/Z values were (0,0.94,−0.499), matching the recorded hold and event.

The unchanged destination connection had a parallel passive analyser after the WaveShaperNode. All 181 sampled 8,192-value windows at 48 kHz had positive RMS. At world 648 mix RMS was 0.0097943. This is mixed signal, not isolated proof of the cue reaching ears. Browser muted; no listening, headset, real-time or continuous coverage claim. The 18 recorded input events were trusted. The stock step interface advanced individual ticks in groups of at most 12 between observed GL submissions from world 4 through 2112. The 711.76-second command was not natural playback speed.

## Provenance and attempts · 21 Dec 2026, America/Boise

[Driver](gift.mjs) on clean [cece056a0cf90915b5db718778a6035ee3182cf6](https://github.com/BrandonChurch93/VR-Poker/commit/cece056a0cf90915b5db718778a6035ee3182cf6), tree 7ae22a67a48c0a6f40cfacb523113a6811a54023, night.later seed 16422, live, autoplay off. No forced purchases, code changes, state injection or reruns. External packed site before/after seal 308cca7a6d58e9f077263058bd23508a8226df8c7fa1954230957d391a02bec0, 3,915 files, 283,963,959 bytes. No page errors. Missing /lobby-still.json and /lobby-still.png. Build warning: “inlineDynamicImports option is deprecated, please use codeSplitting: false instead.”

1. [Setup](setup.log) 06:26:16–18, estimate 3 min, cap 6. Exit 0.
2. [Preflight](preflight.log) 06:26:52–53, estimate 4 min, cap 8. Exit 0.
3. [Browser](browser.log) 06:26:56.286–06:38:48.045, estimate 11 min, cap 22. Exit 0. Every free-space gate exceeded 6 GiB. First four full frames preserved in a separate receipt tree at dac33f2f8cf3e18e4908b6cb68c7862002cfd121, stock commit 06:31:58–59, 15,962,808,320 free bytes, exit 0.
