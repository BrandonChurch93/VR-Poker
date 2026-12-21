# B16737 · Vince’s occupied cuff window

The [single run](B16737-j3.log) is red, not a completed paid catch. Eight synthetic timing controls ran; a new controller purchase stopped at the grip identity assertion, before any real throw. No production changes. Tested [6904f452](https://github.com/BrandonChurch93/VR-Poker/commit/6904f45205fafc96e6fc5adff685987da4db7a12), parent edca8df729a99e8aea8b23bd44518634c69ebfeb.

## Synthetic evidence

[cuff.test.ts](cuff.test.ts) supplies the cuff action at image ticks [120,216), the inventory, grip and a short release from the coordinates of [B16708 trail 1575](https://github.com/BrandonChurch93/VR-Poker/blob/4e5d496668565b6ef78d6bca8e96209cd8bb13b1/tests/B16708/trail.json#L632-L648). This is not the full B16708 trajectory or a natural action selection. The table advances three ticks into its own impact H; the shop adjudicates the paid receipt, the table acknowledges any request, and linePoseAt is read on completed images (shop tick plus one). Poses below count held images with G3.05, not distinct puppet keys, measured wrist distance or rendered surfaces. Passing controls document the current decisions, not their correctness.

| Supplied timing | H | Held images | Posed | First posed image / share | Shop sound ticks |
|---|---:|---:|---:|---|---|
| Start H−1 | 121 | 0 | 0 | — | bounce 122, 141 |
| Start H | 120 | 24 | 0 | — | palm 121, board 157 |
| Start H+1 | 119 | 24 | 0 | — | palm 120, board 156 |
| End H+1 | 215 | 24 | 24 | 217 / 0.130 | palm 216, board 252 |
| End H+21 | 195 | 24 | 5 | 216 / 1 | palm 196, board 232 |
| End H+24 | 192 | 24 | 2 | 216 / 1 | palm 193, board 229 |
| End H+25 | 191 | 0 | 0 | — | bounce 192, 211 |
| Free short lead | 119 | 24 | 24 | 121 / 0.130 | palm 120, board 156 |

All eight saw one Vince impact, one use.darts.hit.vince dispatch and temper 0→1. Both refused rows had the miss marker, no ask or board, and a second later bounce. No G3.05 arm pose overlapped a supplied cuff. The problematic distinction is shop acceptance without a visible catch, not forced arm motion. This does not prove live incidence, playback, caption output, or RNG equivalence.

## Paid controller attempt

One new seed, 16889, selected by inspecting disconnected business streams before starting the night. Sound list read; live night.later with a scripted buy press and simulated controller input, no assigned actions, clocks, positions of objects or hits. Two stacks ($20) spent at 31, bought.1 delivered at 1157, all three on the table at image 1158. At 1302 the left hand held bought.1.2, not the aimed bought.1. The assertion at line 156 stopped there. No evidence of natural cuff onset, launch, collision, sound, pose or return on this path. An independent measurement should bind the actual tracked sibling identity after pickup as in tests/B15650/mixed.test.ts, not silently attribute the selected dart’s position to the held piece.

## Start record

Three starts on Dec 21 MT. More than 12 GiB free before work. No previous tests run, timeout or verifier changes, or renders.

- Setup 1, 09:29 budget 120 / 240 s, +500 MiB. Remote lead/join-b16723 pin and absence of destination verified. Detached tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 hashes checked, config unchanged. Sparse add failed on unsupported --no-cone option before branch creation.
- Setup 2, completed 09:29:18, budget 45 / 90 s, +150 MiB. Used existing non-cone mode, added this test path and public audio manifest, switched to the assigned pin on a new branch. Existing dependencies; unchanged lock.
- Start 3, 09:30:01–09:30:14, budget 90 / 180 s, +300 MiB. Detached reference copy. Sparse node_modules/.bin/tsc --noEmit exit 0, node_modules/.bin/vitest run tests/B16737/cuff.test.ts exit 1. Unedited combined output SHA-256 38ed39238565255d22a7d44c7606c31efd85e3b2aea83a1cfa35d734128ba29d. No retry.
