# B15789 · BJ offline player

MEASURED December 20, 2026, Mountain Time. [BJ](https://github.com/BrandonChurch93/VR-Poker/commit/4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487) is the sole child in this comparison of [BI](https://github.com/BrandonChurch93/VR-Poker/commit/09a7d21af6803e885878c3ddf790945e28658a61). Only src/sound/visibility.ts changed, SHA-256 8196290466de0dcc04ca1367f2774ab4fbc8b499e5bfeb65fca2ae9813fdf89a. The [modeled wake comparison](https://github.com/BrandonChurch93/VR-Poker/blob/1e38c64b36e999bfdd7ce770a88af4df07587a19/tests/B15786/README.md) used a separate instrument; no such harness was in this checkout. This receipt verifies compilation and packaging, not a browser wake, a live play session or a deployment.

Clean detached 4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487, tree c140061cfed4e5c603cd09c24ab50f5b584045e9, source tree 3f523d7c45e2a1944499855bf968be5b775c31b3. Fresh sparse checkout with no dependencies or prior output. Offline object-ID comparison and separate out/work/verified copy passed prepareReferences (16 objects, 15 hashes, 14 keys). Node 20.20.2 and npm 10.8.2; [input checksums](inputs.sha256) include the unchanged lockfile. The checks of HEAD, clean status, disk capacity and dependency lock bracketed each stock command. No prior BJ stock starts found in local records, the branch history reviewed or GitHub checks and workflow runs.

| Operation | Starts | Estimate / limit (s) | Start → finish MT | Exit |
|---|---:|---:|---|---:|
| [npm ci --no-audit --no-fund](install.log) | 1 | 90 / 180 | [23:43:12.312 → 23:43:17.130](install.time) | [0](install.rc) |
| [npm run typecheck](typecheck.log) | 1 | 60 / 120 | [23:43:17.225 → 23:43:26.959](typecheck.time) | [0](typecheck.rc) |
| [npm run build:play](build.log) | 1 | 75 / 150 | [23:43:27.078 → 23:43:48.420](build.time) | [0](build.rc) |
| [Inventory](inventory.log) | 1 | 45 / 90 | [23:43:51.789 → 23:43:52.997](inventory.time) | [0](inventory.rc) |
| [Seal](seal.json) | 1 | 60 / 120 | [23:43:58.689 → 23:44:05.034](seal.time) | [0](seal.rc) |

The install added 123 packages. Strict tsc --noEmit included src, tools, tests and vite.config.ts without running tests. The [report](build.json) shows no failures and the [stamp](dist.stamp.json) has the full commit, no changes, embedded data, lobby image and matching index digest. The lobby, packs and report all name 4a10bf0. Free bytes before and after inventory were 15,683,477,504 and 15,682,990,080; before and after sealing, 15,682,985,984 and 15,562,264,576. Clean status held throughout.

## Audio identity

The [BI inventory](https://github.com/BrandonChurch93/VR-Poker/blob/60a54adb41d60e9413b7088a12a99f54b57e4e80/tests/B15784/site.tsv) SHA-256 is 16652e5d326b84242072b8f61615fc5c85ab8649bc0723f40600fbc23afd7a12. All 21 audio packs, both face packs, the audio index, emitted audio manifest and both direct decoder probes match BI in size and SHA-256. In packs/manifest.json, replacing only 4a10bf0 with 09a7d21 in memory reproduces the BI digest. No shipping files were edited.

The [member table](audio.tsv) records path, bytes, SHA-256 and Git blob ID, starting with the raw source manifest. Its SHA-256 is 992eedb46a50be404237f9198de73e89a8cfe78c3583b9a03697b6c266bc385c, identical to BI. Each pack was covered with adjacent indexed ranges from offset zero through its last byte. The [audit](audio.json) compared all 3,162 audio members with their raw public files and Git object IDs: 946 Opus, 946 MP3 and 1,270 timing files, including 1,196 line, 50 sound and 24 cue files for 12 distinct cue IDs. The stock build audited 3,820 embedded members including faces.

The [player transform](../../tools/lib/play-site.mjs#L11-L32) omits the source manifest's listenFirst and record production notes and emits JSON.stringify of the remaining object. This exact serialization matched the delivered bytes; it preserves all 772 items, timing and decoder sets but is not a raw production manifest copy. The [build](../../tools/build.mjs#L73-L90) audits the full source list before compacting.

## Verified distribution

The [pin](pin.json) and [site table](site.tsv) cover 128 regular files and 143,874,517 bytes. Paths and sizes agree with the report. The index and lobby PNG match their recorded hashes. SHA-256 over each sorted relative path, LF and file bytes matched the project's siteHash: bac4d88559ba20a71bce2ddb65476dabb448e196b2d32f7ce765c61b5402142a.

The [difference](delta.tsv) counts 97 identical paths, 27 BI-only paths, 27 BJ-only paths and four modified paths (index.html, lobby-still.json, packs/manifest.json, sw.js). The BI-relative archive carries 31 new or modified files totaling 2,261,213 bytes. A fresh BJ site needs those plus only the 97 matching BI paths.

Each private archive used sorted paths, ustar, numeric owner and group 0, mode 0644, epoch timestamps and gzip. Verification checked compressed digests, ordered member names, payload lengths, hashes and extracted bytes against the actual build. The [seal record](seal.json) contains both archive digests. [Checksums](SHA256SUMS) cover this evidence. No shipping assets or archives are included here.
