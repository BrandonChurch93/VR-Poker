# B15953 · Joined game Z: shader pass, two stale reports

MEASURED 21 Dec 2026, Mountain Time. Tested detached Z e504a80adae7f5f042acf8d2aa65b1cb0d00da66 tree a83d40e4ea593dff349a6a01c11d578a8140030f. Each command had empty git status --porcelain before and after. This test-only receipt was added afterwards. No retry, regeneration, product edit, paid call, media output or deployment on Z.

| Command | Start MT | Finish MT | Wall s | Estimate / kill s | Free bytes before | Exit |
|---|---|---|---:|---:|---:|---:|
| npm ci | 01:16:32.277 | 01:16:38.013 | 5.736 | 100 / 200 | 17849085952 | 0 |
| npm run sound:played -- --check | 01:16:38.178 | 01:16:39.795 | 1.617 | 10 / 20 | 17388769280 | 1 |
| npm run sound:played -- --shop-music --check | 01:16:39.886 | 01:16:42.303 | 2.417 | 10 / 20 | 17388756992 | 1 |
| npm test -- tests/room.shaders.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose | 01:16:42.385 | 01:20:27.047 | 224.662 | 270 / 540 | 17388744704 | 0 |

External timeout used SIGKILL. Timings are differences of recorded ISO timestamps, not the wrapper’s invalid arithmetic field (discarded). 16528457728 free bytes after shader. Both inventory checks found a byte mismatch, not an invalid plan or missing road. The checked-in inventories still cite src/shop/engine.ts:2062 for addSound, now line 2076. Neither check establishes audibility.

The mandatory stock WebGL2 run passed rough and film. It checks selected views and developed prints in local software rendering, not all materials, a guest session, visual sign-off or a physical headset. No shader selection or text change identified from the prior X run. The deprecation warning is preserved below.

## Inputs

Fresh shallow blob-filtered sparse checkout. Complete src, public, tools, kit, config, script, sound, parts, TS tests, Vite and imported pipeline/format data. Node 20.20.2, npm 10.8.2, Playwright Chromium build 1255. All nine declared versions matched the lock and installed packages. No prior node_modules. Guard: 5368709120 bytes minimum. One rendering process at a time.

No original reference checked out. An explicit bulk Git object request failed with bad revision; Git lazy object reads succeeded. An invalid dd exclusive option failed before copying; conv=excl succeeded. The separate ignored out/work/B15953 copy matched all 16 Git blob IDs and 15 manifest digests, including the 14 configured pictures. VRPOKER_REFERENCE_COPY pointed only to that copy.

SHA-256 from this machine:

~~~text
862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83  out/work/B15953/MANIFEST.sha256
9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098  package-lock.json
6fec479f89811a1ed9ad96a4e149baae8b1b90e97b047166c49546d8db053367  package.json
8d3a497fcef639116215e996905de6ac1c41d6b06126a00e573ada15528fea3a  tests/room.shaders.test.ts
abd8b254df950e791e2830d5fbbd0af87b527c1761d63ad63ccea83dac09f8d0  tests/shop.printpicture.rows.ts
8d7535eff931569be96a774c69d1b7146291a4d00a0c329ff05f73894c3c77b7  src/sound/PLAYED-SHOP-MUSIC.md
7ab7ddb66a1fcc65049bd263678a3cc3a1000baba37a2b64aa910c471b581b39  src/sound/PLAYED.md
cdf5299ffba7632173b12d8060b66f7c1a7dedbc1896eed484c842b9ee6018f1  src/sound/testing/played.mjs
c7a23372bbc61f3aa77ff5ca9f0bd6649d0e4a4898ce6cf92b51740202c341c3  src/sound/testing/playedshop.mjs
9f6aaaa607e2652fdfa5e34de28547a53a1bf981e510f4e4382cd352bbb9bb4d  src/sound/testing/shophooks.mjs
9123e513498654e1f75c458b4418ac1ba88995f3d2e772a1540bb7d30dbba709  install.log
7708ed1bc0e0625c2836b8c08ddb19e00a9d4b70b0650e1202421183681b4cd1  primary.log
4e7d8c51417613ab325c498281cec2441242f77309e9953e344458897e87e415  shader.log
00c6da6d9b33ea0e66ef7029fa3adf351574207b00ee9a92ee9e216fae11eeb7  shop.log
~~~

## Console

Raw logs hashed above; ANSI colors removed and checkout path replaced by <Z> below.

### install.log

~~~text

> vr-poker@0.0.0 prepare
> git config core.hooksPath tools/hooks 2>/dev/null || true


added 123 packages, and audited 124 packages in 6s

23 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
~~~

### primary.log

~~~text

> vr-poker@0.0.0 sound:played
> node src/sound/testing/played.mjs --check

sound:played: src/sound/PLAYED.md is NOT what the tool writes now. Run npm run sound:played.
~~~

### shop.log

~~~text

> vr-poker@0.0.0 sound:played
> node src/sound/testing/played.mjs --shop-music --check

sound:played --shop-music: src/sound/PLAYED-SHOP-MUSIC.md is NOT what the tool writes now. Run npm run sound:played -- --shop-music.
~~~

### shader.log

~~~text

> vr-poker@0.0.0 test
> vitest run tests/room.shaders.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose


 RUN  v4.1.12 <Z>

stdout | tests/room.shaders.test.ts
THE LIST READ (772 items, from public/audio/manifest.json on disk): 635 of 657 lines last their voice files' lengths, as on the page in a capture; word times of 635 lines handed to the captions, 597 kept.

[warn] `inlineDynamicImports` option is deprecated, please use `codeSplitting: false` instead.
stdout | tests/room.shaders.test.ts > room WebGL2 shader compile and link check (M178) > compiles and links every rough room program with walls and a developed photo drawn
[room.shaders] tier=rough compiled=142 linked=71 shaderErrors=0 consoleShaderErrors=0 wallRgb=[117,84,60] night.later printSlots=6 glErrors=0 developed=[{"row":"print_1","thing":"made.1","picture":true,"share":1,"drawn":1}]

 ✓  browser  tests/room.shaders.test.ts > room WebGL2 shader compile and link check (M178) > compiles and links every rough room program with walls and a developed photo drawn 30752ms
stdout | tests/room.shaders.test.ts > room WebGL2 shader compile and link check (M178) > compiles and links every film room program with walls and a developed photo drawn
[room.shaders] tier=film compiled=216 linked=108 shaderErrors=0 consoleShaderErrors=0 wallRgb=[116,83,59] night.later printSlots=6 glErrors=0 developed=[{"row":"print_1","thing":"made.1","picture":true,"share":1,"drawn":1}]

 ✓  browser  tests/room.shaders.test.ts > room WebGL2 shader compile and link check (M178) > compiles and links every film room program with walls and a developed photo drawn 183345ms

 Test Files  1 passed (1)
      Tests  2 passed (2)
   Start at  01:16:44
   Duration  222.35s (transform 4.71s, setup 0ms, import 8.09s, tests 214.10s, environment 0ms)

~~~
