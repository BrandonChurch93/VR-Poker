# B15870 · Two cameras, one shutter

On BN d8a7906215f926f64056f2ef6f153a3d72aac60a, the correct hand produced the flash and print but all three sound positions came from the other hand when its camera was first in the room list. The fix supplies the physical camera's validated purchase ID to the existing thing resolver. The resulting one-shots keep source "camera" and their snapshot position. A scripted or anonymous snap still uses the generic placement.

## Focused evidence

Two clean-tree starts, Dec 21 2026 UTC. Same command each time: `NO_COLOR=1 timeout -k 1 30 npm test -- --config tests/B15870/isolated.config.ts tests/B15870/camera.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose`. Vitest 4.1.12, 15 s estimate / 30 s hard per invocation. No prior check found for the three positions together. This did not run the separate camera recovery, lens or flash suites.

- 07:30:37.013 · 667a84b93ee416194fa43df324cbd4273ddafcb2 · 3.407 s wall, exit 1, 2 failed / 3 passed. Free bytes 17493905408 → 17493905408. At tick 1201 every camera.shot, camera.print and camera.charge for the left snap got [0.31,1.08,0.26] instead of [-0.28,0.95,0.22]; the right snap got the reverse. Both reached the position check after the print and flash checks.
- 07:30:47.592 · 18a977556b46d5f1796664ac33b9607d8daf70d2 · 3.506 s wall, exit 0, 5 passed. Free bytes 17493848064 → 17493864448. Each hand produced exactly one triple at the correct coordinates; holding then pressing the other trigger during recharge added no second triple or print. Stale purchase identity stayed silent. Anonymous and scripted fallback passed both times.

SHA-256 unchanged: camera.test.ts 612d273c0fe78513434b1170119113e96ff201a1590af428ce6b9f674dd0aa46; isolated.config.ts 9405ebfdf3f315abc056b0f7019c44bffa4246b4f3bfacb164eaef2a32a3e9be. This checks shop world sound events at settled grips, not PCM, picture rendering, headset reach or listening.
