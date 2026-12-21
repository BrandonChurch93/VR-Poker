# B16277 · Motor onset with a second pair

Candidate bb8d190d1fb9e75cdea02b4c8dfb7ad86001c1fd → test only be898dd2832b2f4a8374ab78dff3ee3d7210ec82 → one-line product change ac527159949e34df4896cfb6d2dbe9c1fe3a1803. The same tests/B16277/motor.test.ts ran both times (Git blob d892b3a75427b11af6193b382c039d152b2009c5, SHA-256 47f966b0bed1c806dba96c928e6bc724de14f6a72b82f221a4f145fdd9d7018f). Product src/shop/items.ts blob b29b6bd23e749727428fbbb1730ac84497324485.

Live night.later 1987, shipped timing, two shop.buy:clippers inputs at the player's ante. Two separate $30 in-game purchases. The engine served both pairs; the scripted hand took only bought.2. A trigger close starts the buzz at tick 1704 and the next close stops it at 1714. No edited positions, synthetic shop rows or hair contacts. The player used FakeAudio with buffer lengths from shipped Opus granules. The positions below are destination-connected HRTF commands, not a hardware, PCM, perceptual or physical reach check.

The motor started 0.960753 m from the held pair, at the idle spare. Using the switch helper for the motor's play hook alone brings the distance to zero. The world source remains "clippers". One keyed loop with one stop and its fade, both clicks and anonymous/scripted fallbacks are checked. This does not change movement, shared ownership handoff, cut or offline behavior by adding any tracking.

## Run log excerpts

Dec 21 2026, MST. All starts guarded by at least 5 GiB, 17 GiB shown each time including before typecheck. No reruns.

1. Setup 04:17:29–31 (60/120 s estimate/hard). Existing sparse checkout, unchanged installed dependencies, new branch, 15/15 verified in the reference copy for tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798.
2. Baseline 04:18:06–22 (90/180 s). node_modules/.bin/vitest run tests/B16277/motor.test.ts. Vitest 4.1.12, 12.20 s, exit 1. Only the final hook/row/pan comparison failed at line 136. Both non-hand controls passed.
3. Changed 04:18:53–04:19:30 (120/240 s total). Vitest exit 0 in 16.52 s, 4 files, 22 passed (all 3 motor, all 15 dual, 1 item, 3 loop), 31 unrelated filtered. At 04:19:12 npm run typecheck (tsc --noEmit) started; exit 0. The old B15874 click suite is not in this candidate.

Baseline stdout:

    {"start":1704,"side":"right","spare":[0.22,0.7565,0.16],"target":[0.3486984,0.1120885,0.8608688],"click":[0.3486984,0.1120885,0.8608688],"hook":"clippers","row":{"tick":1704,"action":"play","id":"clip.buzz","kind":"sound","at":[0.22,0.7565,0.16],"source":"clippers","gain":1,"take":0,"rate":1,"loop":true,"key":"clip.buzz","offsetTicks":0,"fadeTicks":0},"pan":[0.22,0.7565,0.16]}

Changed invocation and stdout:

    node_modules/.bin/vitest run --no-file-parallelism tests/B16277/motor.test.ts tests/clippers-dual/voices.test.ts tests/shop.items.test.ts tests/shop.loops.test.ts -t "starts the motor|non-hand motor|tracking loss on|other paid pair|leaving hair|switch from|fresh switch-on|both dropped|new night ends|still-held survivor|handles clippers|clip[.](buzz|cut)" --reporter=verbose
    {"start":1704,"side":"right","spare":[0.22,0.7565,0.16],"target":[0.3486984,0.1120885,0.8608688],"click":[0.3486984,0.1120885,0.8608688],"hook":"thing:bought.2","row":{"tick":1704,"action":"play","id":"clip.buzz","kind":"sound","at":[0.3486984,0.1120885,0.8608688],"source":"clippers","gain":1,"take":0,"rate":1,"loop":true,"key":"clip.buzz","offsetTicks":0,"fadeTicks":0},"pan":[0.3486984,0.1120885,0.8608688]}
    Test Files  4 passed (4)
    Tests  22 passed | 31 skipped (53)
    vitest=0
    > vr-poker@0.0.0 typecheck
    > tsc --noEmit
    typecheck=0
