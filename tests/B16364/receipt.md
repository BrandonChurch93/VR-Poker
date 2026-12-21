# B16364 — jacket and wrist candidate, local stage only

MEASURED Dec 21, 2026 MT. Both pristine and staged directories passed stock strict local hostcheck 14/14. Nothing was deployed. No live, gameplay, headset, timing or stale-tab qualification is claimed.

## Clean source

lead/join-b16361 eceb7df972c9a4cd24ce2df2eaf4ec9d8dd18f08, tree 07aba5fbd2abd60ad7f968896f7072b4e811f6b8, first parent e5d02889d07fc7ae0066fb58d4330317eacdce5d. [Eight paths](diff.tsv) changed from [B16357](https://github.com/BrandonChurch93/VR-Poker/blob/e45e943b0bf33ab50a3c37097d92c17545f7e49a/tests/B16357/receipt.md) input b6a8d28277681f9646b3fec26788ba730a659297: mouse source, sound jacket and system, two generated reports and three test paths. No public asset, config, tool, package or audio input changed. B16357 was not used as rollback.

The [stock build](build.json) took 22.1 s. [Stamp](dist.stamp.json) records no changes and normal lobby capture. The new rough 1280×720 lobby image matched B16357 exactly: SHA-256 2a49ac3b43c06898a90ed1991a9e4e429263ebd7b50d0d196438b59d3a602394. HTML and worker reference assets/index-CLgbYTp-.js, 1,068,412 bytes, SHA-256 a2af2bad835b17771efb0bef56b9101df59f7aae84ea6c770153c56997f69398. Worker cache vr-poker-eceb7df. Overall 98 of 130 pristine files matched the prior candidate; the site grew 4,810 bytes.

## Execution and bounds

[Single guarded chain](chain.log), 05:41:05–05:42:37 MT, 92 seconds (180 estimate / 360 cutoff). Exact pin, external manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15 hashes verified, new sparse worktree, verified B16204 inputs, root npm ci --no-audit --no-fund, npm run build:play, two independent node tools/hostcheck.mjs --strict --skip-build --dist commands with absolute paths and distinct external --record files. Free bytes before install, build, pristine preflight, assembly and staged preflight: 11,870,957,568 / 11,504,517,120 / 11,352,227,840 / 11,352,215,552 / 10,881,384,448. Final free 10,623,107,072. Floor 5,368,709,120 bytes.

| Private folder relative to /home/user/workspace | Files | Bytes | Largest | First load | Ready |
|---|---:|---:|---:|---:|---:|
| [aj64/out/work/play/site](pristine-host.json) | 130 | 143,934,270 | 8,276,780 | 31 / 7,514,843 | 103 / 70,584,431 |
| [B16364/stage](stage-host.json) | 203 | 163,910,088 | 8,276,780 | 31 / 7,514,843 | 103 / 70,584,431 |

No outside or missing requests. Site, file and first load were below 400 MB, 10 MB and 25 MB respectively. Ready is tracked without a cap.

## Byte checks

All 3,162 contiguous slices in 21 packs, 93,489,495 bytes, matched source bytes and Git blob IDs under public/audio tree 52c2ca7e1468807d1468c8da4fbdc947368fc2a3. [Member map](members.tsv) lists path, pack, offset, length, SHA-256 and blob, and matched B16357 exactly. Compact manifest matched source minus record and listenFirst. It, all current audio packs and index matched AI.

The three prior inventories matched [B16201 pins](https://github.com/BrandonChurch93/VR-Poker/blob/1f5d5cc8347f2a8c2c469f5cf1bd4daf80cf97dc/tests/B16201/pin.json). [Delta](delta.tsv) gives origin, status, path, prior size and SHA-256, candidate size and SHA-256. AI: 89 identical, 35 prior only, 37 new, four changed in place (index.html, sw.js, packs/manifest.json, lobby-still.json). X: 85 identical, 38 prior only, 40 new and five changed including audio/manifest.json. Candidate bytes own all mutable names.

[Retained](retained.tsv) records origin, path, length and SHA-256 of 35 AI scripts and 35 X scripts plus X audio-3.0e723ac1.bin, audio-12.59ccbcad.bin and audio-index.9d6773ca.json. Total 19,975,818 bytes, inventory SHA-256 dc39a884b24651228b6959ce0911863f0fedf3eb6e4ef1d457b0ab8013133f44. No overwrite, case collision, symlink or divergent immutable name.

## Rechecked private archives

[Seal](seal.json) hashes each site by sorted path, LF, raw bytes and each inventory by sorted path, length and SHA-256 rows with tabs and LF. All matched after archival. Both [archives](archive.sha256) matched ordered file lists and full decompressed streams, then their digests were checked again.

- [Pristine](pristine.tsv) site ee7951edd350443a01e5db313d91cdecdbbe199c04e73ca265d2697fbe49df66. B16364/B16364-pristine.tar.gz, 121,008,018 bytes.
- [Stage](site.tsv) site b9f397b6ae9d9eb24db90013e88132900295db1a051e1ebc2dad1238577a28b8. B16364/B16364-stage.tar.gz, 137,240,463 bytes.
- Immediate rollback B16364/old: AI 04558ed03a54a82bb3687d14c869b74be0e0c641 with retained X, 166 files, 161,271,145 bytes, site ae7868feff4088b76fed0a89f14a7843305727a356c6eb6d198748044b1d5512. Original rollback/B16204-stage.tar.gz, 135,003,276 bytes, SHA-256 068ef2c1f318e3c2f750bdb69081ab881c9ea1614b31ffbea378fefdc829ed4c. All 128 AI rows verified inside it. The separate X archive and 128 X rows matched independently. All 11 handoff checksums passed before and after.
