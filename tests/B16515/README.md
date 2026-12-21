# B16515 — expired street pass, red evidence only

This discretionary regression probe ran on `3b019415c5284aa799a15e670c8e1b92620ef874`. The unchanged test is blob `a62417ce3b67654b161b343ca14f4a3703300d8c` in `66b537098968607966fab7a56bdd826cb9776b52`. It uses shipped Opus durations and the room and talk code with an early pass, modeled input and a fake audio graph. It does not measure PCM, headset output or a complete night.

1. Independent checkout and dependency copy.
2. `red.log`: import failed before collection (missing sparse metadata); no cases ran.
3. `red3.log`: restored five exact-pin metadata files. Vitest took 3.74 s; the whole step took 10 s, with 15,849,385,984 bytes free before and 15,849,234,432 after. The reference copy verified 15/15 before and after both invocations.

Both invocations used `node_modules/.bin/vitest run --project unit tests/B16515/expired-pass.test.ts --reporter verbose`. Raw logs retain terminal escapes. Desktop at tick age 719 with 0 and 120 ticks of initial seek and external suspension at 720 passed. After refused owned restoration, desktop at 720 with either seek and XR graphics recovery at 780 failed: the expired source still reached the destination before wake, at wake and after the next draw. All cases kept one continuous room bed. No production patch or green run.
