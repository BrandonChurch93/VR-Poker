# B16746 · Stock room shader receipts

The latest development commit passed full TypeScript checking. It and its direct parent each passed both stock WebGL2 shader tests. These are two separately built sites and four browser tests, not four builds. No release or listening assessment.

| Detached HEAD | Tree | Tests |
|---|---|---|
| 3621e09e0629250c6bf2147fc239e8b9a985725f | d4ed67c608e363686626dd885d42b41a678a3171 | tsc 0; rough and film 2/2 |
| edca8df729a99e8aea8b23bd44518634c69ebfeb | f1a3d798c248b9df1a20025d5cab532ac6c10795 | rough and film 2/2 |

The [setup log](setup.log) records both detached clean worktrees, input Git blobs and the detached picture verification. Both commits name subtree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 and manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. Existing copies in out/work/B16712 were rechecked with sha256sum -c MANIFEST.sha256 (15/15) and prepareReferences at each pin (14 configured keys). All 7,719 tracked files of src, tools, tests, public, config, script and sound present on each; 12 men’s GLBs checked. Stock room.shaders.test.ts blob 2fb2084325d3d290102f5b715d45ab35b1020eef, unchanged lock blob 311fe9aedbe1735f976057892739a223459a5644.

Three starts December 21, 2026 MT. Setup 09:38:27–09:38:41, estimate/cap 2/4 min. [Full tsc](tsc.log) 09:38:46–09:38:56, 2/4 min. [Serial shaders](shaders.log) 09:39:02–09:46:08, 11/22 min, latest then parent. Free space over 11 GB at launch; projections 2.5/1/2 GiB, keeping more than 5 GiB in reserve. No retry. Logs use UTC and remove ANSI styling.

```sh
export VRPOKER_REFERENCE_COPY=/home/user/workspace/out/work/B16712
# Latest only
node_modules/.bin/tsc --noEmit
# Once in each worktree
node_modules/.bin/vitest run tests/room.shaders.test.ts --maxWorkers=1 --no-file-parallelism --reporter=verbose
```

Both stock runs used the same fixed 320×180 room and print checks, one browser at a time. Rough compiled 142 shaders and linked 71 programs, wall [117,84,60]; film 216/108, wall [116,83,59]. All four had six print slots, a developed image drawn once and zero shader, console shader and GL errors. The inlineDynamicImports deprecation warning was not a shader failure. Only after clean verification was the evidence branch created.
