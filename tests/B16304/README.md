# B16304 — Addendum 015 §2.3

Passed both unmodified stock checks on clean `lead/join-b16302` commit `0881f232f385379e7b8990ef32a987f95b320f8b`, tree `09b7e9f190a6531c65364437f10fc3cd253a5f4e`, sole parent `456ebff3524fdad59d88a3081109f85f19966f28`. No tracked or untracked changes before or after the run. The receipt and [test log](shader.log) were added afterward.

Setup on 2026-12-21 at 04:30:40–04:30:42 MST (90 s estimate, 180 s group cutoff) verified the reference tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798` and manifest blob `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0`. SHA-256 verification ran only on the external copy set by `VRPOKER_REFERENCE_COPY`: 15/15 OK. Locked dependencies were already present.

Start 2 ran `./node_modules/.bin/vitest run tests/room.shaders.test.ts` once at 04:30:48–04:34:30 MST with 6,560,464,896 bytes free immediately beforehand. Estimate 270 s, whole-group cutoff 540 s, unchanged rough/film limits 180/360 s. Exit 0, elapsed 221.036 s, Vitest 218.82 s, 1 file and 2 tests passed. No retry or waiver.

| Tier | Test duration | Compiled | Linked | Wall RGB | Shader / console shader / GL errors | Active print slots |
| --- | ---: | ---: | ---: | --- | --- | ---: |
| Rough | 31.130 s | 142 | 71 | 117,84,60 | 0 / 0 / 0 | 6 |
| Film | 180.787 s | 216 | 108 | 116,83,59 | 0 / 0 / 0 | 6 |

The test draws room.v1 and room.v2 at 320×180, seed 1987, hand.before-draw, sampling the back wall above the phone in room.v1. Both night.later photo checks returned picture=true, share=1 and drawn=1. The build emitted an inlineDynamicImports deprecation warning. This check covers the exercised programs, not a separate §2.1 still review.

SHA-256:

- Stock test: `8d3a497fcef639116215e996905de6ac1c41d6b06126a00e573ada15528fea3a`
- Stock shop.printpicture.rows.ts: `abd8b254df950e791e2830d5fbbd0af87b527c1761d63ad63ccea83dac09f8d0`
- Original log: `0c5366b63dbd8ea1e8a5e56a9090d036af924d51035b4d04fb1a97e96389fcfb`
- Committed log (only absolute checkout path replaced with `<repo>`): `56bbfe4a6ba8697206c35708e8741276142aa2b2799be3d05790bc5d7dce6406`
