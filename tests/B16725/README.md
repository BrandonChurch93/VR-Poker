# B16725 · Compatibility of pickup, showdown flip and Vince’s dart release

The joined development tree passed the full TypeScript check, 10 focused tests and 2 browser shader tests. Both direct parents also passed their own shader tests. This is evidence for three specific development builds, not a claim for any later tree, a listening test or release approval.

## Tested revisions

| Role | Commit | Tree | Scope |
|---|---|---|---|
| Join | a486b65f552e69bb93aa6890684c866f63e383f2 | 150c9ecb9be3b24f7d23bf4b87a3f1781204f353 | tsc 0, 10/10 focused, 2/2 shaders |
| First parent | b8ecc6f6388e625d3ad3ade0142d61bcc226735c | 901ac528894c82c2e82e0b16a91da046b9fff611 | 2/2 shaders |
| Second parent | 468eea64528936b9dd249aeb5d0234ae143b4606 | cd6a9a39df8df15ec613a608c498828b34dc4abe | 2/2 shaders |

All tests ran before adding this evidence, from clean Git worktrees. The join adds src/scenes/men/lineplay.ts changes over the first parent and src/sound/system.ts changes over the second. No parent result was inferred from a child.

## Inputs and commands

Setup used git fetch --depth=3 --filter=blob:none --no-tags origin with the exact join SHA and two separate detached parent worktrees. Reused the existing Node 20.20.2 locked installation (Vitest 4.1.12) in the join and copied dependencies into each parent. Full src, tests, tools, public, config, script and sound directories were present, 7,714 / 7,709 / 7,708 files respectively by revision. Each had all 12 men's GLBs and the Sal puppet system checked against its HEAD. No originals were checked out. Detached copies from the identical subtree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 passed MANIFEST.sha256 (blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0), 15/15; prepareReferences checked all 14 configured keys in each worktree.

[Joined log](join.log) and [shader log](shaders.log) contain command traces, UTC timestamps, free bytes and outputs with terminal styling removed. The absolute reference-copy path was exported once outside the serial worktree loop.

```sh
export VRPOKER_REFERENCE_COPY=/home/user/workspace/out/work/B16712
# Join only:
node_modules/.bin/tsc --noEmit
node_modules/.bin/vitest run tests/B16706/mesh.test.ts tests/B16717/flip.test.ts tests/B16719/terminal.test.ts --maxWorkers=1 --no-file-parallelism --reporter=verbose
# Once per worktree, join then first and second parent:
node_modules/.bin/vitest run tests/room.shaders.test.ts --maxWorkers=1 --no-file-parallelism --reporter=verbose
```

Three starts on December 21, 2026 (Mountain Time), no retries or overruns. Setup 09:23:29–09:24:01, estimate/cap 180/360 s. Joined check 09:24:08–09:25:02, 100/200 s. Serial browser batch 09:25:05–09:35:52, 750/1500 s, unchanged 180/360 s rough/film inner limits. Free space 12.86 GB before setup and at least 11.08 GB at subsequent launches; projected growth 2/1/2 GiB respectively, above 5 GiB required reserve.

## What passed

- B16706 mesh.test.ts (03273e20522cd687745537e9673db1e108904a44), two tiers. Seed 16435, three men, three lift offsets each, 18 cases and 1,110 active comparisons. Largest connected fake panner to submitted five-card centroid error 2.487e-13 mm; fence and bypass zero. Per-case peak simulation vs display differences 116.495–340.823 mm.
- B16717 flip.test.ts (efa7b85220995b83e7938f9aea992ab9bbb3dadd), three cases. Controller-only seed 67, night.later, bounded at the first accepted show: live right tick 4508, live left 4584, capture right 4508. Serialized event centroid error 0 mm in all three; both live onset and connected panner matched exactly. Seat offsets 571.128 / 577.840 mm; 15 guard cases per show. No audio playback inferred from capture.
- B16719 terminal.test.ts (bab45be7005c4f34de349cf9ccb68fbc41fa5258), five cases. Constructed 1987 world, held since 1127, release 1151, images 1128–1152. Maximum final-three index-to-centre distance 0.000028968 mm in rough and film. This measures the joint relative to the supplied centre, not surface contact or the earlier approach.
- room.shaders.test.ts (2fb2084325d3d290102f5b715d45ab35b1020eef) on every revision. Three independent frozen builds, not six: tools/lib/frozen.mjs caches the build per process and root. Each build opened two independent browser sessions. Stock 320×180 seed 1987 hand.before-draw wall views and night.later camera/print sequence. Every rough run compiled 142 shaders and linked 71 programs, wall RGB [117,84,60]; every film run compiled 216 and linked 108, wall [116,83,59]. All six runs reported no shader, console shader or GL errors, six print slots and one developed picture drawn once. Vite warned about inlineDynamicImports deprecation.
