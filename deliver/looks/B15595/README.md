# B15595 · AQ room shader check

Both stock cases passed on the first invocation. Exact clean AQ `c6e277ac2f0ae7e401d3239bec64d5bab8d86732`, tree `7cd0eaf60f7c9d6e40dcbc72d71c73601e602fed`, descended from AP. Job 46722 ran from 22:05:29.928 through 22:09:07.596 Mountain time on December 20, 2026. Exit 0. Vitest 4.1.12 reported 215.24 s; elapsed 217.668 s, estimate/cap 290/580 s.

| Tier | Compiles / links | Shader / console shader / GL errors | Back wall RGB | Print slots | Picture / share / drawn | Seconds |
|---|---:|---:|---|---:|---|---:|
| Rough | 142 / 71 | 0 / 0 / 0 | 117,84,60 | 6 | true / 1 / 1 | 30.097 |
| Film | 216 / 108 | 0 / 0 / 0 | 116,83,59 | 6 | true / 1 / 1 | 178.262 |

[Combined output](shader.log), unedited, 1,822 bytes, SHA-256 `5a7a1a438804e4ca468fff493d5936dc937b6a8a2f2b2a887868c6f1fe66ef5e`. The inlineDynamicImports deprecation is not a shader error. Sequential 320×180 SwiftShader cases on night.later, original 180/360 s timeouts. Only the shader check of addendum 015 §2.3; no separate film still, play build, deployment or headset result.

~~~sh
VRPOKER_REFERENCE_COPY=$(realpath ../out/approved-AQ-b15595) TZ=America/Boise NO_COLOR=1 timeout 580s npm test -- tests/room.shaders.test.ts --no-cache --reporter=verbose
~~~

## Preflight

Started 22:04:59.062 MT, estimate/cap 90/180 s. Fresh detached sparse checkout with all public (3,897 files, tree `9b3d275849ff1fefce3391349e7805eee86095b0`), tools (802 files), src (678 files), parts and imported pipeline inputs. Static walk of literal relative imports from Vite, both HTML scripts and the shader test reached 533 files with nothing unresolved. The installed TypeScript did not expose preProcessFile, so the walk used text inspection, excluding an example import in a comment. No shader job started in preflight. All 123 packages in the isolated copy matched installed versions and lock entries. No previous site, dist or Vite cache. No competing renderer observed; CPU 99% idle on the final one-second sample. Disk free 7,165,808,640 bytes at launch and 7,151,665,152 bytes after. Working tree clean before and after, no surviving browser observed.

The entire external reference copy matched tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798`, all 16 objects, 15/15 manifest hashes, 14 configured pictures. Manifest SHA-256 `862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83`. Only src/talk/adapter.ts, src/talk/engine.ts and tests/B15583/obsolete-turn.test.ts differed from AP. These inputs matched AP:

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

At 22:06:03 MT the temporary worker directory `p18751.foipQ4` and retained local copy both returned stock siteHash `fa515b8f0560454556389a2a48b8dc149cf99951be3597546011b78588cd9c81`, 4 files, 7,056,790 bytes. Public is served separately. Only member hashes, not a bundle, are included here.

~~~text
aca44a153edb668c2dc117b8d7a8047fd60198045d00fe0e791e2078095b908e  index.html
9aab5a281f3428d882e67d9a945930822380f5b28ad00f5fbf79e21dadee375f  assets/Lekton-Bold-C1Wa-41i.ttf
28f82c8a7943cb8e9d599f8554da1d4fc75dbcf69b9885ad6c0611d20c6946c5  assets/PermanentMarker-Regular-DnjE0ONq.ttf
4ec2cb4135ba9d1114eb64d33e080263e5dc30bb14667b747198e1d98d551817  assets/index-DQQK3W3m.js
~~~
