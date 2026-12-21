# B16628 — inventory after the handful landing change

Source: `b96002ce8a4c68de198988a499ba32a401c0e5ed`, tree `9c25c47009c657aef8e1d4894e47c539eb17a9d7`. Second parent `8c46ded8c80e2c99ff3d7ebb4b44f4944702fa5c` supplies B16617. Product: [7da1690c6924185076da799e62b076b0aafde764](https://github.com/BrandonChurch93/VR-Poker/commit/7da1690c6924185076da799e62b076b0aafde764), tree `9c5f9583ed5d72572c0bbb9a7063149d4551bcf7`, sole parent the stated source. Only the two mechanically generated inventory documents changed. Git diff --check passed and git ls-remote verified agent/b16628-played. This receipt is separate.

## What the reports show

All table IDs, groups and verdicts match the parent. The game report counts 89 of 89 played and 29 writer calls with no ID read. Shop/music counts 48 of 49 PLAYED; tape.load remains PLAYED BY THE CODE, NO FILE (items.ts:469). Both commands report 563 files read.

The two coin rows remain PLAYED through src/shop/items.ts:406 (scatter, two pieces) and :409 (single, three pieces); both sound sets contain those files. In [quarter.ts:60–78](https://github.com/BrandonChurch93/VR-Poker/blob/b96002ce8a4c68de198988a499ba32a401c0e5ed/src/sound/quarter.ts#L60-L78), the conditional at :71 chooses between these IDs and :78 passes the selected ID to addSound. The static scanner lists both names at :71, not a second resolved writer. PLAYED.md lists the :78 call as unresolved. This is source inspection, not runtime or listening proof.

Compared with the separate B16599 product a3cf7692910629e75205e77fb316a5aaf5b1c3dd, exactly three generated lines changed: the two coin rows and the unresolved call moved from :61 to :78. B16599 was not used as the parent. The larger diff against the requested source includes the shop handoff at engine.ts:2115, named references to hit.body and ball.head at impact-at.ts:31 and tonic.open at engine.ts:980, and updated source line numbers.

## Start ledger

December 21, 2026 UTC. Each guard required 5 GiB free plus projected growth. Three starts, no retries. Fresh detached sparse worktree with full src, kit, script, config, public/audio (3,163 files), sound/sounds.json, package and lock. Setup checked all listed groups for nonempty tracked paths and verified the key inputs against Git. Node 20.20.2, npm 10.8.2. No installation, tests, browser, original references, or generator edits.

| Start | Time | Estimate / cap | Growth | Before (bytes) | Exit |
| --- | --- | --- | --- | ---: | ---: |
| [Setup](prep16628.log) | 15:34:31–34 | 90 / 180 s | 1 GiB | 14,706,855,936 | 0 |
| [npm run sound:played](played16628.log) | 15:34:36–37 | 30 / 60 s | 128 MiB | 14,530,072,576 | 0 |
| [npm run sound:played -- --shop-music](shop16628.log) | 15:34:40–42 | 30 / 60 s | 128 MiB | 14,530,064,384 | 0 |

The [checksum list](checksums.txt) contains the Git blob ID, SHA-256 and path of both generated documents and all three logs.
