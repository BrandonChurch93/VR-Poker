# B15998 · Joined L room shaders

2/2 passed on the one authorized candidate start, exit 0. Detached [L 523e2e362b92d322c562bceb0fb756d1af6750e0](https://github.com/BrandonChurch93/VR-Poker/commit/523e2e362b92d322c562bceb0fb756d1af6750e0), tree cb266575090286439eaa57deafca68a98a8518e5, branch lead/join-b15996. Empty git status --porcelain before and after. Receipt added afterwards only.

    npm test -- tests/room.shaders.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose

December 21 2026 MT, 01:52:52.594577 to 01:56:28.596190, wall 216.000 s. Estimate 240 s, dedicated session verified PGID 29847, group SIGKILL deadline 480 s. Group gone without intervention. Free bytes 7660777472 before, 7132106752 after, minimum 5368709120. Serial. NO_COLOR=1. [Console](./shader.txt) with root redacted, ISO times in UTC. Original external log SHA256 5bb92343807369ebe31796bf746bbc97feca4235acac99008cdbe9924f88e9ea.

| Tier | Seconds | Compiled / linked | Wall RGB | Shader / console shader / GL errors |
| --- | ---: | ---: | --- | --- |
| rough | 30.117 | 142 / 71 | 117,84,60 | 0 / 0 / 0 |
| film | 175.911 | 216 / 108 | 116,83,59 | 0 / 0 / 0 |

Both had six slots, night.later print_1 made.1 picture true, share 1, drawn 1. This covers the stock selected room programs and camera print, not whole-night behavior or display quality. Deprecation warning preserved.

## Inputs and static checks

Shallow sparse checkout with full src, public, tools, config, script, kit, sound, parts, top-level TS tests and required metadata. Independent copy of the prior locked dependency install, preserving permissions without .vite or .vite-temp; Node 20.20.2, npm 10.8.2. All nine installed versions match lock and declarations. No protected originals checked out. Independent Git blob copies under out/work/B15998 matched 16 object IDs and 15 manifest SHA256 checks; VRPOKER_REFERENCE_COPY pointed only there.

Compared with K 099d9cb764aa6362d695fb55b127674687781539: unchanged shader test, print helper, frozen and browser helpers, package, lock, Vite config and public assets. SHA256:

    8d3a497fcef639116215e996905de6ac1c41d6b06126a00e573ada15528fea3a  tests/room.shaders.test.ts
    abd8b254df950e791e2830d5fbbd0af87b527c1761d63ad63ccea83dac09f8d0  tests/shop.printpicture.rows.ts
    1fddae1e3743eea6e8d51c59c2c052615ebad6818bc6e9a84d036ffbb7409886  tools/lib/frozen.mjs
    1006308b9b97fe54bc02cece5922388be97578c5b9e9c552f66bccc802a24387  tools/lib/browser.mjs
    6591b93e64bea48df5628f01f330eccb2d6e19e491106e4e7d727ab32c2f806c  vite.config.ts
    9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098  package-lock.json

K to L changed only src/scenes/table/{index,stack-lift,things}.ts and src/sound/index.ts. New join requires independent shader evidence. No inventory or other test launches for B15998.

Fresh isolated L checkout after [B15994](https://github.com/BrandonChurch93/VR-Poker/blob/0f55a2061251e787e399b3d905d9cb521dc38225/tests/B15994/README.md) completely exited; no dist reuse. Same tracked runtime paths, 7,500 materialized tracked files rehashed against Git, all 13 root files including vercel.json (SHA256 f011e33f640af8fdd3cf145a09338808f390883769790142a9151396f44a5e13). VRPOKER_AGENT=joined_shader_operator. Four CPUs, 7,514,456,064 bytes free/available memory, load 1.57 / 1.42 / 1.36 before start. Only the test ran in this worktree.
