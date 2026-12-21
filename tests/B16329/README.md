# B16329 — Sal's draw follows the ember

Base lead/join-b16325 at 0cec9b999f0f0692eb5121ed3f165f98d9c6786a (tree 14739680f99715ab2bf9042df8fdcc2ef16fee39). The list in sound/sounds.json names “the tip of Sal's cigar.” B8433 owns which draws happen, B8468 rules out a false ash tap, and B3208's headDrawn.cigar.p is the **near** end. No change to those rules, marks, random streams, event log, ash, player cigar, speech, levels, simulation, visuals, take format or stock tests.

## Measurement

List-read night.first, seed 2, autoplay. The tell started at 10496; the first two plays were 10505 and 10528. Isolated the latter with its actual ensuing slices for 54 ticks, without inventing an action. The log still says seat:Sal, at [0, 0.74, −0.40], gain 0.418856, piece index 2, rate 1. The post-step film pose at 10529 put the root at [0.015139, 1.135139, −0.552136] m and tip at [0.152739, 1.167972, −0.548672] m.

| Check | Observed |
|---|---|
| Original player and mixer, exact base files, separate player instance | Panner 478.114 mm from the tip at start; no source track. |
| Live player with connected fake Web Audio graph and real built drawer | Both rough and film: one start, zero error against smoke's tip before start and through 54 ticks. Motion 13.612 mm; maximum difference from independent film pose 2.55e−16 m or less. |
| Mixer source track | Nine forward/reverse reads, zero error against independent film geometry. Incomplete and nonmatching cases fall back. |
| Shipped dry stereo | 42,386 samples above threshold, maximum normalized stereo direction error 9.464e−8. Same played row and file as fallback. |
| Right-hand control | Separate pose-only sip step 24 with five ticks of pre-roll, not evidence of a draw emitted during a sip. Both paths within 3e−16 m of hand-held tip. |

The take's JSON SHA-256 before and after was b4e45339f3bb4aa877ab74410d6bc669732afe6c116ba197a64123fb9273d867. Stereo Float32 left then right: stock and missing-pose fallback 0185a506c2cc7eadd98ed4d9d9b273d199845642eadc86882a9bcbcdc90da342; moving 1830188fe56b92ff6193d3fe473d5a615d0dc7f7158f1d61e3f2b0d072aa456e. Shipped Opus cigar.draw.3.ogg SHA-256 e7717adf3ed76931465a3a60efca031997a8bcb60b63b5ab65be53db5e08f57a. Listening and real hardware unknown.

## Scope and limits

Only an audible, placed, unkeyed non-loop sound play of cigar.draw from seat:Sal qualifies. Live sound reads the tip from the same world and tick just drawn, never in a step. The mixer verifies the original log increment and reconstructs the state after each tick. No position track is written to the take. A tierless take uses the preview/film GLBs; rough agreement is measured for this window, not asserted globally.

The synchronous mix launches at most one non-shell Node child per sourceTrackOf instance, lazily when a matched voice needs placement. It poses only the union of the listed piece spans plus interpolation endpoints, using the shipped head, body, face index and the same far-end measure. No GPU, arbitrary input paths or per-sample RPC. Missing/malformed history or pose, absent assets, child failure, timeout (60 s), or size limits (10,000 states, 256 MiB serialized input, 2 MiB output) retain the logged seat. Cost and exact agreement outside these windows, including cut glides and long takes, not measured.

## Execution

All 15 designated copies verified against manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 before work. Three starts on Dec 21 UTC, estimates/hard stops include 3 s kill grace. Free bytes in logs.

1. 11:57:05.634–11:57:06.547, 60/120 s, exit 0. Fetch depth 2 with blob filtering, switch to agent/b16329-ember, confirm pin and GLB/source hashes.
2. 11:57:42.801–11:57:56.313, 120/240 s, exit 1. Initial 6000-tick window had no draw, four skipped tests. This is a fixture failure, **not** the stock gap. Retained in 16329-red.log.
3. 12:00:06.404–12:02:12.668, 180/360 s, 126.265 s elapsed. Single differential, exact baseline first, same deterministic excerpt for candidate. Preparing two stock files with git archive caused a partial-clone object fetch (~91.5 s). npm run typecheck exit 0; B16329_COMPARE=1 npm test -- tests/B16329/ember.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose exit 0, 6/6 in 22.74 s. The stock test positively asserts the fault; five candidate tests run without the optional control as well.

For the optional comparison, materialize base src/sound/player.ts and tools/mix.mjs under ignored out/work/B16329-stock at those relative paths. Link unchanged sibling sound modules, src/core, src/talk, other source dependencies and tools/lib to the checkout. The test verifies both original file hashes before dynamic import. No generated assets or private controls committed.

Raw SHA-256 before ANSI removal and checkout path replacement:

~~~text
7e23d3d03e3881019615197d39dce5bd189c51d76d2b53e1c8eda83b11ee00d6  16329-prep.log
08b25c9e4e57f983de85f3c2344ad79b4d706462e134e6d63a06f83126a113de  16329-red.log
95e49bf09d31422a0c13de973f484152e7594d80f194e0f64fa44d119e29eea4  16329-differential.log
~~~
