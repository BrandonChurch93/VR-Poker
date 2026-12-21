# B16335 — private play package and prior-client compatibility

MEASURED Dec 21, 2026 MT. Stock local strict hostcheck passed 14/14 on both the clean site and the compatibility folder. No deployment, live request, gameplay qualification, headset test, stale-tab migration result or signing-key operation. Evidence was added only after the clean build, checks and archival. No typecheck or other suite was rerun.

## Build identity

lead/join-b16334 at 1330216283c50b7c6efd57b80ef3bdbb9f83e79b, tree 640e13cbab3838948b95487c05840b09d01fc572. From 09eab40f06079d83d3d67c7a282a137626e07680 only src/sound/PLAYED.md and PLAYED-SHOP-MUSIC.md changed. The [stamp](dist.stamp.json) records no changes and normal lobby capture. The [build](build.json) ran in 22.9 s. Both index.html and sw.js name assets/index-DX9p8QDQ.js (1,061,546 bytes; SHA-256 107330ad2b5ee966368ade5042862f32d93e8cee9819b7a181b774d8a974b239), cache vr-poker-1330216.

- [Setup](setup.log), 05:08:26–50, 24 s (120 estimated / 240 cutoff). Private B16204 reassembly, all eleven checksums, sparse inputs and root npm ci --no-audit --no-fund. External manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and all 15 hashes matched before setup. Free 17,070,653,440 bytes before install.
- [Pristine](pristine.log), 05:09:05–50, 45 s (120/240). Fast-forward to confirmed clean pin, imported models and music, audio/FORMAT.json blob 32db6a0b515180eb46200ead3eaf40f857f2bd29, records, backed22 and full public inputs. Free bytes 16,543,006,720 before npm run build:play, 16,388,476,928 before [strict check](pristine-host.json).
- [Stage](stage.log), 05:09:55–05:10:34, 39 s (90/180). Free 16,388,460,544 before comparisons and assembly, 15,917,641,728 before [strict check](stage-host.json), 15,659,368,448 at finish. Both checks ran node tools/hostcheck.mjs --strict --skip-build --dist with the absolute site path and separate external --record. Floor 5,368,709,120 bytes. No fourth start.

## Bounds and composition

| Directory | Files | Bytes | Largest | First load | Ready |
|---|---:|---:|---:|---:|---:|
| [Pristine](pristine.tsv) | 130 | 143,927,154 | 8,276,780 | 31 / 7,507,721 | 103 / 70,577,315 |
| [Stage](site.tsv) | 203 | 163,902,972 | 8,276,780 | 31 / 7,507,721 | 103 / 70,577,315 |

No missing or external requests. Both were below the 400 MB total, 10 MB per file and 25 MB first load limits. Ready is recorded, not capped.

The three B16204 inventory digests match the [B16201 pins](https://github.com/BrandonChurch93/VR-Poker/blob/1f5d5cc8347f2a8c2c469f5cf1bd4daf80cf97dc/tests/B16201/pin.json). All 128 AI rows matched the exact prior stage, including mutable rows. X was independently extracted and matched its 128-row inventory. [Differences](delta.tsv) give origin, status, path, prior bytes and SHA-256, candidate bytes and SHA-256. AI: 89 identical, 35 prior only, 37 candidate only and four changed in place (index.html, sw.js, lobby-still.json, packs/manifest.json). X: 85 identical, 38 prior only, 40 candidate only, five changed including audio/manifest.json. Only current bytes own those names.

[Retained](retained.tsv) gives origin, path, bytes and SHA-256 for 35 AI JavaScript files (2,611,633 bytes) and 35 X JavaScript files plus three X audio pack/index files (17,364,185 bytes). Digest of the 73-row list: dc39a884b24651228b6959ce0911863f0fedf3eb6e4ef1d457b0ab8013133f44. No overwritten, divergent immutable, symlink or case-colliding path. All prior immutable rows matched before and after archival.

[Audio members](members.tsv) gives path, pack, offset, length, SHA-256 and source Git blob. All 3,162 contiguous ranges across 21 packs (93,489,495 bytes) matched public/audio tree 52c2ca7e1468807d1468c8da4fbdc947368fc2a3 and source bytes. Compact manifest equals source minus record and listenFirst. It, the audio index and all current packs match AI. Retained X-only audio-3.0e723ac1.bin, audio-12.59ccbcad.bin and audio-index.9d6773ca.json match X.

## Private locations and integrity

[Seal](seal.json) gives SHA-256 over sorted relative path, LF, raw bytes for each site and SHA-256 over its sorted tab-separated path, size and SHA-256 inventory with LF. Both [new archive digests](archive.sha256) matched again after comparing the ordered names and entire decompressed streams to their folders. All paths below are local to the staging sandbox, relative to /home/user/workspace.

- Pristine poker/out/work/play/site; B16335/B16335-pristine.tar.gz, 121,005,913 bytes.
- Compatibility folder B16335/stage; B16335/B16335-stage.tar.gz, 137,233,631 bytes. The folder is separate from the receipt and no archive is inside it.
- Immediate rollback B16335/old; rollback/B16204-stage.tar.gz, 135,003,276 bytes, SHA-256 068ef2c1f318e3c2f750bdb69081ab881c9ea1614b31ffbea378fefdc829ed4c. This is the unchanged 166-file AI+X site, not pristine AI. The old stage and separate X archive, extracted inventories and original checksums still matched at the end.
