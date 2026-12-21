# B16015 · M45 XR graphics hold, audio boundary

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
