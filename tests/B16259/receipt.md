# B16259 · A portrait before calling Donnie

One pass, 21 Dec 2026 MT. A single paid camera shot left the player's $20 decision intact. Donnie answered with his free right hand and kept his cards in the left. This is an occupied-hand response, not a two-hand peak, a lost turn or evidence of a gameplay defect.

## What ran

- Product base [joined B16248](https://github.com/BrandonChurch93/VR-Poker/commit/d74a3f10bc02ed780de90fa1eb8cd9e8fa3f7580). Clean [test commit](https://github.com/BrandonChurch93/VR-Poker/commit/061c576f47bcb7a974749f54ef8c1d917062a630), tree 01ba91626563066b0adf2fdce4f482e06513c083, adds only [portrait.test.ts](portrait.test.ts). Not a release proof or Phase 6 gate.
- [Setup #1](setup.log), 90/180 s estimate/limit, 11:06:35–42 UTC, successful. Sparse no-checkout worktree, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 via Git blob API; pre-existing external copies checked against all 16 tree blob IDs and all 15 SHA-256 rows. Matched package and lock before reusing locked dependencies. Free bytes before reuse: 8,842,686,464.
- [Test #2](check.log), 40/80 s estimate/limit, Vitest 4.1.12, 1/1, exit 0 in 31.565 s wall. Absolute external VRPOKER_REFERENCE_COPY, GIT_NO_LAZY_FETCH=1, NO_COLOR=1, manifest and 15 checks repeated; 8,760,352,768 bytes free. No third start. Command: `timeout -k 1s 80s node_modules/.bin/vitest run tests/B16259/portrait.test.ts --maxWorkers=1 --no-file-parallelism --retry=0 --reporter=verbose`.

## One decision, one shutter

Live night.later 1060, autoplay off. Simulated two-controller input uses the [B15245](https://github.com/BrandonChurch93/VR-Poker/blob/ffe3e1a6275025d5134a92e3728acaed09fc867d/tests/B15245/payout.test.ts) physical menu and poker path approach. No input presses, named holds, supplied destination or subject. Unlike that payout case this shot was during the player's after_draw betting turn. Wrist positions are rough rig world-space bones in millimetres, not pixels or target positions. Observations cover 2,904 consecutive ticks from 3734 through 6637; occupancy and wrists log changes only.

1. House charged $40 once at 421. Donnie bet $20 at 3732. The player's pending turn at 3733 was hand 1 step 21, pot $100, player $140. At 3950 player left held bought.1, right fan.You. One trigger, one flash, two lens readings both Donnie; made.1 ejected over 45 ticks, fully developed at 4190.
2. Shot dispatched 3950, given 3951. G3.16 began at 3952; Donnie's line started 3978 tied to 3950. The right wrist went from [596,808,-149] at 3952 to [661,1064,-259] at full share 3996, then [585,817,-128] at 4088 as the gesture cleared. Left was [556,831,193], [559,836,216], [573,840,217] respectively. Zero paired-target ticks, as [lineplay.ts:149](../../src/scenes/men/lineplay.ts#L149) excludes the occupied left via [gesture.ts:48–49](../../src/scenes/men/gesture.ts#L48-L49). Full share is the motion weight, not proof of exact target contact.
3. The decision remained You/turn on the same step each tick through 4378; balances and pot matched before and after. Player called $20 at 4679. Showdown awarded the player $160, pushed at 6499; hand ended at 6636 with $280 and $160 for each opponent, physical piles consistent. No second hand, headset, playback, frame judgment or inference about other items.
