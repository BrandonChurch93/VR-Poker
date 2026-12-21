# B16505 — a standalone headset-emulator visit, two input paths

Both local visits passed on 3b019415c5284aa799a15e670c8e1b92620ef874. Each began at tick zero in a separate Chromium 159.0.8154.6 and used the shipped Meta Quest 3 emulator on the untouched standalone site, not an embedded player, live URL or real headset. The player folded; this is not evidence of the player reaching showdown.

## Observed on each path

- Clicked Sit. Presenting, one seat, both hands identified as controller in the first run and tracked in the second. Eyes 0.46000004768 m above felt versus 0.46 configured. Seed 1987, live rough tier, default welcome, no named preset. Actual XR frames were driven by the emulator; the game advanced by individual step(1) calls. Through farewell: 8,808 simulation ticks, **397 session frames** in each run (one initial, 389 pose pumps and seven still pumps). No claim of one rendered frame per tick. Fresh session: four steps, two frames before its still and three after.
- Physical stack.You.14 ante accepted at event tick 3741. Four times $190 plus $40 pot. Right hand held fan.You. Accepted fold at 4904, cards_past_line slots 0–4, card.22, card.10, card.3, card.6 and card.14; zero added stake or outstanding credit. No shortcut commands. Maximum pot $100, pushed to Vince at 7519. Hand ended 7656: Donnie $170, You $190, Vince $270, Sal $170, pot empty. Second ante prompt at completed tick 8031; $30 pot, zero player credit.
- Wrist Help at input 8039, Leave hold 8085 to 8145. Night ended by leaving, not by session interruption. At farewell tick 8808: Donnie $160, You $190, Vince $260, Sal $160 plus $30 still in pot. Then XR off, first page, five pumps without a tick advance, one night stored. Sit visible and enabled; clicked again, new seat, $200 each, pot $0, no holds or Help, one night remembered.
- Each explicit simulation tick checked XR presenting and both input kinds, 52 distinct card IDs with 52 unique matching indices, sum of four balances plus pot and reported total both $800. No page errors or missing assets. Two multiple-Three.js warnings per method; the external test imports scene helpers at each seat. No diagnostic rerun or claim about the warning's cause.

## Authority and scope

kit/08 Phase 7 calls for an emulator visitor; kit/09 row 14 separately calls for both input methods, height, stills and state on the frozen build. This is combined local evidence only, not a live QA pass, a row 15 permission check or a hardware claim. B11212, B12025, B12160, B14355 and B16267 were not rerun. Neither stock Vite seat.mjs nor the separate hands-play harness proves this release chain.

[Pose driver](poses.js) uses stock planner mathematics in a separate evaluation closure and d9c954f5a IWER grip offsets. Only physical emulator poses, trigger/squeeze or finger inputs pass through the shipped reader. No session or request interception, world writes, storage shim, page changes or gameplay commands. The runner sampled state and original stereo headset.still() PNGs. Event tick is one less than the completed tick in the observation. See [build output](build.log.gz), [first method](controller.log.gz) and [full group](group2.log.gz).

## Reproduction and caps

Use a fresh sparse checkout at the exact pin with its existing locked dependencies. Set VRPOKER_REFERENCE_COPY to the absolute verified out/work/approved-4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 copy (manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 checks). Run npm run build first. Only then materialize poses.js and run.mjs from this receipt in tests/B16505 and run node tests/B16505/run.mjs tests/B16505/group2 with an unused output folder. The runner requires HEAD at the production pin, not this evidence child.

- Dec 21 2026 MT, #1 07:51:41–07:52:05, estimate 300 s / kill 600 s, exit 0. Clean stamp, lobby still, 3,917 files, 285,617,872 bytes. Site digest a293e01ee4df18fc3f9e86ae3c5f256c10571be66169c7bb7544bc64ed3be1d6 checked again at end.
- #2 07:53:07–08:11:31, 1,104 s vs estimate 1,200 s / kill 2,400 s, exit 0. Loopback only. Controller evidence committed while tracked hands ran against that same already-served dist. Sequential browsers, no retry, third start, install or deployment. Checked 5 GiB reserve + 3 GiB projection. Initial free 16,365,740,032 bytes, before #2 16,071,905,280. Full command outputs retain warnings.

## Original 896 × 504 stereo stills

| Input / frame | Completed tick | SHA-256 | Git blob |
| --- | ---: | --- | --- |
| [controller/seated.png](group2/controller/seated.png) | 4 | 67b67b1f1821d2b34e068aa10827f440caeaaed4a445297d0083c057764e3d8b | 6c6e22eb6bebb9f532a5e989535c73b2c45df9eb |
| [controller/ante.png](group2/controller/ante.png) | 4616 | 4b926eb4752b190e040330f825968aeb111a02de5f95c9b0b9499cfe9aaf1a0a | e9bc27b631431d6e120844548a854f575a8ed40f |
| [controller/lift.png](group2/controller/lift.png) | 4712 | f40a6256a63c146feb171aab138881e9aee5f2f149aa2479d00138d209c2d5ca | d91f3a08c6dda1419f474e33c1c89100b64238ab |
| [controller/fold.png](group2/controller/fold.png) | 4905 | 44e9e3c3280befd090c1acbd2295f68b85f88f3945040e4b3001cddad1fa5504 | f5a95a2fb963778b49aaa3730238cd5fb9930707 |
| [controller/award.png](group2/controller/award.png) | 7657 | 9dd9e28d2229aef149e867da56b19d5c4220ee5d5eaea7a9464dfb5c6c2ad735 | 40e4ff9778cc7f43c1e7463b1063d190ba8b9306 |
| [controller/next.png](group2/controller/next.png) | 8079 | 83466567292fae3f3e9559ba0d2aad392d83e422de5735cfa781d0d348a333a9 | 03d1799ba31d2c8fcb9b8bf26d118edccc065294 |
| [controller/hold.png](group2/controller/hold.png) | 8130 | 79ade199c38f8a1df412697e490af9988c96bc00f2b1570c4d83152b6d2a9420 | 2fe32bf076cd9d65e6c82b029b00eab4bc31fc76 |
| [controller/fresh.png](group2/controller/fresh.png) | 4 | 6fc42b48fd374b9c601236d451aa0f38f78798f161c00c5479a1a934b0547c4f | ee2e7053d1afaad188eb4fa1bc5b4c5bf7aab2e6 |
| [hand/seated.png](group2/hand/seated.png) | 4 | 8beba18034f1b767e2d62a6e59eeb4f771a5b49b88e5416cc87c11929d86907e | 94cda2cc7f24571a38ec20e3a43be581385337fb |
| [hand/ante.png](group2/hand/ante.png) | 4616 | 6e12398d782d2cdd1063915897ad0e6380f8df169db2990c627194f93b960d4c | 5e99d4b6df2b58f7246caffb4c8c835078b6e395 |
| [hand/lift.png](group2/hand/lift.png) | 4712 | 870c3235bf50c9c47362d47db65fb982b7e5bf1f2d58d3ab7fb6db4eba263461 | d73b7467c72f8694b94802594aef6db3d12281e4 |
| [hand/fold.png](group2/hand/fold.png) | 4905 | c7fdcd5dbffe575020b2f50846d164e2fc733ce5ac2705062420728a4317e1b3 | 8c6c1ba7f19d4b81648c264afae70c5141d14e3f |
| [hand/award.png](group2/hand/award.png) | 7657 | d6d92e7364e8908f472f417eb699653ebd72f20515d23bc05757850da4eca7e9 | 8a3fa6e9e016447c4305590ee6a8bfdd7d5a7a0a |
| [hand/next.png](group2/hand/next.png) | 8079 | 0d108519a9a91d38a2f8e22877d55ae7ba428f6006932f97859bc8dc5a05b06c | f63392afedafa4bfa91bc0c1d3b7d79cc00bea3d |
| [hand/hold.png](group2/hand/hold.png) | 8130 | c6b8953fc9d020d86079fb28d4cddad68000fd71dc2dd46734546596c12fba34 | 48d344721193bb3fd6a0b50cc164f72437426eab |
| [hand/fresh.png](group2/hand/fresh.png) | 4 | 53bef9a139e5c57b81ecab5594fb2d212aa88db1fc152241b706b33f2d5346a8 | b3fe6428a5ff17ab2376e6f6b91e12c06a9d3c77 |
