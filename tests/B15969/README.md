# B15969 · Joined J room shaders

2/2 passed on the one authorized candidate start, exit 0. Detached [J 0df5bb02224f0ceb82410a564d7eed6f2e5b9648](https://github.com/BrandonChurch93/VR-Poker/commit/0df5bb02224f0ceb82410a564d7eed6f2e5b9648), tree 0b3255a5d5612a365140adafb3733f6224f16dec, branch lead/join-b15968. Empty git status --porcelain before and after. Receipt added afterwards only.

    npm test -- tests/room.shaders.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose

December 21 2026 MT, 01:30:55.662945 to 01:34:30.053515, wall 214.391 s. Estimate 270 s, dedicated session verified PGID 13147, group SIGKILL deadline 540 s. Group gone without intervention. Free bytes 14677024768 before, 14669475840 after, minimum 5368709120. Serial. NO_COLOR=1. [Console](./shader.txt) with root redacted, ISO times in UTC. Original external log SHA256 2854e69e97b8c59d83646a1c5dd0549d9da86f0babfc1cc831b59a78d70f39d1.

| Tier | Seconds | Compiled / linked | Wall RGB | Shader / console shader / GL errors |
| --- | ---: | ---: | --- | --- |
| rough | 29.360 | 142 / 71 | 117,84,60 | 0 / 0 / 0 |
| film | 176.230 | 216 / 108 | 116,83,59 | 0 / 0 / 0 |

Both had six slots, night.later print_1 made.1 picture true, share 1, drawn 1. This covers the stock selected room programs and camera print, not whole-night behavior or display quality. Deprecation warning preserved.

## Inputs and static checks

Shallow sparse checkout with full src, public, tools, config, script, kit, sound, parts, top-level TS tests and required metadata. Independent copy of the prior locked dependency install, preserving permissions without .vite or .vite-temp; Node 20.20.2, npm 10.8.2. All nine installed versions match lock and declarations. No protected originals checked out. Independent Git blob copies under out/work/B15969 matched 16 object IDs and 15 manifest SHA256 checks; VRPOKER_REFERENCE_COPY pointed only there.

Compared with Z e504a80adae7f5f042acf8d2aa65b1cb0d00da66: unchanged shader test, print helper, frozen and browser helpers, package, lock, Vite config and public assets. SHA256:

    8d3a497fcef639116215e996905de6ac1c41d6b06126a00e573ada15528fea3a  tests/room.shaders.test.ts
    abd8b254df950e791e2830d5fbbd0af87b527c1761d63ad63ccea83dac09f8d0  tests/shop.printpicture.rows.ts
    1fddae1e3743eea6e8d51c59c2c052615ebad6818bc6e9a84d036ffbb7409886  tools/lib/frozen.mjs
    1006308b9b97fe54bc02cece5922388be97578c5b9e9c552f66bccc802a24387  tools/lib/browser.mjs
    6591b93e64bea48df5628f01f330eccb2d6e19e491106e4e7d727ab32c2f806c  vite.config.ts
    9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098  package-lock.json

C e5bfc791593ec88c03d1420a3e55dfc994cd6743 → J only src/shop/hears.ts and src/sound/player.ts changed. All cited lines in those files equal C at the same positions: hears 84, 294, 1646, 2166, 2190, 2191, 2192, 2194, 2196, 2221; player 44, 191. Both checked-in reports byte identical to C. Static comparison only, no generation, verification command, inventory tests or other gate.

    a3a0a57b6bd2cc905683f431bef4df7b9902aa7859b8a6c384f92e6af3146ebe  src/sound/PLAYED.md
    14d10460137a908b8eb447515c541fd6d76c01e545aa65269134329773096e81  src/sound/PLAYED-SHOP-MUSIC.md
