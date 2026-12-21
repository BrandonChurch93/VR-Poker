# B15784 · Clean BI offline player

MEASURED December 20, 2026, Mountain Time. [BI](https://github.com/BrandonChurch93/VR-Poker/commit/09a7d21af6803e885878c3ddf790945e28658a61) changes only src/sound/player.ts from [BH](https://github.com/BrandonChurch93/VR-Poker/commit/c69f231d063abafb53430f3dfd9cfc36d78a1c8b). Detached commit 09a7d21af6803e885878c3ddf790945e28658a61, tree b7f45c372656c50019e0141c78ced824302fbf5d. No preexisting dependencies or build outputs. All commands below used the same checkout. Git status was clean before and after the two stock commands and after sealing. No stock rerun, unit test execution, host trial or deployment. This does not prove the corrected playback behavior.

| Operation | Start → finish MT | Exit | Free bytes before → after |
|---|---|---:|---:|
| [npm ci --no-audit --no-fund](install.log) | 23:37:51.419 → 23:37:57.038 | [0](install.rc) | 17791287296 → 17330991104 |
| [npm run typecheck](typecheck.log) | [23:38:11.200 → 23:38:20.134](typecheck.time) | [0](typecheck.rc) | 17330950144 → 17330933760 |
| [npm run build:play](build.log) | [23:38:20.238 → 23:38:43.784](build.time) | [0](build.rc) | 17330921472 → 17178689536 |
| [Inventory 1](inventory1.log) | 23:38:58.779 → 23:38:59.487 | 1 | 17176494080 → not recorded |
| [Inventory 2](inventory2.log) | 23:39:20.831 → 23:39:22.046 | 0 | 17176453120 → 17175965696 |
| [Full and delta seal](seal.json) | [23:39:43.986 → 23:39:50.305](seal.time) | [0](seal.rc) | 17171746816 → 17051025408 |

Node 20.20.2, npm 10.8.2, 123 packages. [Input digests](inputs.sha256) include the unchanged lockfile. Reference preparation used an isolated out/work/verified copy. An initial direct object fetch failed; the authorized batch object fetch retrieved all 16 objects. Offline ID comparison and prepareReferences verified the copy including all 15 digests and 14 keys. Strict tsc --noEmit covered src, tools, tests and vite.config.ts. The [report](build.json) contains no failures; the [stamp](dist.stamp.json) records the full clean commit, embedded build, lobby still and matching index digest.

## Manifest and cue comparison

The first external inventory completed the site and delta calculations but incorrectly expected the delivered audio manifest to be a raw source copy. Its log omits two local directory prefixes; the unchanged private log SHA-256 is aef19c92174d250b2e25fe6887479e34ddb8fa4031a6705cb0edbbc36d9a53d3. The sorted JSON diff removes only listenFirst (424 entries) and record (six production metadata fields). [The stock player transformation](../../tools/lib/play-site.mjs#L11-L32) omits those notes and serializes the other keys with JSON.stringify, no whitespace or trailing newline. The output matched that transformation byte for byte. All 772 items and their timing remain. This is not a byte-identical copy of the production metadata. The [runtime reader](../../src/sound/manifest.ts#L122-L161) uses version, sets and items; the build checks semantic equality and [audits the full source list against packed members](../../tools/build.mjs#L73-L90).

The authorized second inventory preserved the first pin, site list and delta byte for byte. [Audio results](audio.json) and [member list](audio.tsv) cover the raw public/audio manifest followed by every indexed member, with path, length, SHA-256 and Git blob ID. Public tree 9b3d275849ff1fefce3391349e7805eee86095b0 and audio subtree f836bde3864a0230baf0af5b24b7d79bc5e03f7d are unchanged from BH. Each of 21 packs was read by increasing offset, with consecutive ranges covering every byte. All 3,162 members matched both the source bytes and the Git object IDs: 946 Opus, 946 MP3 and 1,270 timing files (1,196 line, 50 sound and 24 cue files for 12 distinct cue IDs).

The [BH inventory](https://github.com/BrandonChurch93/VR-Poker/blob/3cd94fa3fecc78fefccda1d3de825d28cdc195a9/tests/B15770/site.tsv) SHA-256 is 6f998110603b93e391bad9795150e8b67ae1e5ca0a7612eb78425a395f4e305e. All 21 audio packs, both face packs, the audio index, direct probes and emitted audio manifest match BH in size and SHA-256. Substituting BH's short commit c69f231d0 for BI's 09a7d21 in packs/manifest.json yields BH's exact hash. No on-disk output was changed.

## Seal

The [site inventory](site.tsv) covers 128 regular files, 143,874,448 bytes. Each name and size matched the report; the index and lobby PNG matched their recorded hashes. The lobby, pack manifest and report identify the Git short commit. For the [site pin](pin.json), sort relative paths and feed each path, LF and raw file bytes to a single SHA-256 digest. The result matched the project siteHash: 4cf67c9d4c1e342d3be418e5a30d4dbeb1b4408c0ca0b0945c765ccd4e034cbf.

The [delta](delta.tsv) counts 97 identical files, 27 BH-only names, 27 BI-only names and four modified paths (index.html, lobby-still.json, packs/manifest.json, sw.js). A new BI site needs the 97 matching files plus the 31 changed or new files, not the old BH-only names. Both private archives use sorted paths, ustar, numeric 0:0, mode 0644, epoch timestamps and gzip. Compressed hashes, ordered names, uncompressed lengths, member hashes and byte-for-byte extracted payloads were verified. [Seal record](seal.json) contains both archive digests; no shipping files accompany this evidence. [Checksums](SHA256SUMS) cover the evidence.
