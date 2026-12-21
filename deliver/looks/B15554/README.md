# B15554 · AN room shader check

Passed both stock cases in one invocation on clean AN `a8a913b2f693fa6457d2bd72a0e411378548e47a`, tree `baabb24cc7c7e5684c5ca352032ab8f7f0c2368a`. Job 61859, December 20, 2026 Mountain time, 21:47:55.206–21:51:31.141. Exit 0; Vitest 4.1.12 duration 213.47 s, elapsed 215.935 s, estimate/cap 290/580 s. [Original combined output](shader.log), 1,822 bytes, SHA-256 `2d1e55c2207a80f708ef12f4ba02594787de411b8ce0f977c5b610e9bfbd09c5`. The inlineDynamicImports deprecation is not a shader error.

| Tier | Compiles / links | Shader / console shader / GL errors | Back wall RGB | Print slots | Picture / share / drawn | Seconds |
|---|---:|---:|---|---:|---|---:|
| Rough | 142 / 71 | 0 / 0 / 0 | 117,84,60 | 6 | true / 1 / 1 | 31.851 |
| Film | 216 / 108 | 0 / 0 / 0 | 116,83,59 | 6 | true / 1 / 1 | 175.130 |

These are the original two sequential 320×180 SwiftShader browser cases, preset night.later, stock internal timeouts 180/360 s. Addendum 015 §2.3 only; not the separate film still, a play build, a deployment or a headset test. Working tree clean afterward. No surviving browser observed.

~~~sh
VRPOKER_REFERENCE_COPY=$(realpath ../out/approved-AN-b15554) TZ=America/Boise NO_COLOR=1 timeout 580s npm test -- tests/room.shaders.test.ts --no-cache --reporter=verbose
~~~

## Preflight

Started 21:47:07.263. A metadata listing ended on SIGPIPE from head before worktree creation; no test or build. The fresh detached sparse checkout included all public (3,897 files, tree `9b3d275849ff1fefce3391349e7805eee86095b0`), tools (802 files), src (678 files), parts and the imported pipeline data. Static relative-import walk from Vite, the two HTML scripts and the shader test found 533 files with no unresolved literal relative imports. All 123 installed packages matched their lock versions and integrity entries in the isolated copy. No previous site, dist or Vite cache. Idle CPU 99% on the final one-second sample, no competing browser. Disk free 9,421,561,856 bytes at launch and 9,407,422,464 bytes after.

Entire external reference copy verified against tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798`, all 16 objects, 15/15 manifest hashes, 14 configured pictures. Manifest SHA-256 `862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83`. The test and these direct helpers matched AC:

~~~text
2fb2084325d3d290102f5b715d45ab35b1020eef  tests/room.shaders.test.ts
d9042c502568852280612d170129eb712469689f  tests/shop.printpicture.rows.ts
923214a77e4f3a4657b183b7e4d2e0b6b7cfec47  tools/lib/browser.mjs
e0b712bcf6494f879366f1f7ba9069d2a3843c00  tools/lib/frozen.mjs
92727181c80d9f9d0bde933cefc996639f660002  tools/lib/page.mjs
2a1c7ca0444e4dab749141f51def9b11af460bfb  tools/lib/paths.mjs
8cdf11a36046fcaa100e5a586617198397903e25  tools/lib/facts.mjs
ebad8376b1d3f184b1125024990e9020f045569e  tools/lib/reference-setup.mjs
dc501b7e7f4ca71ff0f37b90c227fcc60109e41d  tools/lib/package-version.mjs
dc334f17473b514384bbd27a3f9aa7b4c8f76c41  vite.config.ts
841b22884a039c2b6c726156057367c02434f6a5  package.json
311fe9aedbe1735f976057892739a223459a5644  package-lock.json
~~~

## Frozen worker

At 21:48:13 the temporary worker directory `p13359.Ucmuze` and retained local copy both returned stock siteHash `316e7db170592b9b32af833a4129fd9a0e504428d98b5fd05f074a7296eae8ec`, 4 files, 7,054,770 bytes. The helper serves public separately. Only the member hashes, not the bundle, are included here.

~~~text
48b0131b57f7cf52fa909ee3b745c35c3bfafc7b9db7aadaeb58bab9192c8b8c  index.html
9aab5a281f3428d882e67d9a945930822380f5b28ad00f5fbf79e21dadee375f  assets/Lekton-Bold-C1Wa-41i.ttf
28f82c8a7943cb8e9d599f8554da1d4fc75dbcf69b9885ad6c0611d20c6946c5  assets/PermanentMarker-Regular-DnjE0ONq.ttf
ae488c567ad3d2ee3a728104669349e9ee0a27eaee1ae1292da68ae83dc50e4a  assets/index-DPRbvFr-.js
~~~
