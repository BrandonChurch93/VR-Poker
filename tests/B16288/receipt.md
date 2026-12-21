# B16288 — local play candidate, not deployed

The clean candidate and the private compatibility stage each passed the stock strict local hostcheck, 14 of 14. No publication, external visit, live header change, headset test, stale-tab test or gameplay qualification is claimed. The stage preserves named files for prior clients; this does not guarantee that a running tab can cross a service-worker or mutable-manifest change.

## Pin and exact input differences

- lead/join-b16287 at a5cafe3f5b4ae578cb8ac774efe3182dc63be3f2, tree 8ff94b7304a1f567dd63456a6a474b8ec25b9c32, first parent bb8d190d1fb9e75cdea02b4c8dfb7ad86001c1fd. Evidence was added only after sealing. See [setup](setup.log), [clean stamp](dist.stamp.json) and [build](build.json).
- From AI 04558ed03a54a82bb3687d14c869b74be0e0c641: [34 paths](diff.tsv), 14 modified and 20 added tests. Nine runtime files: hands moves, state and system; table index; shop items and system; sound player and system; page UI. The other modifications are README, two sound notes and two offline mix files. No change to public assets, audio tree, template, config, packages, Vite, build or host settings. [Eight paths since B16262](since.tsv): README, table index, shop items, offline mix and four tests. The headset text explains top-page denial; it does not grant permission.
- [Output comparison](delta.tsv) is prior name, status, path, previous bytes and SHA-256, candidate bytes and SHA-256. AI: 94 identical, 30 unique each, four changed in place (index.html, lobby-still.json, packs/manifest.json, sw.js). X: 85 identical, 38 unique each, those four plus audio/manifest.json changed. Candidate bytes alone own those five names. The candidate HTML and worker name assets/index-ClVGuxwW.js (1,053,969 bytes, SHA-256 ab86b927b6da68f46448fc4b132c6f5da01886d6966c6e4e3d80988d2b952433); worker cache vr-poker-a5cafe3. See [entry](entry.tsv).

## Three guarded starts

Dec 21, 2026, Mountain time. Logs use UTC. External manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and all 15 hashes checked on the external copy. Free bytes were checked before each operation; the floor was 5,368,709,120 bytes.

1. 04:22:04–17, 13 s (40/80 s estimate/limit). Fetch and pin, sparse detached no-checkout setup and root npm ci --no-audit --no-fund. Free 8,257,728,512 before setup, 7,837,999,104 before install, 7,471,587,328 after.
2. 04:22:33–04:23:36, 63 s (90/180). npm run typecheck, npm run build:play with normal lobby capture, node tools/hostcheck.mjs --strict --skip-build --dist with the absolute pristine directory and external --record. Free 7,471,591,424 / 7,471,587,328 / 7,319,314,432 respectively. [Log](pristine.log), [check](pristine-host.json).
3. 04:23:52–04:24:31, 39 s (90/180). Bounded merge into a new directory, same strict command with the stage and a separate record, archive and postchecks. Free 7,318,695,936 before assembly, 7,154,388,992 before check, 6,896,164,864 at finish. [Log](stage.log), [check](stage-host.json). No fourth start.

## Bounds and bytes

| Local site | Files | Total bytes | Largest file | First load | Ready |
|---|---:|---:|---:|---:|---:|
| [Pristine](pristine.tsv) | 128 | 143,912,270 | 8,276,780 | 29 / 7,492,894 | 101 / 70,562,431 |
| [Stage](site.tsv) | 196 | 163,791,054 | 8,276,780 | 29 / 7,492,894 | 101 / 70,562,431 |
| Configured limits | — | 400,000,000 | 10,000,000 | 25,000,000 bytes | recorded only |

No missing or outside request. [Retained files](retained.tsv) came only from two independently pinned pristine lists, not from a prior composite. AI added 30 hashed JavaScript files (2,514,599 bytes), X added 35 hashed JavaScript files and three audio pack/index files (17,364,185 bytes). No divergent immutable overlap, symlink or case collision. All old stage immutable rows still match. The five input/output inventories in [seal.json](seal.json) matched again after staging and archiving. TSV inventories use sorted relative path, byte count and SHA-256 with tabs and LF. Site SHA-256 streams each path, LF and raw bytes in sorted order.

All 3,162 contiguous slices across 21 packs (93,489,495 bytes) matched source bytes and Git blob IDs under public/audio tree 52c2ca7e1468807d1468c8da4fbdc947368fc2a3. The compact manifest matched source minus record and listenFirst. It, every current pack and the current audio index matched AI byte for byte. X-only packs audio-3.0e723ac1.bin and audio-12.59ccbcad.bin plus audio-index.9d6773ca.json matched the X inventory. [Member map](members.tsv): path, pack, offset, length, SHA-256, Git blob. [Pristine digests](pristine.json).

## Private archives and rollback

Both new ordered tar lists and the complete streams of decompressed bytes matched their folders. [Archive digests](archive.sha256) were checked again. Private local paths below are not shared downloads.

- /home/user/workspace/B16288/B16288-pristine.tar.gz — 121,001,474 bytes, SHA-256 6677b49597027e622f7ca8a3163f1713ff6875f846e6da87c2b48ac9167240b4. Site c3e706b6c9b8a883a023feff6e7e34d9b012bb1b152d6f6833ef68964d6f8196.
- /home/user/workspace/B16288/B16288-stage.tar.gz — 137,185,465 bytes, SHA-256 181d2f6343d485960de808e475eada9d9c771ffdf12d21445c1931d8246fe5fa. Folder /home/user/workspace/B16288/stage; site df99238bfc73b7233a7f01e2e213e8f4656cd098ca8042dda00aa9c9e2246d0f, inventory efa76d2fa5a1b197eddaf1831f95ec1d821bba6d7250fb214a47809b95ff5eac.
- Immediate rollback is the prior B16201 AI+X stage used for B16210, not pristine AI. /home/user/workspace/AI-data/B16201-stage.tar.gz — SHA-256 068ef2c1f318e3c2f750bdb69081ab881c9ea1614b31ffbea378fefdc829ed4c. Its 166 files, 161,271,145 bytes, site ae7868feff4088b76fed0a89f14a7843305727a356c6eb6d198748044b1d5512 and archive were unchanged. Separate pristine AI and X archives also matched their pinned checksums before and after.
