# AG · Stock shaders and private player, 20 Dec 2026 MT

Clean before and after both jobs: b76266d0e0f7c9e1aca1bae0874e3f1ea79e6ae9, tree 1f34f68f88d228af6add8cd7377660cedb902945, public tree 9b3d275849ff1fefce3391349e7805eee86095b0. Filtered checkout, matching package and lock, installed dependency files hardlinked with independent cache directories. No references checkout; subtree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 matches the external copy. [15/15 before shaders](refs-shader.log), [15/15 before build](refs-play.log).

## Shader check

First AG invocation, job 32301, 21:18:12–21:21:51, 6,153,356 → 6,143,580 KiB free. Unchanged tests/room.shaders.test.ts blob 2fb2084325d3d290102f5b715d45ab35b1020eef. [Verbose transcript](shader.log): exit 0, 2/2 in 216.47 s. The inlineDynamicImports warning remains. Two sequential 320×180 browsers.

| Tier | Compiled / linked | Shader / console shader / GL errors | Wall RGB | Print slots | Picture / share / drawn | Seconds |
|---|---|---|---|---:|---|---:|
| Rough | 142 / 71 | 0 / 0 / 0 | 117,84,60 | 6 | true / 1 / 1 | 30.980 |
| Film | 216 / 108 | 0 / 0 / 0 | 116,83,59 | 6 | true / 1 / 1 | 178.830 |

At 21:18:30 the [temporary shader pages](shader-site.sha256) matched siteHash 3eebfc1926de41ac2ef25d090f4ab353e56ea8f42a4a77570a9e470f9bc5ed19, 4 files totaling 7,052,996 B. No duplicate retained.

## Embedded player

First AG play job 15500, 21:22:00–21:22:22, 6,143,580 → 5,994,988 KiB free. Fresh out/work/play/site. Exit 0 in 21.07 s; [stock log](build.log), [inventory](build.json), [clean stamp](dist.stamp.json), [pin](player.json) and [path, size, SHA-256 TSV](site.tsv). No typecheck, hostcheck, paid work or deployment.

- 128 regular files, 143,858,620 B. siteHash ba1737b5848ab33ed0b3d703f67f1fb68fcb15162a605b6bc4417ff437ba23dc. Inventory SHA-256 4d0788284a0edc01877c6221e7d93a376a804fc1a99f463573a650fb1a3de7ba.
- All paths and sizes match; no symlinks. 3,820 embedded members checked, 3,162 named sounds. Largest member 8,276,780 B, first code 7,443,325 B. Local entry references present. Lobby PNG matches metadata, worker and pack manifest identify b76266d.
- index.html 6b55c9e93afffaf85bd85d54596be041938feb75b4478bcdd69c770e7e0adc9a; assets/index-CMvfoEU2.js c9ce3c015943d6be0e7c53c1d2db3eb936dfd779f5823d69221a42dafb20ab00; packs/manifest.json e79134fde18c5321db3a9144313fc5cbaa709073156e5d7e546e851ac8b382a4.

~~~sh
export VRPOKER_REFERENCE_COPY=/home/user/workspace/out/approved-AD TZ=America/Boise NO_COLOR=1
timeout 580s npm test -- tests/room.shaders.test.ts --no-cache --reporter=verbose
timeout 140s npm run build:play
~~~
