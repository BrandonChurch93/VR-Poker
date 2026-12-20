# B14845 — private B14826 + B14836 + B14841

Only evidence on this branch, off B14767 802f114e207b3ee382032ad9355de4de2dd112cf. The tested checkout was detached and private. No deployment, live host check, physical headset run, or cross-pour rerun.

## Identity and recovery

From clean existing B14816 d5fe7e2f6a21610dec5d3b4ebc1711878df8294f (tree 3af59edb00bb6b89ee82fc558a1339cdb6ed2c63), git merge-tree --write-tree with 4bc10f3d7bf1f3fba724b9d0b443e48c8eb36a0d produced 10a0eb5e26310d0a01c82b4a15769ffd00c6ee00. Lines 2–10 of B14826 receipt.log blob 5715ea6c1016da770ab6e67a735e94c2375efcff passed through git hash-object -t commit -w --stdin restored exactly 52296c6269e4399e2a4c3c7991b70fd5dc9e57b7. Starting there, two git merge --no-ff --no-commit operations and commits of the unmodified automatic results. No conflicts. Independent merge-tree recomputation matched each tree.

| Second parent | Result commit | Result tree | Exact raw commit body |
| --- | --- | --- | --- |
| d7736904576f080921a73463f92395986826870e (tree bc1ab049693742e7ed704af11f633a15d0127f93) | e2ebdce9dcedfa7a4b7d0129ee02356277752aaf | 09338b03e7c89e74d9cdca4331576a9b451a3f8a | d77369045.commit |
| 0126c80781c8274918fbad7e32de61686b68e11b (tree 1489d64239c605283be25214464cf9dd196f6ecb) | fdac3aa1e87d4eab85c70ee2ce147f8909a08411 | 11690489726864200b92bbb196fdc9a1879d107a | 0126c8078.commit |

Each body is byte-for-byte git cat-file commit output, including final LF. Check with git hash-object -t commit on the file. The first parent of the second merge is the first merge result. Compared to B14826, only src/shop/hears.ts and system.ts and six test files differ. These match their respective second-parent blobs exactly.

## Checks

Verified external copy (15 manifest entries, 14 configured images); VRPOKER_REFERENCE_COPY set to its absolute path, TZ=America/Boise, NO_COLOR=1. Dec 20 2026 MT. session.log records preflight disk, commands, estimates, 2× timeout guards and wall exits. Each Vitest invocation uses one worker. Hard stop 15:37 including idle; command guard also clipped at 15:36. No test edits or retries.

- Typecheck exit 0 in 10 s.
- Joined tests exit 0 in 38 s. All 32 passed: dice-twin 2, dice-hearing 19, dice-recheck-b14841 3, pour-episodes 3, pour-hearing flow 3 and spacing 2. Same-grip B14834 now raises events and sounds at 1160 and 1292 with 120 upright dry ticks, temper 0→1→2 and wetUntil 1640→1772. Starts 89 ticks apart give one, 90 ticks apart give two. Prior red remains in B14834.
- build:play exit 0 in 23 s, clean stamp at fdac3aa1e. Strict local hostcheck of that stamped player package exit 0 in 18 s, 14/14. 128 files, 143.81 MB; first load to button 7.40 MB, not the 70.46 MB to full readiness. No live address tested.
- Original adjacent controls exit 0 in 337 s. All 210 passed: shop.by-hands 166, shop.drinksound 4, shop.temper 5, shop.usetick 7, shop.wetglass 5, table.pour 6, table.quarter-flight 7 and whiskey-source 10.
- Room shaders exit 0 in 217 s, 2/2. Rough compiled 142, linked 71, wall RGB 117/84/60. Film compiled 216, linked 108, wall RGB 116/83/59. Both reported zero shader, console shader and GL errors; six print slots and a fully drawn developed print. The bundler deprecation warning is retained. This tests program compilation/linking and specified draws, not visual or hardware approval.

Completed 15:23:07 MT, clean detached fdac3aa1e. All six commands exited 0. Total 244/244 selected Vitest checks across 15 files, no retries. Not a full suite; earlier red controls outside this selection were not retested or reclassified.

Raw log SHA-256:

```
2a9103c610e78cdc93a55b0ddbbe2b156eb3b887e2dbb817d37adf4fadc0c87a  joined.log
a7677448f65b1ffaa98f6c54bc509f515e89a456cfd51ae61ec601f04b5e30f9  adjacent.log
275452543cffa8436ddca8f88ce309df3043a7d12ed2ac1cac644aafb9162092  shaders.log
2021b8b80857ec16764632f836b0bbf2f3f04ec94652e34df3f228951c294ee3  session.log
```
