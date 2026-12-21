# B16028 · Refused XR graphics recovery

RED, start 1 on [R 3aac0ae8f17139aab6d6deba5c8840052cbc8451](https://github.com/BrandonChurch93/VR-Poker/commit/3aac0ae8f17139aab6d6deba5c8840052cbc8451), tree d3a34ff4f60c0de48e1e2493ddf4e00e2af204e2, lead/join-b16021. Exactly the untracked [unit fixture](./xr-refused-wake.test.ts) on clean detached R; no tracked diff before or after. Exit 1: 3 failed, 7 passed.

    npm test -- tests/B16028/xr-refused-wake.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose

[Red console](./red.txt), root redacted. Dec 21 2026 MT 02:07:14.408826–02:07:17.838399, 3.429 s elapsed, estimate 15 s, hard group SIGKILL deadline 30 s, verified PGID 4315 gone naturally. Disk free 5,618,606,080 → 5,618,610,176 bytes, floor 5,368,709,120; available memory 7,527,321,600. Same Node 20.20.2, npm 10.8.2, lock and existing dependencies as [L shader checkout](https://github.com/BrandonChurch93/VR-Poker/blob/da97d4f0fb9992d0fbab0d85ac03a78ddaaea480/tests/B15998/README.md) switched cleanly to R. Checked all materialized tracked objects, unchanged Git reference tree, originals absent, 15 manifest SHA256 matches for the existing VRPOKER_REFERENCE_COPY under out/work/B15998. NO_COLOR=1, VRPOKER_AGENT=joined_shader_operator.

## Failure and limits

Real startHeadsetSession, createContextHold, watchSeatVisibility and soundVisibility; structural fake WebXR session, renderer, input, tab events and audio clock. The fixture supplies the optional action boundary that R ignores. It does not supply a listener for the missing behavior. A controlled trusted flag is not browser activation. Neither main.ts nor the live renderer is booted in this unit test.

The first resume is Sit, then graphics loss owns a successful pause, then automatic restore is refused. With a visible immersive session and hidden flat tab, select and squeeze each leave calls at 2 instead of 3; the clock stays suspended and the pause owned. For a pending gesture followed by a rejection and later deliberate retry, counts remained 2/2/2 rather than 3/3/4. Seven controls pass: unresolved automatic wake; denied and pending first Sit; external suspension; invalid, nonvisible, stale, off-seat, nonlive, held and desktop actions; closing/native end; disposed owner. The negative cases alone do not establish filtering on R, where no retry listener exists.

No browser, headset, audio output, deployment, network policy or user-activation claim. Intent is limited to a rejected owned wake, not pending attempts or a denied seat start. SHA256:

    7888d21846c68865b2fad0562376608801a45fc0214f2d3c52f12597a3b616cf  xr-refused-wake.test.ts
    0d5f63d9587563aa8d3aeeb5e6b76562d5436c71e13dc1432854836cc7914024  original red log
