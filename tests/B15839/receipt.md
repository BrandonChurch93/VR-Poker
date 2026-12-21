# B15839 · BM offline package

The [BM product commit](https://github.com/BrandonChurch93/VR-Poker/commit/8590d04653651f32c63ef0359f52a2b0138fc359) is a direct child of [BL](https://github.com/BrandonChurch93/VR-Poker/commit/7efaebf1373340255014d140fe6ee6024e8f548a). The [three changed paths](changed.txt) are the player, the mixer and the historical note. The clean detached root is 77b6aa7e27c017620201032858ef426ba4b30f59, src is 24c0c38e1678fe898449fbb0f7b83d2a37aeb3ff and src/sound is f7e74294184e855f409ca118ccc83e44dfb2aea1. The evidence branch is not the build input.

## Checks

Fresh filtered sparse checkout, empty prior output, Node 20.20.2 and npm 10.8.2. Both package files matched the BI install before a private copy of its dependencies was taken. The isolated out/work copy matched its manifest and 15 checksums. The [inputs](inputs.sha256) include both ledgers, package files and all three changed files. The checks read but never regenerated the ledgers; player.ts is an input to both.

Each step ran once on December 21, 2026, Mountain Time. The .time records give start and end with free bytes. The .rc files hold the process exit status. The clean checks include the pinned commit, empty git status and exact lockfile.

| Operation | Estimate / limit (s) | Result |
|---|---:|---|
| [Acquire](acquire.time) | 45 / 90 | Exact parent, root, src, sound and path comparison |
| [sound:played --check](played.log) | 10 / 20 | 89 played of 89; zero planned |
| [sound:played --shop-music --check](shop.log) | 10 / 20 | Matches 49 rows, including the known tape.load no-file row |
| [typecheck](types.log) | 20 / 40 | tsc --noEmit passed |
| [build:play](build.log) | 40 / 80 | [No failures](build.json), [clean stamp](dist.stamp.json) |
| [Inventory](inventory.log) | 10 / 20 | 128 files, 143,879,874 bytes |
| [Seal](seal.log) | 15 / 30 | Both private archives matched the build after extraction |
| [Room shaders](shader.log) | 240 / 480 | Both tiers passed in one invocation, 220.90 s reported by Vitest |

The mandatory stock command was npm test -- tests/room.shaders.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose. The [timing record](shader.time) brackets the entire process. Rough compiled 142 shaders and linked 71 programs, wall RGB 117/84/60. Film compiled 216 and linked 108, wall RGB 116/83/59. Each tier reported zero shader, console shader and GL errors, six print slots and one fully drawn print. This checks the clean committed code via the stock test's own temporary site, not the deployed page.

After the shader check the [repeat hash](post.json) matched every path, size, file hash, the site and index digests, stamp, report and both archives. The pinned commit and clean status held. See [static review](static.md) and [initial entry sizes](entry.tsv) for the generated output.

## Identity and scope

The [pin](pin.json) binds the clean commit, root, index, [inventory](site.tsv) digest and project site hash (sorted relative path, LF, bytes for each file). Against the [BL inventory](https://github.com/BrandonChurch93/VR-Poker/blob/87308ec6a0232b45fb1a7a303b29849769c40fa9/tests/B15821/site.tsv), 97 paths are identical. The [delta](delta.tsv) supplies exactly 31 new or modified files totaling 2,266,570 bytes. The full and delta archives used sorted ustar paths, numeric owner/group zero, mode 0644, epoch timestamps and gzip. Checks covered the compressed files, ordered paths, lengths, hashes and extracted bytes.

The [audio audit](audio.json) matched BL on the 21 audio packs, audio index, emitted manifest, two decoder probes and both face packs. Only the commit changed in packs/manifest.json. Each contiguous range matched public bytes and its Git blob ID. The source audio manifest without listenFirst and record serialized exactly to the emitted JSON. The 3,162-member inventory hash matches the [existing member list](https://github.com/BrandonChurch93/VR-Poker/blob/cb421301d794a71b2e59bc953fc0ccbd10a1186e/tests/B15789/audio.tsv).

This receipt covers packaging, not audible behavior, live interaction or deployment. No package assets or source copies are included. See [checksums](SHA256SUMS) for the original evidence.
