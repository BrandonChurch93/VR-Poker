# B16357 — AJ inventory refresh, private stage

MEASURED Dec 21, 2026 MT. Stock strict local hostcheck passed 14/14 independently on both folders. The 203-file stage retains every previously served AI+X immutable row. No deployment, live check, gameplay or headset result is claimed.

## Pin and output comparison

Clean agent/b16351-joined b6a8d28277681f9646b3fec26788ba730a659297, tree db0c045beb91607d5c3e89f8aa206fa943a7226f. Its parent ddbdcb79534348b946961f86b3e85ccba1a8dfc9 is the [B16352 input](https://github.com/BrandonChurch93/VR-Poker/blob/623273d9ecd59bd34d345021987c7bcb667feb79/tests/B16352/receipt.md). Only src/sound/PLAYED-SHOP-MUSIC.md (8 rows) and PLAYED.md (1 row) changed. No other source, package, config, tool or asset changes. The [stamp](dist.stamp.json) has no changes and normal lobby capture. The [build](build.json) took 21.8 s. The HTML and worker reference assets/index-DaclLiPT.js, 1,063,841 bytes, SHA-256 bfc16bec4388e183fb8991831f37f77c44f38c3c12e9d6dadca8992373626264, worker cache vr-poker-b6a8d28.

Of 130 pristine files, 100 were identical to B16352 including lobby-still.png. The other 30 (26 renamed JS chunks, index.html, sw.js, lobby-still.json and packs/manifest.json) matched exactly after substituting only ddbdcb7 → b6a8d28 and the 26 changed JS filenames in memory. Each chunk paired uniquely by stem and size. [Comparison](relative.tsv) lists previous and current paths, bytes, previous and current SHA-256 and equality after these substitutions. No files were modified. All 73 extras were identical to B16352, so 173 of the 203 stage rows matched unchanged.

## Local checks

[Single guarded chain](chain.log) 05:26:09–05:27:41, 92 s (180 estimate, 360 cutoff). Exact pin, canonical external manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and all 15 hashes verified, fresh sparse worktree, B16204 input verification, root npm ci --no-audit --no-fund, npm run build:play, independent node tools/hostcheck.mjs --strict --skip-build --dist with each absolute path and external --record. Free bytes before install, build, pristine check, assembly and stage check: 13,546,151,936 / 13,179,715,584 / 13,027,426,304 / 13,027,409,920 / 12,556,587,008. The in-memory receipt comparison ran at 05:27:20 within the chain window, 12,554,723,328 free. Final free 12,298,305,536. Floor 5,368,709,120 bytes.

| Private folder under /home/user/workspace | Files | Bytes | Largest | First load | Ready |
|---|---:|---:|---:|---:|---:|
| [ajfinal/out/work/play/site](pristine-host.json) | 130 | 143,929,460 | 8,276,780 | 31 / 7,510,016 | 103 / 70,579,621 |
| [B16357/stage](stage-host.json) | 203 | 163,905,278 | 8,276,780 | 31 / 7,510,016 | 103 / 70,579,621 |

No missing or outside requests. Site, file and first load under 400 MB, 10 MB and 25 MB respectively. Ready recorded without a limit.

## Audio and compatibility

All 3,162 contiguous slices across 21 packs, 93,489,495 bytes, matched source bytes and Git blob IDs in public/audio tree 52c2ca7e1468807d1468c8da4fbdc947368fc2a3. [Member map](members.tsv) lists path, pack, offset, length, SHA-256 and blob; map SHA-256 812378c7f070efec8bf4701ed10b7d1604c599b9b2726762ad62c7914c66220b. Compact manifest matched source minus record and listenFirst. It, all current packs and the audio index matched AI byte for byte.

All three prior inventories match [B16201 pins](https://github.com/BrandonChurch93/VR-Poker/blob/1f5d5cc8347f2a8c2c469f5cf1bd4daf80cf97dc/tests/B16201/pin.json). AI: 89 identical, 35 prior only, 37 new and four changed in place (index.html, sw.js, lobby-still.json, packs/manifest.json). X: 85 identical, 38 prior only, 40 new and five changed including audio/manifest.json. [Delta](delta.tsv) gives origin, status, path, prior length and SHA-256, candidate length and SHA-256. Only candidate bytes own the five mutable names.

[Retained](retained.tsv) gives origin, path, length and SHA-256 of 35 AI scripts and 35 X scripts plus X audio-3.0e723ac1.bin, audio-12.59ccbcad.bin and audio-index.9d6773ca.json. Total 19,975,818 bytes. List SHA-256 dc39a884b24651228b6959ce0911863f0fedf3eb6e4ef1d457b0ab8013133f44. No immutable divergence, overwrite, symlink or case collision.

## Private identities

[Seal](seal.json) records SHA-256 over sorted path, LF, raw bytes for each site and over sorted tab-separated path, size and SHA-256 rows with LF for each inventory. Both [archive digests](archive.sha256) were rechecked after ordered file lists and decompressed contents matched their directories. Folder inventories were identical after archival.

- [Pristine](pristine.tsv) site 6d83a399e958996782264465d48eccb195b91b77f7cd9b187a409db227c6ad06. B16357/B16357-pristine.tar.gz, 121,006,860 bytes.
- [Stage](site.tsv) site b6509a20f5e80ee8435805daeb077c3cfb7ecc221781368bee72ed6fd5d14173. B16357/B16357-stage.tar.gz, 137,233,849 bytes.
- Immediate rollback B16357/old: AI 04558ed03a54a82bb3687d14c869b74be0e0c641 with retained X assets, not pristine X or an unpublished candidate. Exact 166 files, 161,271,145 bytes, site ae7868feff4088b76fed0a89f14a7843305727a356c6eb6d198748044b1d5512. Original rollback/B16204-stage.tar.gz 135,003,276 bytes, SHA-256 068ef2c1f318e3c2f750bdb69081ab881c9ea1614b31ffbea378fefdc829ed4c. All 128 AI rows verified inside it. The separate X archive and extracted X inventory matched as well. All 11 handoff checksums passed before and after.
