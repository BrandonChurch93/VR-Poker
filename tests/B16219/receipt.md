# B16219 — empty palm during XR visibility inhibition

Red diagnostic, not a passing test. The [combined parent](https://github.com/BrandonChurch93/VR-Poker/commit/e2d883495c900965f25faa0f6b50a43aad9b485e) accepted a $10 bet from motion made entirely during visible-blurred, in both left-hand modalities. Seed 2, night.first live, sound list read. Mock device, production session callbacks and tick reader; no hardware or audible playback claim. No product or existing test changes.

## Recorded outcomes

| Left hand | Blur starts | Forward sweep | Cross | Last busy | First sleep, settled and reading | Accepted |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Controller | 5342 | 5344–5357 | 5356 | 5364 | 5365 | 5437 |
| Tracked | 5341 | 5343–5356 | 5355 | 5363 | 5364 | 5436 |

The visible low controls gave the same motion, ticks and bet as their blurred counterparts. Both elevated blurred controls (+150 mm) kept the same prompt, stack and accounts with no reading or bet. The blurred runs stayed inhibited through the end; there was no return transition or change of source.

The physical ante was stack.You.14. The next stack, stack.You.12, was visibly held near (-.010, .749, .225); the actual table solver placed it at (-.1469038893, .743, .1682926937), not the requested point. It was the player's free sleeping pile money, not an in-flight stake. The same prompt, no readings and no stack motion persisted through the approach and 80 still ticks. Stationary proximity **predated** blur: 70 mm horizontal, inside the 76.5 mm flat-stack reach; vertical separation 27.221 mm controller or 24 mm tracked, inside the 28 mm bound. This is not a test of first proximity after interruption. The first push did not predate blur.

After two still inhibited ticks the empty left palm advanced 14 × 10 mm along −z at fixed x. The solved grip z moved from .2382927 to .0982927 m; y was .7702209 controller or .767 tracked. The first displacement coincided with the solver's byX/byZ matching that empty grip. Stack z decreased by 8.160625 mm per advancing tick, then coasted to .0442770687. At 60 Hz the hand speed was .6 m/s. These are positions and inferred speed, not sampled force or internal impulse values.

Each low trace records only push_stacks(1), then a before_draw bet for You, $190 → $180, pot $40 → $50, physical stack equivalents 19/4 → 18/5, stack spot pot, total $800 and next turn Vince. The game scheduled money.push on the acceptance tick, gain .152591, and controller only felt.brush at 5349. No mock actuator calls. The elevated cases scheduled neither cue.

## Reading the red log

The [original output](diagnostic.log) contains six TRACE rows. Motion columns: tick, device grip or wrist joint position, raw wrist-derived grip point, solved handWas point, stack center, asleep, blocked, pinch, squeeze. Events include the ledger after the tick (its t is the next tick). SHA-256 3cf2c5c651c5d2626d3a48d92a893af9810bedeb944da044ecfb9c4859f7a261.

Four lows failed the diagnostic's line 134; two highs passed. The assertion used the **last busy** tick instead of the **first settled** tick. The [move reader](https://github.com/BrandonChurch93/VR-Poker/blob/e2d883495c900965f25faa0f6b50a43aad9b485e/src/hands/moves.ts#L128-L157) counts a stable, settled money set. Both pairs recorded 73 ticks after last busy and exactly 72 after first settled/first reading (1.2 s × 60 Hz). Assertions after line 134 were not reached on the low routes. The events and ledger above are direct observations from the logged rows. The [probe](b16219.test.ts.txt) and [isolated config](probe.config.ts.txt) are unchanged, archived as text outside test discovery; both ran from out/.

Preparation: 10.051 s, exit 0 (180/360 s), 11,723,669,504 bytes free before fetch, 11,233,083,392 before npm ci --ignore-scripts --no-audit --no-fund, 15 external copy hashes verified. Single serial Vitest invocation: 40.875 s wall, exit 1 (240/480 s), 10,866,638,848 bytes free. No retry.
