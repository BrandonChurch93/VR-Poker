# B16352 — AJ local seal, before the inventory line-number refresh

MEASURED Dec 21, 2026 MT. Both independent stock strict local hostchecks passed 14/14. This is a private intermediate package, not deployed, and not a gameplay, audio timing, live or headset qualification.

Clean lead/join-b16350 at ddbdcb79534348b946961f86b3e85ccba1a8dfc9, tree e55d954833799a4fa0c233eaf4ed95aa0065e47f. [Setup](setup.log) shows the full difference from 1330216283c50b7c6efd57b80ef3bdbb9f83e79b: runtime shop hears and sound player/system, two generated markdown reports and six added tests, no jacket change. No source, test or tool edits. [Stamp](dist.stamp.json) has no changes and normal lobby capture. The [build](build.json) took 20.7 s. HTML and worker both name assets/index-Dz8zmlzn.js, 1,063,841 bytes, SHA-256 e2e0109fa947ffaeea276d234bc289db313aed8337b7d2e6abd654d5640db89c. Worker cache vr-poker-ddbdcb7.

## Three starts, no overruns

1. 05:23:57–05:24:09, 12 s (80 estimate / 160 cutoff). Exact Git pin, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15 hashes on the external copy, fresh sparse worktree, B16204 integrity and npm ci --no-audit --no-fund. Free 15,221,018,624 bytes before install.
2. 05:24:12–51, 39 s (100/200). [Pristine log](pristine.log). Free 14,854,578,176 before npm run build:play, 14,702,284,800 before [pristine preflight](pristine-host.json).
3. 05:24:55–05:25:35, 40 s (90/180). [Stage log](stage.log). Free 14,702,276,608 before comparison, 14,231,457,792 before [stage preflight](stage-host.json), 13,973,184,512 at finish. Floor 5,368,709,120 bytes. Both preflights ran node tools/hostcheck.mjs --strict --skip-build --dist with absolute site paths and distinct external --record files.

| Private folder relative to /home/user/workspace | Files | Bytes | Largest | First load | Ready |
|---|---:|---:|---:|---:|---:|
| [aj/out/work/play/site](pristine.tsv) | 130 | 143,929,460 | 8,276,780 | 31 / 7,510,016 | 103 / 70,579,621 |
| [B16352/stage](site.tsv) | 203 | 163,905,278 | 8,276,780 | 31 / 7,510,016 | 103 / 70,579,621 |

No missing or outside requests. No 400 MB site, 10 MB file or 25 MB first load limit exceeded. Ready has no cap.

## Current and retained audio

All 3,162 contiguous slices in 21 packs, 93,489,495 bytes, matched source bytes and Git blob IDs in public/audio tree 52c2ca7e1468807d1468c8da4fbdc947368fc2a3. [Member map](members.tsv) contains path, pack, offset, length, SHA-256, blob. Map SHA-256 812378c7f070efec8bf4701ed10b7d1604c599b9b2726762ad62c7914c66220b matched the previous unpublished build exactly. Compact manifest matched source minus record and listenFirst. The compact manifest, current packs and audio index matched AI byte-for-byte.

The three inputs matched [B16201 pins](https://github.com/BrandonChurch93/VR-Poker/blob/1f5d5cc8347f2a8c2c469f5cf1bd4daf80cf97dc/tests/B16201/pin.json). AI: 89 identical, 35 prior-only, 37 new and four changed in place (index.html, sw.js, packs/manifest.json and lobby-still.json). X: 85 identical, 38 prior-only, 40 new and five changed including audio/manifest.json. [Delta](delta.tsv) gives origin, status, path, prior length and SHA-256, new length and SHA-256.

Only candidate bytes own mutable names. [Retained](retained.tsv) records origin, path, length and SHA-256 of 35 AI scripts and 35 X scripts plus X audio-3.0e723ac1.bin, audio-12.59ccbcad.bin and audio-index.9d6773ca.json. Total 19,975,818 additional bytes. No divergence on shared immutable names, symlink, case collision or overwrite. No B16335 package used as a source of retained bytes.

## Private archives and rollback

[Seal](seal.json) hashes each site by sorted relative path, LF, raw bytes and each sorted TSV inventory by path, length, SHA-256 with tabs and LF. All matched again after archival. Both [archives](archive.sha256) matched their ordered file lists and decompressed byte streams, then their digests were rechecked.

- B16352/B16352-pristine.tar.gz: 121,006,629 bytes.
- B16352/B16352-stage.tar.gz: 137,235,739 bytes.
- Immediate rollback: B16352/old from rollback/B16204-stage.tar.gz, 135,003,276 bytes, SHA-256 068ef2c1f318e3c2f750bdb69081ab881c9ea1614b31ffbea378fefdc829ed4c. Exact 166-file B16201 AI+X stage, 161,271,145 bytes; all 128 AI rows verified inside it. Separate X was verified against all 128 X rows. All eleven original handoff checksums passed before and after.
