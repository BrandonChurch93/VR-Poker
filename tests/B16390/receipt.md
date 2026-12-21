# B16390 — private embedded release and rollback

Measured Dec 21 2026 MT. Local packaging only. Both strict stock hostchecks passed 14/14. No upload, deployment, live visit or new gameplay test. This proves package contents and local startup, not recovery behavior on a remote host.

## Input and build

Clean lead/join-b16386 at 457cd2e72cf32e5102dbb8ace374dcd413c9cbea, tree 3d2bb1deda5154073a3c56e7b04dec0497fb7c5d. Parent a8dd5ed500cfca3a0bcc298665adf6ec59ed7639 contains the blocked speech and shutter changes; tip contains active room-loop recovery. [Source delta](diff.tsv) from eceb7df covers the selected build roots, not test history. Audio tree 52c2ca7e1468807d1468c8da4fbdc947368fc2a3 unchanged: playback changes, not new recordings.

[Clean log](clean.log) 05:57:37–47 (5/10 min estimate/cutoff). Verified the remote pin, canonical external manifest Git blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15 hashes and all 11 private rollback checks. New sparse worktree. [Package log](build.log) 05:57:57–05:58:37 (8/16 min). npm ci --no-audit --no-fund then npm run build:play, normal lobby capture. [Stamp](dist.stamp.json) embedded, no changes. Both index and worker point to assets/index-gX8u6P7O.js, 1,069,852 bytes, SHA-256 c90b2d0ff89c53de11971d5252dae05075ebc6e4f4c7f54383021e80de9d1fd3. Cache vr-poker-457cd2e.

## Stage checks

[Proof log](proof.log) 05:58:40–05:59:19 (6/12 min). Ran node tools/hostcheck.mjs --strict --skip-build --dist against each absolute folder with separate --record paths. All three phases completed on the first pass. Minimum measured free space at gates 8,844,230,656 bytes; floor 5,368,709,120.

| Local folder relative to /home/user/workspace | Files | Total bytes | Largest bytes | First load | Ready |
|---|---:|---:|---:|---:|---:|
| [rel90/out/work/play/site](pristine-host.json) | 130 | 143,935,710 | 8,276,780 | 31 files / 7,516,283 B / 0.472 s | 103 / 70,585,871 B / 9.110 s |
| [B16390/stage](stage-host.json) | 203 | 163,911,528 | 8,276,780 | 31 files / 7,516,283 B / 0.562 s | 103 / 70,585,871 B / 9.051 s |

Stage below 400 MB total, 10 MB per file and 25 MB first load. Ready is uncapped. No outside or missing request. 3,817 pack-only entries plus face index and two direct probes checked. Independently matched all 3,162 audio slices in 21 packs (93,489,495 bytes) against source bytes and Git blob IDs, contiguous to each end. Compact manifest matched source without record/listenFirst. Private B16390/members.tsv SHA-256 812378c7f070efec8bf4701ed10b7d1604c599b9b2726762ad62c7914c66220b.

## Compatibility and handoff

[Delta](delta.tsv) and [retained paths](retained.tsv) compare [pristine](pristine.tsv) to B16201 AI and X. Retained 35 AI scripts and 35 X scripts plus three X audio/index paths, total 19,975,818 bytes. All prior immutable paths matched after assembly; no divergent immutable name, case collision or symlink. Candidate owns index.html, sw.js, packs/manifest.json, lobby-still.json and audio/manifest.json (last differs from X only). Rollback AI takes precedence over X. This is byte compatibility, not a stale-tab session test.

[Seal](seal.json): site hashes use sorted path + LF + raw bytes, inventories sorted path, size, SHA-256 tab-separated with LF. Rechecked after preflight. [Archive hashes](archive.sha256) checked again after comparing the ordered list, regular file types and every decompressed stage byte. Both private archives are mode 0444 under /home/user/workspace/B16390; no binaries in this receipt.

- [stage/](site.tsv): site 8eb0597e5c5daf923cb57e91f2ad1755a677731b7cc486b083fe4c9f03ca7cc3. B16390-stage.tar.gz, 137,241,130 bytes.
- old/: exact verified AI+X, 166 files, 161,271,145 bytes, site ae7868feff4088b76fed0a89f14a7843305727a356c6eb6d198748044b1d5512. B16390-rollback.tar.gz, 135,003,276 bytes, byte-identical to B16204-stage.tar.gz.
