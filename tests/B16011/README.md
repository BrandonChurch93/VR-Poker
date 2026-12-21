# B16011 · Joined P room shaders

2/2 passed on the one authorized candidate start, exit 0. Detached [P b77881f3bf6f14286ebb38533b6c5f55719c441f](https://github.com/BrandonChurch93/VR-Poker/commit/b77881f3bf6f14286ebb38533b6c5f55719c441f), tree 32d0dbaed52761cbe55b52151a0fa79ae377cb89, branch agent/b15995-spent-cut. Empty git status --porcelain before and after. Receipt added afterwards only.

    npm test -- tests/room.shaders.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose

December 21 2026 MT, 01:59:13.693537 to 02:02:50.340143, wall 216.646 s. Estimate 240 s, dedicated session verified PGID 32656, group SIGKILL deadline 480 s. Group gone without intervention. Free bytes 5710278656 before, 5703180288 after, minimum 5368709120. Serial. NO_COLOR=1. [Console](./shader.txt) with root redacted, ISO times in UTC. Original external log SHA256 3fac5ec229497342b547f05776cecd2f94bbb522b7454677bd1d2d27dee00c99.

| Tier | Seconds | Compiled / linked | Wall RGB | Shader / console shader / GL errors |
| --- | ---: | ---: | --- | --- |
| rough | 30.809 | 142 / 71 | 117,84,60 | 0 / 0 / 0 |
| film | 176.991 | 216 / 108 | 116,83,59 | 0 / 0 / 0 |

Both had six slots, night.later print_1 made.1 picture true, share 1, drawn 1. This covers the stock selected room programs and camera print, not whole-night behavior or display quality. Deprecation warning preserved.

## Inputs and static checks

Shallow sparse checkout with full src, public, tools, config, script, kit, sound, parts, top-level TS tests and required metadata. Independent copy of the prior locked dependency install, preserving permissions without .vite or .vite-temp; Node 20.20.2, npm 10.8.2. All nine installed versions match lock and declarations. No protected originals checked out. Independent Git blob copies under out/work/B16011 matched 16 object IDs and 15 manifest SHA256 checks; VRPOKER_REFERENCE_COPY pointed only there.

Compared with L 523e2e362b92d322c562bceb0fb756d1af6750e0: unchanged shader test, print helper, frozen and browser helpers, package, lock, Vite config and public assets. SHA256:

    8d3a497fcef639116215e996905de6ac1c41d6b06126a00e573ada15528fea3a  tests/room.shaders.test.ts
    abd8b254df950e791e2830d5fbbd0af87b527c1761d63ad63ccea83dac09f8d0  tests/shop.printpicture.rows.ts
    1fddae1e3743eea6e8d51c59c2c052615ebad6818bc6e9a84d036ffbb7409886  tools/lib/frozen.mjs
    1006308b9b97fe54bc02cece5922388be97578c5b9e9c552f66bccc802a24387  tools/lib/browser.mjs
    6591b93e64bea48df5628f01f330eccb2d6e19e491106e4e7d727ab32c2f806c  vite.config.ts
    9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098  package-lock.json

    587c7d15011d829331ff00554a92c2a28760744457243766f45a2cf44ae0c289  src/sound/player.ts

Only the cut-expiry code in src/sound/player.ts differs from L. No shader selection or text changed, so no additional still. Addendum 015 join check independent of L. No inventory, hostcheck, guest or other test launched as B16011.

Checked 7,500 tracked files against Git, including all 13 root files and vercel.json (SHA256 f011e33f640af8fdd3cf145a09338808f390883769790142a9151396f44a5e13). Same sparse omissions as [L](https://github.com/BrandonChurch93/VR-Poker/blob/0f55a2061251e787e399b3d905d9cb521dc38225/tests/B15994/README.md): 11,725 pipeline, 3,644 audio source, 362 tests, 318 out and 69 references. Complete public assets and five pipeline imports in place. No previous node, npm, Vitest or Chrome process; four CPUs, load 0.49 / 1.56 / 1.55, 7,517,929,472 bytes available RAM. VRPOKER_AGENT=joined_shader_operator.
