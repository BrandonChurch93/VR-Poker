# B16466 · Independent integration qualification

**Not fully qualified.** Measured on 6e0410155b801e474f0dfa31b002f9eb3ef696bf, tree 04a689308da853760b8d638e608998db23e1f442. Typecheck, 202 targeted unit cases and both stock room shader cases passed. Both stock played report freshness checks failed. This evidence does not repair, replace or waive either gate.

## Inputs

Measured: sole parent b05ea3a0a651027557329e3254484068d68bddc0. The only changes were src/sound/player.ts (blob 296b8e4c6204a2f6a2a18f1e9e176d6758ea1926) and tests/B16463/delayed.test.ts (35ecf530adaa9fa99fa639b1f594eef2b013310d). Their working bytes matched. The only changed production import adds FLAME_KEY from ./things. The standalone test imports Vitest and this checkout's src modules, including the stock fake audio and site; no sibling imports, comparison harness or other B16463 file. No comparative run.

An isolated no-checkout Git worktree received explicit sparse patterns before materialization. No reference originals checked out. Stock prepareReferences materialized the separate tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 by object ID under this worktree's out/work. Manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15/15 hashes verified. Absolute VRPOKER_REFERENCE_COPY exported for install and gates. All 3,897 public paths included. Clean npm ci --no-audit --no-fund from lock blob 311fe9aedbe1735f976057892739a223459a5644; Node v20.20.2, npm 10.8.2. Clean tracked and untracked status before and after gates.

## Measured results

Logs have exact commands, test paths, statuses and input checks. December 21, 2026, America/Boise; raw timestamps UTC. Three starts, no overrun. Free-space minimum was 5 GiB plus a 2 GiB projection per install, typecheck, unit and report operation; 4 GiB projected for the sequential shader suite including its internal frozen build. At least 16,374,697,984 bytes available at all those preflights.

| Start | Estimate / hard stop | Observation |
|---|---|---|
| 1 · 07:29:44 | 5 / 10 min | Setup and inputs above; fresh install complete by 07:30:14 |
| 2 · 07:30:26–07:31:11 | 4 / 8 min | npm run typecheck exit 0. B16463 alone 17/17. Adjacent suite 185/185 across 15 files. Both report commands exit 1; combined shell exit 2 |
| 3 · 07:31:21–07:35:01 | 6 / 12 min | Read-only diagnostic and unchanged room.shaders.test.ts 2/2, exit 0 |

B16452 dry-hold controls passed 8/8. The other 177 adjacent cases cover B16382, B16393, B16400, B16446–48, B16270, moving-loop/tanks, livesound return, visibility, broughtback, pageshut, demand and page seat visibility. B16463 exercises active, released and refused-hide paths for lighter, spray, extinguisher, flare and clippers, plus fresh squeeze and loss of original grip.

The single stock shader invocation ran one worker, rough then film, using local headless Chromium and SwiftShader. Rough compiled 142, linked 71, wall RGB 117/84/60. Film compiled 216, linked 108, wall RGB 116/83/59. Each reported zero shader, console shader and GL errors, six slots and one developed print. Shader test SHA-256 before and after: 8d3a497fcef639116215e996905de6ac1c41d6b06126a00e573ada15528fea3a. The build's inlineDynamicImports deprecation warning is retained.

## Blocking report drift

- npm run sound:played -- --check: PLAYED.md stale, 88 changed lines. Expected in-memory SHA-256 4b36b2a9a39b29b735fc7a81d5cd479aa10500f70812d71106da6bcfea51f44c.
- npm run sound:played -- --shop-music --check: PLAYED-SHOP-MUSIC.md stale, 14 changed lines. Expected in-memory SHA-256 b6a0b795ec7e504ebe2d9e298a49e9b0c2c28b7debb0e2ca5da2723da2358bc1.

The stock text functions supplied the expected bytes in memory only. The shader log records the exact comparison, both hash pairs and each differing line's zero-based splice. Reapplying those splices in memory yielded the expected hashes. Apart from .ts line numbers, differences are in “lines that name it and play nothing” for cards.pickup, spray.stream, flare.burn, ext.blast and clip.buzz. No verdict change. The four shop rows include player.ts:658; other line references also moved outside the two-file change. Attribution of all drift to this commit is not established. The reports remain unchanged.

Unknown: real-device audio or headset behavior, audibility, whole-night and full-suite outcomes. These are targeted stock tests with modeled audio, not a listening test. No QA10, additional GPU or deployment.

## Decompressed SHA-256

- 66setup.log: da28351f40e15666a1609f876ffbad933199533c386ab86b352b3173fcf7b26c
- 66work.log: ed88861ad6bf4a241d8e49ce26c2260f2f523011d3469b3e2b1dc624ecce875f
- 66unit.log: c1fffb49827690e38318247479649e3f1a5c21fb6386845568986f33e1266e9a
- 66shader.log: 9068dd4d73ded35e6c6265e845baf6cf141aa48ed50c28bd092e50d069a38451
