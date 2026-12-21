# B15982 · Joined K room shaders

2/2 passed on the one authorized candidate start, exit 0. Detached [K 099d9cb764aa6362d695fb55b127674687781539](https://github.com/BrandonChurch93/VR-Poker/commit/099d9cb764aa6362d695fb55b127674687781539), tree 3ab7d8f6e4fad7a44c0e6c12a6622334b716ad6f, branch lead/join-b15980. Empty git status --porcelain before and after. Receipt added afterwards only.

    npm test -- tests/room.shaders.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose

December 21 2026 MT, 01:43:27.627368 to 01:47:03.686870, wall 216.060 s. Estimate 260 s, dedicated session verified PGID 24228, group SIGKILL deadline 520 s. Group gone without intervention. Free bytes 11995697152 before, 11955736576 after, minimum 5368709120. Serial. NO_COLOR=1. [Console](./shader.txt) with root redacted, ISO times in UTC. Original external log SHA256 a815e59d6f1d7477b0fb984ffcf4ea980e226c0cabf71533eb4b86ac3b7b466c.

| Tier | Seconds | Compiled / linked | Wall RGB | Shader / console shader / GL errors |
| --- | ---: | ---: | --- | --- |
| rough | 30.253 | 142 / 71 | 117,84,60 | 0 / 0 / 0 |
| film | 176.694 | 216 / 108 | 116,83,59 | 0 / 0 / 0 |

Both had six slots, night.later print_1 made.1 picture true, share 1, drawn 1. This covers the stock selected room programs and camera print, not whole-night behavior or display quality. Deprecation warning preserved.

## Inputs and static checks

Shallow sparse checkout with full src, public, tools, config, script, kit, sound, parts, top-level TS tests and required metadata. Independent copy of the prior locked dependency install, preserving permissions without .vite or .vite-temp; Node 20.20.2, npm 10.8.2. All nine installed versions match lock and declarations. No protected originals checked out. Independent Git blob copies under out/work/B15982 matched 16 object IDs and 15 manifest SHA256 checks; VRPOKER_REFERENCE_COPY pointed only there.

Compared with J 0df5bb02224f0ceb82410a564d7eed6f2e5b9648: unchanged shader test, print helper, frozen and browser helpers, package, lock, Vite config and public assets. SHA256:

    8d3a497fcef639116215e996905de6ac1c41d6b06126a00e573ada15528fea3a  tests/room.shaders.test.ts
    abd8b254df950e791e2830d5fbbd0af87b527c1761d63ad63ccea83dac09f8d0  tests/shop.printpicture.rows.ts
    1fddae1e3743eea6e8d51c59c2c052615ebad6818bc6e9a84d036ffbb7409886  tools/lib/frozen.mjs
    1006308b9b97fe54bc02cece5922388be97578c5b9e9c552f66bccc802a24387  tools/lib/browser.mjs
    6591b93e64bea48df5628f01f330eccb2d6e19e491106e4e7d727ab32c2f806c  vite.config.ts
    9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098  package-lock.json

J to K changed only src/scenes/donnie/built/{glasslane,man}.ts, src/shop/system.ts and tools/lib/mixer.mjs. No inventory generation, inventory commands or additional tests in this check.
