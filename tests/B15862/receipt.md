# B15862 · BN offline package

The [BN commit](https://github.com/BrandonChurch93/VR-Poker/commit/d8a7906215f926f64056f2ef6f153a3d72aac60a) is a direct child of [BM](https://github.com/BrandonChurch93/VR-Poker/commit/8590d04653651f32c63ef0359f52a2b0138fc359). [Only src/sound/player.ts changed](changed.txt). The [pin](pin.json) records the exact detached commit and root; src is 9b475b242f7db9d251f1f9c356fa5a7e3a97cacd and src/sound is fcbf5344c02c1e71d2445d204b50541e65c57d75. The evidence branch is not the build input.

## Clean checks

December 21, 2026, Mountain Standard Time (UTC−07:00). One fresh filtered sparse checkout, no prior output, Node 20.20.2, npm 10.8.2. Both package files matched the original BI install before copying its dependencies into the new checkout. The separate out/work copy matched its manifest and all 15 checksums. The [input hashes](inputs.sha256) include both ledgers, the player, mixer and shader test. Each step ran once, the first on this pin and third and last in the BL/BM/BN family. The .time files record start and finish with free bytes, and .rc files give process exit codes. The clean checks required the exact commit, empty git status and matching dependency lock.

| Operation | Estimate / cutoff (s) | Observation |
|---|---|---|
| [Acquisition](acquire.time) | 45 / 90 | Parent, root, sound tree and changed path matched |
| [sound:played --check](played.log) | 10 / 20 | 89 played of 89 |
| [sound:played --shop-music --check](shop.log) | 10 / 20 | 49 rows agree, including known tape.load no-file row |
| [typecheck](types.log) | 20 / 40 | tsc --noEmit passed |
| [build:play](build.log) | 40 / 80 | [Clean stamp](dist.stamp.json), [no report failures](build.json) |
| [Inventory](inventory.log) | 10 / 20 | 128 files, 143,879,924 bytes |
| [Static read](static.log) | Within inventory budget | 65 text files examined, 63 binaries identical to BM |
| [Seal](seal.log) | 15 / 30 | Full and delta payloads matched after extraction |
| [Room shaders](shader.log) | 240 / 480 | Two tiers passed in one invocation, Vitest duration 218.81 s |

From first acquisition through final rehash the [full timeline](timing.tsv) spans 314.123381716 seconds against the 390 / 780 second estimate and cutoff. It includes both UTC and Mountain time and free bytes before and after each step. The minimum recorded boundary was 10,367,377,408 bytes. No restart, retry or second build.

The mandatory command was npm test -- tests/room.shaders.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose. Rough compiled 142 shaders and linked 71 programs with wall RGB 117/84/60; film compiled 216 and linked 108 with RGB 116/83/59. Both reported zero shader, console shader and GL errors, six print slots and one fully drawn print. The stock test draws its own frozen site from the clean checkout; it is not a hosted-site check.

The [post-shader rehash](post.json) verified the exact inventory, sorted site digest, entry index, build, stamp, pin and both private archives. Every input hash and clean status also matched. The receiving operator separately reported reconstructing the package from 97 matching BM paths and the 31-path private delta at 00:22:21 MST.

## What was verified

Every [inventory](site.tsv) row gives a sorted relative path, length and file SHA-256. The pin binds its exact TSV digest and the project digest of path, LF and raw bytes per file. Relative to [BM](https://github.com/BrandonChurch93/VR-Poker/blob/44be6f4b89eaab30edd48892fe3d6a693351baa6/tests/B15839/site.tsv), 97 paths are unchanged. The [delta](delta.tsv) supplies 31 new or modified files totaling 2,266,620 bytes. Private archives used sorted ustar paths with numeric owner/group zero, mode 0644, epoch timestamps and gzip. Verification checked compressed bytes, member ordering, lengths, hashes and extracted bytes.

The [audio record](audio.json) matches BM across all 21 packs, audio index, emitted manifest, decoder probes and both face packs. Only the commit changed in packs/manifest.json. Every contiguous audio member matched public bytes and Git blob IDs. The raw manifest serialized without listenFirst and record matched the emitted file. The 3,162-member TSV matches the [previous table](https://github.com/BrandonChurch93/VR-Poker/blob/cb421301d794a71b2e59bc953fc0ccbd10a1186e/tests/B15789/audio.tsv).

The [entry table](entry.tsv) covers index.html (9,715 bytes), the main assets/index-Bsojwj3K.js (1,031,443), 26 preloads (4,780,218) and lobby-still.png (1,643,010). Their total of 7,464,386 agrees with the build report. All 28 file references resolve locally. The empty data:, favicon adds no file. All 24 pack paths and sizes matched. These are uncompressed disk bytes, not network timings.

Normalized text retained all five title fields and the creditPattern title replacement. Checked path, authorization, token, email, map, localhost, telemetry, explicit external target and obsolete credit patterns were negative. The four host names, twelve test mentions, nineteen log-property references and single CSS URL wrapper agree with the [BM static review](https://github.com/BrandonChurch93/VR-Poker/blob/44be6f4b89eaab30edd48892fe3d6a693351baa6/tests/B15839/static.md). Every binary including the twelve GLBs is byte-identical to BM. This comparison is not an exhaustive privacy review, an execution of dynamic requests, a listening test or a deployment.

Only metadata and logs are included. See [checksums](SHA256SUMS).
