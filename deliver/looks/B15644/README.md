# AW · Private player package verification

The clean checkout at 525ae34f190d14f99b693bdf905e750771befa46, tree 71519e93ba3ac471566c4e331493ebbf2a15579a, passed one [typecheck](types.log), one [player build](build.log) with its single stock lobby capture, and one [static audit](static.log). Nothing was deployed. These checks do not measure gameplay, network loading or guest behavior.

[Setup](setup.log) used tracked sparse inputs, an externally verified reference copy and offline npm ci with scripts disabled. Free space exceeded 5 GiB at every gate. Setup through [final verification](final.log) took 57 s. Command wall times were 9.023 s for npm run typecheck, 23.546 s for npm run build:play and 1.705 s for the static audit. None was retried.

| Check | Actual bytes | Limit |
| --- | ---: | ---: |
| All 128 files | 143,866,246 | 400,000,000 |
| Largest file | 8,276,780 | 10,000,000 |
| Index and initial code | 7,450,702 | 25,000,000 |

The [audit](audit.mjs) used the tested checkout's siteHash, distOfTree and embeddedMembers helpers. It ran externally beside AW with AW as working directory. The earlier audit changed only in its checkout path and expected commit. The stamp, pack and lobby commit, relative entry files, embedded audio bytes, face records, baked and audio manifests, portraits and rough head files all passed. All 3,897 public inputs were accounted for, including 35 recording-only omissions. There were 3,162 audio/timing and 658 face members.

The [inventory](site.tsv) lists path, byte count and SHA-256 for each file. The [package record](player.json) gives the sorted site hash over each path, newline and file bytes, plus source and asset hashes. All digests below are SHA-256.

| Item | Digest |
| --- | --- |
| Site | 744bf0c20c6aa02cd433dbba097db3573816b8e948771e972ebdbc97d869c4e4 |
| Inventory | 4c281861438ea0f4cdfb51a437d7089cd316c8ffbbdcb324852bb2b44a234035 |
| src/main.ts | 48a25289ac7357f66c9ade9ebe2d66a8338f727afca8ef4fcd62b27ac40309da |
| Source index.html | 45e795ed1ad35c15ce362ed8548267fb4220c263e028a8ac2ff449a7be0c8dd4 |
| Built index.html | 74bc71b9c7bca27c98f1631f7a4c8d73cfda182300d226f45af50700607598c3 |
| assets/index-XelFDx3t.js | 6c0333317c277a4f0c2612cfbf3d1e4f2e4275236b38bc29a73bd1f030501bac |
| lobby-still.png | 2a49ac3b43c06898a90ed1991a9e4e429263ebd7b50d0d196438b59d3a602394 |
| packs/manifest.json | 3f25d16cffa3764e12c71d12c00ee183e93d234dedaf47fe85b356568a7824e5 |
