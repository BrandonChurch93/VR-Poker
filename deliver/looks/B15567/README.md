# AO · Sealed player · 20 Dec 2026 MT

Build 1, lead/join-b15570 bf79570a144b75794b56ea67696b80897fc82e8c, tree 1e1e4a47874812215cf80facf782cf42db6fa470, public 9b3d275849ff1fefce3391349e7805eee86095b0. Local build and static checks only. No upload of runtime bytes, hostcheck, guest play or shader certification.

## Clean run

[Sparse detached checkout](checkout.log) included all tracked src, tools, tests and public. No original reference checkout. External whole copy verified against tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 (16/16 blobs, 15/15 digests) before each gate. Node 20.20.2, npm 10.8.2. Lock blob 311fe9aedbe1735f976057892739a223459a5644. Clean status before each gate and during audit.

- [npm ci --no-audit --no-fund](ci.log): 123 packages, 7.673 s, exit 0.
- [npm run typecheck](types.log): 17.792 s, exit 0.
- [npm run build:play](build.log): 21:53:57–21:54:37 MT, 38.739 s, exit 0. Free space 13,949,000 KiB before build and 13,800,344 KiB at audit.

## Release fingerprint

[Stamped build](dist.stamp.json) · [Build output list](build.json) · [Pin](player.json) · [Sorted inventory](site.tsv). Each inventory line is relative path, byte length, lowercase SHA-256 separated by tabs, terminated by LF. Hashes below are SHA-256.

- 128 regular files, 143,861,159 bytes of 400,000,000. Largest 8,276,780 of 10,000,000. HTML plus direct code 7,445,864 of 25,000,000; not browser transfer measurements.
- siteHash (sorted path, LF, file bytes per member): eaa1fc88febc9904b1e220b52f4fff43286747ac28d868a5b250ea1a4a2a9590
- site.tsv: f3799543e9e7ed756aac520904182b000f3de7b23bcc61d66cae227138b840a1
- index.html: b30e90630a1049047f2f4d01fbe5d152cd178727578c8b382c01f73410886c6d
- assets/index-DMeNPjNo.js (1,014,645 bytes): 3813f68b25f1c84086c2f34c6aade5f3bdc5fc5510a119efb402a3ea3afe1821
- packs/manifest.json: a533c9b3accb5c21c12c00de91ab8281ccb4373e30be14177ee8c95bae491fcf

The external audit helper initially failed to parse copied line numbers. Correcting only that helper allowed the full audit against the same unchanged build. Independent site digest matched stock siteHash, unchanged on recheck. Build paths, sizes, local HTML targets, stamp, lobby image digest, pack and worker revisions checked. All 3,897 public files accounted for: 43 unchanged direct, two transformed manifests, 3,817 pack-only and 35 recording-only omissions. All 3,820 members checked including three also direct: 3,162 audio/timing regions byte matched, 658 face records including index matched parsed source. Verified live-tier baked list, audio manifest without production notes, three 512×512 portraits, three rough Tripo heads and six film-source digests. Static path and byte-pattern checks found no tested development, private URL, workspace or credential patterns; not an exhaustive guarantee.
