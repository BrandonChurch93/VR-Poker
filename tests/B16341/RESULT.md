# One watch press through an external audio pause

The original player replayed the same watch.button row on returning to an unfinished night if the external audio clock advanced between scheduling and exit. For a still-frozen source the original graph remained connected until a stop 50 ms into the returning clock. This is scheduling evidence from the production watch emitter, loader, seat and player with the repository’s modeled site and audio context, not a measurement of headset output.

Base 1330216283c50b7c6efd57b80ef3bdbb9f83e79b (tree 640e13cbab3838948b95487c05840b09d01fc572). Red eb1f4ef727a7c45d02f33176c975c12c89e2755e. Fix 1d5fb6339a514ff57714956a6bb770fa41800f3b (tree bb92f3777c13b6bf0541cb0ca078625d37e13d57). The same test blob 1bc6a7ebda2ceefac40ae3bb08f4304ca7de24dd ran before and after. Only src/sound/player.ts changed in the product (87,850 bytes, Git blob 4fc4778574a8cc307ebfc6a481a555a0ca4cf830).

## What changed

An unkeyed, non-looping sound retains its original object identity in the existing weak set when the clock has advanced strictly past its scheduled start, checked at drop and before clearing. Running-at-schedule behavior is unchanged. An unstarted loose sound instead stops and disconnects immediately, leaving the original row eligible for one return. No deduplication by time, ID or buffer.

Case | Before | After
---|---|---
60 ms thaw, no intervening draw | starts at 1.00 and 1.06 s | only 1.00 s
Delayed decode during suspension | two starts | one
Suspended again after thaw | two starts | one
30 ms clip dropped before exit | two starts | one
Still frozen at exit | old source connected, stop at 1.05 s | disconnected, stop at 1.00 s; replacement starts once
Distinct second watch row | three starts | two, including after another return

## Three starts, Dec 21 2026 MST

1. 05:11:32–approximately 05:11:54, estimate/cap 60/120 s, 17,238,634,496 bytes free. Clean base and branch selected, copied pins passed. Stopped the overbroad size listing to avoid further lazy blob reads; setup command exited 143, not a passing check. Direct path checks confirmed audio/FORMAT.json (3,350 bytes, Git 32db6a0b515180eb46200ead3eaf40f857f2bd29) and original return suite.
2. 05:12:13–21, 60/120 s, 17,223,016,448 bytes free. Vitest run tests/B16341/thaw.test.ts --reporter=verbose, 4.36 s rc 1, all six red.
3. 05:12:33–05:13:00, 100/200 s, 17,222,922,240 and 17,222,914,048 bytes free. Vitest run tests/B16341/thaw.test.ts tests/B15762/return.test.ts --reporter=verbose, 4.73 s rc 0, 11/11 passed including all five original controls. tsc --noEmit rc 0 (18 s including guard).

The 15 copied pins were rechecked against archived manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 outside the approved directory before each run. No stock edits, playback session, render or deployment.

- red.txt SHA-256 5583930f0d2f62956c5950ffe0c26362ae78d0bf63610bd4a926ddcade89f625
- final.txt SHA-256 cb84b1e62039570bbdafbb5fe98da2a43cdc5d7adbac8527773530afd33655a9
