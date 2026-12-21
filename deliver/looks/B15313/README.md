# W · Static player preflight

MEASURED December 20, 2026, Mountain Time. Local package only. The stock player retained live graphics and both audio sets, not the 35 recording-only files. No network deployment or test of a public address, embedded wrapper or physical headset.

## Source and checks

At 8:14 PM, independent shallow blob-filtered clone of lead/join-b15310, 8396e3e267a1199b3ebc22afecf5b8cfd79ddcf4, tree f0aa772caeac320ad5501a59163a73725e9ea132. Sparse cone: audio/music config kit parts pipeline/blender/donnie pipeline/blender/sal pipeline/blender/vince pipeline/heads/vince public references/approved script scripts sound src tests tools. Initial branch creation from no-checkout left the index empty, so the initial directory copy could not start. Job 66497 materialized HEAD with git read-tree -mu HEAD. Verified approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, then cp -a of the directory into out/work/B15313/approved. All 15 SHA-256 checks passed on that copy. VRPOKER_REFERENCE_COPY set to its absolute path. Clean checkout and absent out/work/play. Node 20.20.2, npm 10.8.2.

Job 29229, exit 0. Disk free before each launch in KiB, minimum required 5,242,880:

1. 8:14:29 PM, 6,392,548: `timeout 90 npm ci`, [123 packages added](ci.log).
2. 8:14:35 PM, 6,034,704: `timeout 120 npm run build:play`, [29.1 s](build.log), [build report](build.json), [clean stamp](dist.stamp.json). Embedded, lobby still, changes empty. index.html SHA-256 7213edbd004a5eba45998441ad64abc4a48109a3809327e7a1cdd9cad990232f.
3. 8:15:06–26 PM, 5,885,940: `timeout 120 npm run hostcheck -- --strict --skip-build --dist out/work/play/site --record out/work/B15313/hostcheck.json`, [14/14 passed](hostcheck.log). The [host record](hostcheck.json) says cleanBuild false because this checked the existing site. Zero outside or missing requests. Largest packs/audio-12.59ccbcad.bin 8,276,780 B. First load 29 files 7,434,270 B in 0.6 s; ready 100 files 70,499,297 B in 9.2 s. Top-level local XR permission only.

Type gate in parallel: `timeout 90 npm run typecheck`. Job 44334 at 8:14:45 PM, 5,886,060 KiB, [failed](typecheck.log) on missing pipeline imports and related type diagnostics. Materialized four additional pinned files, each absent on disk, using git checkout --ignore-skip-worktree-bits HEAD -- followed by the exact paths. Each blob matched the prior U input and W HEAD, then git hash-object. No source edits. Job 10020, 8:15:19–30 PM, 5,884,000 KiB, [exit 0](typecheck2.log). No other typecheck or repeat build.

| Dependency | Git blob |
| --- | --- |
| pipeline/blender/room/room.layout.json | 8e6d4d98bfae5be2b2a60a354c0cc70966b40ea1 |
| pipeline/faces/lips_gap.ts | 90fda2693b58345af183abd21e79bc735890ee65 |
| pipeline/look/bench/hands_tools/card_fit.ts | 4c7ca4034c88b34198bdd877dafa6f9822f23339 |
| pipeline/look/bench/hands_tools/hold_fit.ts | 8489ea483f587bc0cdcbef935a6084ff887ad6a5 |

## Byte identity

Job 24850, exit 0 at 8:15:33 PM. Only out/work/play/site: 127 regular files, 143,849,136 B, no symlinks. Stock [siteHash](siteHash.json) d8ff1385afb38f9f131339fa5afbc0924df5259b8eb655f83bd5b844025e5243. [C-sorted TSV](site.tsv) SHA-256 ad9cc909d4906e479fa86e4ea42e9092f7018da7c2599fbb11e96eb8afcc914d.

Private local archive only. From out/work/B15313: `tar --format=gnu --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner -cf W.tar -C ../play/site .`. 143,964,160 B, SHA-256 ee85b921f3233bda709379331963f743f6e872c7dc06e53010ac3af735cdc82a. Independently read tar headers and hashed member contents in memory, matching every path, size and SHA-256 to the TSV, no extras. Free after archive 5,745,288 KiB. Archive reproducibility here refers to packing these exact bytes, not a second build.
