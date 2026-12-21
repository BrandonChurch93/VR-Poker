# B15488 · Early desktop knock reaches the next draw

**Pre-fix failure, B15483 start 1 of 3.** Space was pressed on Donnie's turn. The right hand hit the table and lifted after the turn changed, so the game kept all five player cards before a fresh answer. The test stopped on the intended assertion, not a timeout. No fresh D was sent.

## Recorded sequence

The event ticks below come from the input or event payload. The logger reads the resulting world one tick after each engine step.

| Tick | Event |
| ---: | --- |
| 211, 1010, 1458 | Legal A shortcuts, each read as a push of one stack. |
| 1752 | Space down on Donnie's draw, step 17, due 1753. |
| 1753 | Space up, Donnie exchanged three, player's draw started. Handoff logged at world tick 1754, step 18, no player exchange. |
| 1771 | Right-hand contact at [0.1216101, 0.74, 0.3371359], speed 1.4256. |
| 1773 | Right-hand lift citing the 1771 strike. Reader reported knock. Player exchanged zero cards, Sal's draw started. |
| 1774 | World before fresh D: step 19, Sal due 1912, player swaps [0] instead of []. |

[Frozen fixture at the failed assertion](https://github.com/BrandonChurch93/VR-Poker/blob/ca9299dbcee8b16dd4e65da0ba368ddee71eb52e/tests/B15483/knock-draw.test.ts#L101) · [Combined raw transcript](raw.log). Seed 5, live desktop input boundary in unit project, no browser, no headset, no full-room claim. No product or fixture edits.

## Timing and identity

- Clean detached checkout of agent/knock-b15483, ca9299dbcee8b16dd4e65da0ba368ddee71eb52e, tree e0ffe978c7c511a1ca6b9b4ca1a0d72fc33cb3ed. Setup 04:23:16–37 UTC on 2026-12-21 within 5/10 min. Unchanged package and lock, copied installation, no install or build. 123 installed lock entries matched versions and integrity. Node 20.20.2, npm 10.8.2, TypeScript 7.0.2, Vitest 4.1.12, Vite 8.4.1.
- Fixture blob c73afa75f16f868c3571e050fa5f74601bb94c1d, SHA-256 c4482413b9bfca7e31f9107c618759ab7be7310ae34fb23d8dc59d401d3f6a57. Approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798. External whole-copy manifest verified 15/15 at setup and preflight. Disk available at preflight 13,858,906,112 bytes.
- Job 55093, 2026-12-21 UTC. Preflight 04:23:54, invocation 04:23:55 to 04:24:00. Wall time 5.713 s against 30/60 s estimate/cap. Vitest 3.63 s, test body 358.435 ms to final log. Stock 30 s unit timeout. Exit 1, one file and one test failed at 101:61. Clean afterward. Two possible starts remain; no retry here.
- raw.log: 5,265 bytes, SHA-256 3d5c5a70c7b5427549a1fd4af32006be9414b320e006ca32fb73531a92a65533. GIT_NO_LAZY_FETCH=1, NO_COLOR=1, VRPOKER_REFERENCE_COPY set to the verified external copy.

    timeout 60s node_modules/.bin/vitest run --project unit tests/B15483/knock-draw.test.ts --maxWorkers=1 --no-color --reporter=verbose
