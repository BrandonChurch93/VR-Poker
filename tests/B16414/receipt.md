# B16414 — private candidate 52cfee6

Measured Dec 21 2026 MT. Both strict local checks passed 14/14. No transfer, upload, deployment, URL change, paid operation or live visit. Package and local startup evidence only; no claim about gameplay, headset, stale tabs or the separate combined tests.

## Input

agent/b16411-citations 52cfee69ec9ae9fd7a29951c972dccd6995f1fd0, tree b07681f74ff3212266ee8bc0087b20fbc99241ff. Sole parent 2c24449d87dc050e92740ab9cd98570817c023f0, tree 0b5f2e235618d67bae40889baaa997dd2091a7d7. Only PLAYED-SHOP-MUSIC.md and PLAYED.md changed in the child (5 and 84 replaced lines). [Exact source delta](source-delta.tsv) from B16407 input 425c62066ca650fdffbe55403197ea48ff7fbdd6: six sound sources, those two reports and two tests. No dependency, config, tool or public asset change.

[Setup](clean.log) 06:22:24–32 MT (4/8 min estimate/cutoff). Sparse checkout, verified canonical external copy manifest Git ID 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and all 15 hashes. Reused installed dependencies only after comparing package and lock. [Build and assembly](build.log) 06:22:42–06:23:18 (6/12 min); [proof](proof.log) 06:23:21–06:24:01 (4/8 min). Each phase once. Minimum proof gate free space 5,686,091,776 bytes; floor 5,368,709,120. Stock npm run build:play, 22.2 s. [Stamp](dist.stamp.json) clean, embedded, lobby capture enabled.

## Rollback and compatibility

Verified all 11 rollback hashes, matched the existing B16390 rollback byte for byte to the B16204 AI+X archive, and rechecked the B16407 archive. Before adding any files, compared both read-only expanded inputs B16407/old (166 files, 161,271,145 bytes) and B16407/X (128 files, 143,885,373 bytes) against all decompressed archive bytes and their inventories. Verified AI-over-X union. Checked shared immutable paths and each missing immutable path, prior size, digest and case uniqueness. Only exclusive copies to absent paths. Rechecked exact candidate-over-backup union and old immutable paths after assembly. No overwrite, divergent immutable name, symlink or case conflict.

[Origin delta](delta.tsv) and [81 unique addbacks](retained.tsv): 43 AI scripts, 35 additional X scripts and three X audio pack/index files, 23,150,634 bytes. Retained list byte-identical to B16407. All 3,162 contiguous audio slices (21 packs, 93,489,495 bytes) matched source files and Git blobs. Compact manifest matched source excluding record and listenFirst. Private members.tsv SHA-256 812378c7f070efec8bf4701ed10b7d1604c599b9b2726762ad62c7914c66220b.

[Package delta](package-delta.tsv) against rehashed B16407 stage: 162 identical, 46 removed, 46 added, four modified in place (index.html, lobby-still.json, packs/manifest.json, sw.js). Net +2,946 bytes. Index and worker point to assets/index-c5deAN1P.js (1,071,684 bytes; SHA-256 db5f7cee1a7fe8a578d951fc2a5a41a94a1b1b56cc4874c75293f99802786f75). Cache vr-poker-52cfee6.

## Local preflight and seal

Stock node tools/hostcheck.mjs --strict --skip-build --dist on each absolute path with separate --record files. Checked 3,817 pack-only entries plus face index and two direct probes. No outside or missing request. Both within 400 MB total, 10 MB per file and 25 MB first load. Ready is uncapped.

| Directory relative to /home/user/workspace | Files | Bytes | Largest bytes | First load | Ready |
|---|---:|---:|---:|---:|---:|
| [rel414/out/work/play/site](pristine-host.json) | 131 | 143,943,954 | 8,276,780 | 32 / 7,524,522 B / 0.474 s | 104 / 70,594,115 B / 9.686 s |
| [B16414/stage](stage-host.json) | 212 | 167,094,588 | 8,276,780 | 32 / 7,524,522 B / 0.490 s | 104 / 70,594,115 B / 9.226 s |

[Seal](seal.json): site hash over sorted path + LF + raw bytes. [Pristine](pristine.tsv) and [stage](site.tsv) inventories use path, length and SHA-256, tab-separated with LF. Rechecked after host checks, then compared regular-file list and all 167,094,588 decompressed bytes and confirmed [archive hashes](archive.sha256). Private archives remain mode 0444.

- B16414/B16414-stage.tar.gz, 137,834,528 bytes. Expanded stage site 9c751622478034b05cad0f7b8c672e73405b3edb2b24e625184222b6d22385f8.
- B16390/B16390-rollback.tar.gz, 135,003,276 bytes. Existing B16407/old site ae7868feff4088b76fed0a89f14a7843305727a356c6eb6d198748044b1d5512.
