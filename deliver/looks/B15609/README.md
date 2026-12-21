# B15609 · AR room shader check

Both stock cases passed on the first invocation. Job 55991 on clean detached lead/join-b15608, commit `c6e03ffa0d1ad399bfaf73f7bd17194cf9dc9d1e`, tree `950f40d95d69056e3634bb3acf1be38b11b875c0`. December 20, 2026, 22:13:38.199–22:17:23.453 Mountain time, exit 0. Elapsed 225.254 s, Vitest 4.1.12 duration 222.87 s, estimate/cap 290/580 s. One worker, no retry.

| Tier | Compiles / links | Shader / console shader / GL errors | Wall RGB | Slots | Picture / share / drawn | Seconds |
|---|---:|---:|---|---:|---|---:|
| Rough | 142 / 71 | 0 / 0 / 0 | 117,84,60 | 6 | true / 1 / 1 | 33.214 |
| Film | 216 / 108 | 0 / 0 / 0 | 116,83,59 | 6 | true / 1 / 1 | 182.953 |

[Combined output](shader.log) unedited, 1,847 bytes, SHA-256 `c67ae4f78b6ac4d35cf5719e6d024c9a5e36837944083b1c02ab1ee4981a07db`. The inlineDynamicImports warning is a deprecation. Sequential 320×180 SwiftShader cases on night.later with original 180/360 s timeouts. Only the shader check of addendum 015 §2.3, not a separate film still, play build, deployment or headset result.

~~~sh
VRPOKER_REFERENCE_COPY=$(realpath ../out/approved-AQ-b15595) TZ=America/Boise NO_COLOR=1 timeout 580s npm test -- tests/room.shaders.test.ts --no-cache --reporter=verbose --maxWorkers=1 --retry=0
~~~

## Preflight

Started 22:13:14.154 MT, 24.045 s before launch, estimate/cap 90/180 s. Sparse checkout included public (3,897 files, tree `9b3d275849ff1fefce3391349e7805eee86095b0`), tools (802), src (678) and imported inputs. Checked 123 installed packages and a 533-file literal relative-import walk. The previously verified external AQ directory matched the AR reference tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798`, 16/16 objects, 15/15 manifest hashes. The invocation used only that external copy.

Free space at launch 5,895,737,344 bytes and after 5,880,696,832, above 5 GiB. No competing renderer seen, CPU 99% idle before launch. Working tree clean before and after. No surviving browser observed. Only src/copy.ts, src/main.ts, src/shop/system.ts, tests/B15596/reservation.test.ts and tests/hands.night-key-cycle.test.ts differed from AQ c6e277ac2. Unchanged input blobs:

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

At 22:13:54 MT the temporary worker directory `p22371.lYCwdp` and retained local copy matched siteHash `72b18e855eda15332161022d94ff3ce97e851b8eac39ac8371faea99a584d9ad`, 4 files, 7,058,193 bytes. Public is served separately. Only member hashes, not the bundle, are included here:

~~~text
2fef431002a48a7c2aa302486273c8b0740a4b0bcf7898edf05dfada495cf5a3  index.html
9aab5a281f3428d882e67d9a945930822380f5b28ad00f5fbf79e21dadee375f  assets/Lekton-Bold-C1Wa-41i.ttf
28f82c8a7943cb8e9d599f8554da1d4fc75dbcf69b9885ad6c0611d20c6946c5  assets/PermanentMarker-Regular-DnjE0ONq.ttf
08d0a32903ff0e2109d0b8f3a7f4a3f65f785b36523fe93a74809be02cf15dbe  assets/index-CVX0hBoD.js
~~~
