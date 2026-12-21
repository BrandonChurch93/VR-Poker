# B15770 · BH strict compilation and offline player

On December 20, 2026 both commands passed on clean detached [BH](https://github.com/BrandonChurch93/VR-Poker/commit/c69f231d063abafb53430f3dfd9cfc36d78a1c8b). Relative to [BF](https://github.com/BrandonChurch93/VR-Poker/commit/570624497894a5f88d80ea0c329435096ed11d2f), only src/sound/player.ts, src/sound/visibility.ts and tests/B15762/return.test.ts differed. No smoke change.

| Command | Starts | Estimate / limit (s) | MT start → finish | Exit |
|---|---:|---:|---|---|
| [npm run typecheck](typecheck.log) | 1 | 60 / 120 | 23:32:23.305 → 23:32:33.382 | [0](typecheck.rc) |
| [npm run build:play](build.log) | 1 | 60 / 120 | 23:32:33.452 → 23:32:56.056 | [0](build.rc) |

The checkout had no prior outputs, the pinned dependency copy matched, the separate reference copy passed validation and free space stayed above 5 GiB at the gates. [Input checksums](inputs.sha256) cover the changed files, package files, player build script and configuration. The strict tsc --noEmit command included src, tools, tests and vite.config.ts. Both runtime files and the new test were present and matched their Git objects. This compiles the fixture but does not execute its assertions.

The stock player [build report](build.json) recorded no failures. The [stamp](dist.stamp.json) names the full commit, empty changes, embedded data, lobby still and matching index digest. The log reports both decoder probes, 3,162 named sound files, 3,820 embedded members checked and 21 audio packs. No deployment or host validation was performed.

## Seal and BF comparison

The [inventory](site.tsv) covers 128 regular files totaling 143,874,468 bytes. Its sizes and membership matched the report. The lobby PNG and index matched their recorded digests. The lobby, packs and build identifiers matched the commit. Independent SHA-256 over sorted relative path, LF and file bytes matched the project's site hash in the [pin](pin.json): 7ea88bcc653f10d743b35d3933ea320d42a301ac78b68868575e50a544a938ff.

The [delta](delta.tsv) against the [BF inventory](https://github.com/BrandonChurch93/VR-Poker/blob/d290338042849eccff591960fd120a4be87fbe41/tests/B15757/site.tsv) has 27 BF-only names, 27 BH-only names and four modified paths. The 97 identical files include the lobby image. The 31 changed or new BH files total 2,261,164 bytes. All 31 were compared byte-for-byte after packaging. Package SHA-256: 0d87f4f1c0c53c01068144ee573c4ae15320316ed351ab88d341474d278b0c32. No package or shipping assets are included here.

The separate inventory utility initially failed to parse because of copied line numbers. The authorized second invocation passed after removal of those numbers, without repeating either stock command. The source checkout remained clean. [File checksums](SHA256SUMS) cover this evidence.
