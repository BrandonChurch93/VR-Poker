# B15601 · Desktop note between pictures

The same seed-17 real-listener test failed before the change and passed after it. The KEY-CYCLE output line is byte-identical in both logs, including the decisions, ticks, Help, interrupted leave attempts, second night and second ante. The harness uses a live game and real keyboard listeners with an adapter in place of the browser stage. These are DOM text checks, not a measurement of paint time, automatic updates during a held fence or public performance.

Both runs used test blob 9f859c583aeccbca69007a832d1a0d01dce2ae8d and `npm test -- tests/hands.night-key-cycle.test.ts --maxWorkers=1 --no-cache --retry=0 --reporter=verbose` with a 65-second outer deadline plus four seconds kill grace. Clean before and after. Explicit external copy verified 16/16 blobs and 15/15 digests before and after each. Times below are MST, December 20, 2026. Raw logs use UTC.

- [Red log](red.log), [test commit](https://github.com/BrandonChurch93/VR-Poker/commit/7073c81a40e1d0170d15dbf09e6f104d5e19630a), 22:07:31–22:07:58, 26.530 s wall, exit 1. Four assertion failures: current turn absent, old ante still present, missing queen mark and missing restored mark. SHA-256 d2da535366b3bacfce291db8f8698deef848409da1129a319e078f45050bd577.
- [Green log](green.log), [main.ts commit](https://github.com/BrandonChurch93/VR-Poker/commit/7026cbb5342ce47bd6a0319c8a520d1fc43f0df1), 22:08:42–22:09:09, 25.962 s wall, exit 0. One test passed. SHA-256 27a6c66cc8e957579573533146fdf274eb55c39041e88bfe1e48f54307e02147.
