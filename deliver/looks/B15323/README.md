# X · Embedded player receipt

MEASURED Dec 20, 2026, MT, local only. Source lead/join-b15322 at 39a6153eb82cbdbd89e0dfbcfd0e8b23f7c702eb, tree b43211cc19dd5d9dfa30b6544a0f7c2d03e57933. Clean, new output. No deployment, signed-out live check, wrapper test or physical headset. The page title is VR Poker. X is the operator label, not an extra badge added to the player.

## Provenance

Job 13954 began 8:20:16 PM, shallow filtered no-checkout, new agent/x-package-b15323, sparse cone as B15313: audio/music config kit parts pipeline/blender/donnie pipeline/blender/sal pipeline/blender/vince pipeline/heads/vince public references/approved script scripts sound src tests tools. Materialized with git read-tree -mu HEAD. Approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 copied intact outside checkout. All 15 SHA-256 checks on copy and its external out/approved-X duplicate passed; VRPOKER_REFERENCE_COPY pointed at the latter ([checks](refs.log)). Four missing dependency paths checked out directly from HEAD before install, each git hash-object verified against its X blob, identical to B15313:

| Path | Git blob |
|---|---|
| pipeline/blender/room/room.layout.json | 8e6d4d98bfae5be2b2a60a354c0cc70966b40ea1 |
| pipeline/faces/lips_gap.ts | 90fda2693b58345af183abd21e79bc735890ee65 |
| pipeline/look/bench/hands_tools/card_fit.ts | 4c7ca4034c88b34198bdd877dafa6f9822f23339 |
| pipeline/look/bench/hands_tools/hold_fit.ts | 8489ea483f587bc0cdcbef935a6084ff887ad6a5 |

Node 20.20.2, npm 10.8.2. One invocation each, all exit 0. Disk minimum 5,242,880 KiB.

| Time PM | Job | Free KiB before | Action |
|---|---|---:|---|
| 8:20:47–53 | 18944 | 17,117,068 | [npm ci](ci.log) |
| 8:20:54–8:21:08 | 29063 | 16,667,548 | [npm run typecheck](typecheck.log), tsc --noEmit |
| 8:20:55–8:21:21 | 54504 | 16,667,544 | [npm run build:play](build.log), [report](build.json), [clean embedded stamp](dist.stamp.json) |
| 8:21:23–41 | 12779 | 16,518,908 | [npm run hostcheck -- --strict --skip-build --dist out/work/play/site --record out/work/B15323/hostcheck.json](hostcheck.log), [record](hostcheck.json) |

Hostcheck 14/14 on the existing site (cleanBuild false by design). No build or host warnings. First load 29 files, 7,436,535 B in 0.5 s; ready 100 files, 70,501,562 B in 8.6 s. Zero missing or outside requests. Local top-page XR policy only. Largest packs/audio-12.59ccbcad.bin 8,276,780 B. Both decoder probes and both sets present: 946 Opus, 946 MP3 and 1,270 timing files, all 3,162 accounted for by build. Host sound check counts 1,890 sound paths excluding probes and timing. Five music credits checked. Live graphics only; 35 recording-only files omitted.

## Byte identity

Only out/work/play/site, [127 files, 143,851,401 B](siteHash.json). Stock siteHash ad153a10ff267a26ba8763d9c042d303bc8160cabff484cb71ab7f5fcf96a266. [Sorted TSV](site.tsv) SHA-256 8f65df5299f037418c3605d81b38d52ad0123eb2dc9cbdeb50a586bf9f220e9a. index.html SHA-256 95a3d29903d764e6836146de9d7ffa16a914e9b64ee8d9981920340158bda902, module assets/index-DOhp9tGU.js, packs/manifest.json commit 39a6153, service worker cache vr-poker-39a6153. B15313 W at 8396e3e had assets/index-DD0rKZJC.js and 143,849,136 B. X is 2,265 B larger with the same file count.

Private local archive only, from out/work/B15323: tar --format=gnu --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner -cf X.tar -C ../play/site . Size 143,974,400 B, SHA-256 aa8bf0ae7804ed14d00f89c59e5286d4eed45342bb73a2e1d8a51553b5eebca0. Normalized owner, group and time intentionally differ from disk. Independent tar member reader matched all 127 names, byte counts and SHA-256 digests to the TSV. No archive or site files tracked.
