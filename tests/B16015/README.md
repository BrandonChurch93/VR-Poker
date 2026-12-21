# B16015 · M45 XR graphics hold, audio boundary

Start 2 GREEN: 7/7 passed on the identical [fixture](./xr-graphics-hold.test.ts), same command below. [Product 713a68cb02a61c1515f7625b2316bd2206760b00](https://github.com/BrandonChurch93/VR-Poker/commit/713a68cb02a61c1515f7625b2316bd2206760b00), tree ab07cb0d4a8997e6225ef245d52d430bbb279046, direct P child. Tested [f7ebcce5c7eba799db998a7c03537b377af3d365](https://github.com/BrandonChurch93/VR-Poker/commit/f7ebcce5c7eba799db998a7c03537b377af3d365), tree ecd962311b404db0fd97c5682ce025fe57bf27e6, differing from product only by the unchanged [RED evidence and fixture](https://github.com/BrandonChurch93/VR-Poker/commit/a939956115755ad3d84576df34d6669af717b985) under tests/B16015. Empty git status --porcelain before and after.

[Green console](./green.txt) with checkout root redacted. Dec 21 2026 MT 02:04:09.490989–02:04:14.827523, exit 0, 5.336 s, 15 s estimate, dedicated PGID 2737 verified, 30 s SIGKILL deadline, group gone normally. Free bytes 5,619,060,736 → 5,619,064,832; available memory 7,532,224,512. Same toolchain, environment and minimum disk as RED. SHA256:

    199a23b28845ba769c3f26b0ced3259417c31ecb48443d5463b396870763afb0  original external green log
    5fefc0fb148b7230a93a8d8a7c5a3d55adf526f5b6e99bb61877432bbcdccfdb  src/main.ts
    21984f80be01dad2c0f3ba0b364a1ad7efb37ef5a572c6e3a8dbdd4c28094d08  src/ui/page/seat-visibility.ts

The only change in main.ts is the predicate at line 543; line positions are preserved. The watcher samples XR seating on graphics loss, restoration and a preexisting hold. If active, only the stage's graphics hold drives the existing audio owner, which never wakes someone else's suspension. Document visibility and trusted pointer/key retries remain desktop-only. If the seat transitions to desktop before a graphics event, the existing desktop path checks both tab and graphics state; ordinary session end aborts the watcher and calls standUp. Unit evidence only: simulated events, no actual browser session, no hardware audio, no refusal-recovery claim, no host policy change.

## Baseline

Start 1 RED: 3 failed, 4 passed. Base [P b77881f3bf6f14286ebb38533b6c5f55719c441f](https://github.com/BrandonChurch93/VR-Poker/commit/b77881f3bf6f14286ebb38533b6c5f55719c441f), tree 32d0dbaed52761cbe55b52151a0fa79ae377cb89. Only the [fixture](./xr-graphics-hold.test.ts) was added before running; no tracked changes before or after. No product changes in this receipt.

    npm test -- tests/B16015/xr-graphics-hold.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose

[Console](./red.txt), checkout root redacted. Dec 21 2026 02:03:23.788090–02:03:29.032247 MT, exit 1, 5.244 s, 30 s estimate, 60 s group SIGKILL deadline. Verified dedicated PGID 1675, gone naturally. Disk 5,700,235,264 bytes free before and after (floor 5,368,709,120); available RAM 7,522,672,640. Node 20.20.2, npm 10.8.2, same locked dependencies and verified out/work/B16011 reference copy as [P shader preflight](https://github.com/BrandonChurch93/VR-Poker/blob/9ce9ce1fa9caeb2207bca9e042ff10fade8bc96f/tests/B16011/README.md), NO_COLOR=1, VRPOKER_AGENT=joined_shader_operator. No browser, rendering, deploy, or physical headset. SHA256:

    7afa71b569cf20e49374c412ec9d7107b8c082bd7deaf53ba71d565bfd75ed5b  xr-graphics-hold.test.ts
    f3895733a36ddaba7cf442b09bbe8179a7989e8b76c62ec155c1982545b86254  original external red log

## What failed

[M45](https://github.com/BrandonChurch93/VR-Poker/blob/b77881f3bf6f14286ebb38533b6c5f55719c441f/src/core/contexthold.ts#L1-L12) says the clock, talk and hands hold together during WebGL loss. The [stage](https://github.com/BrandonChurch93/VR-Poker/blob/b77881f3bf6f14286ebb38533b6c5f55719c441f/src/capture/api.ts#L819-L834) registers lose and restore listeners before [the seated watcher](https://github.com/BrandonChurch93/VR-Poker/blob/b77881f3bf6f14286ebb38533b6c5f55719c441f/src/main.ts#L537-L544). The [watcher](https://github.com/BrandonChurch93/VR-Poker/blob/b77881f3bf6f14286ebb38533b6c5f55719c441f/src/ui/page/seat-visibility.ts#L15-L24) returns before checking the hold if not desktop. Ordinary session end already aborts listeners then calls standUp.

Real createContextHold with manual timer, watchSeatVisibility, createSound, player and soundVisibility; simulated event targets, seat mode, FakeAudio and madeUpSite. Registered the hold first on both events. The extra xrSeated predicate on the context distinguishes active XR from lobby but P ignores it. Sal A1.01 at tick 55 is sounding at tick 60. Samples are [clock state, suspend calls, resume calls]; the initial Sit accounts for one resume. No time-sleep, subjective listening or forced fake-clock advance.

- XR loss and duplicate notifications: running/0/1 during and after rather than suspended/1/1 then running/1/2.
- XR loss already active at attachment: running/0/1 even through document hide; no owned pause to lift on restoration.
- XR loss through timer end and disposal: player stopped but clock running/0/1 after restore instead of suspended/1/1. This is failure to suspend, not evidence of a spurious late resume.
- Passed: XR document hiding alone, preexisting external suspension, desktop overlapping hidden and graphics hold, and unseated loss/restore.
