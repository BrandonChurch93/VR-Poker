# B15821 · audio candidate seal

On December 21, 2026 (MT), the clean detached [7efaebf](https://github.com/BrandonChurch93/VR-Poker/commit/7efaebf1373340255014d140fe6ee6024e8f548a) build used the [pinned tree](pin.json), src 5fde63c5d88b305b0090bfab155226d400aed28f and src/sound add19964c73913a46ddf5016648b5342acaf0cfa. Its parent is 24e3aa946d1ab234cf563e07b7bb93c9f75f38e9. The fresh filtered sparse checkout had no prior output. Node 20.20.2, npm 10.8.2; a private copy of BI dependencies followed exact package and lock comparisons. The separate verified out/work copy matched 15 checksums. No reinstall or sound generation.

Each step below started once and exited zero. Matching .time files record before and after ISO time, clean status and free bytes. The paired .rc files hold exit codes.

| Operation | Estimate / limit in seconds | Result |
|---|---:|---|
| [sound:played --check](played.log) | 10 / 20 | 89 of 89 played |
| [sound:played --shop-music --check](shop.log) | 10 / 20 | 49 rows agree, including tape.load with no file |
| [typecheck](types.log) | 20 / 40 | tsc --noEmit |
| [build:play](build.log) | 40 / 80 | [Embedded; no failures](build.json), [clean stamp](dist.stamp.json) |
| [Inventory](inventory.log) | 10 / 20 | 128 paths, 143,878,981 bytes |
| [Archive seal](seal.log) | 15 / 30 | Full and BJ-relative tar payloads rechecked |

The [site inventory](site.tsv) gives each sorted relative path, length and SHA-256. The [pin](pin.json) binds its exact TSV bytes and the project's site hash over path, LF, file bytes for each path. Against [BJ](https://github.com/BrandonChurch93/VR-Poker/blob/cb421301d794a71b2e59bc953fc0ccbd10a1186e/tests/B15789/site.tsv), the [delta](delta.tsv) retains 97 unchanged paths and supplies 31 new or modified paths (2,265,677 bytes). The two private archives used sorted ustar members with numeric owner and group zero, mode 0644, epoch timestamps and gzip. Verification checked the stored compressed bytes, member order, length, hashes and extracted bytes against this build.

The [audio comparison](audio.json) found all 21 audio packs, audio index, emitted manifest, decoder probes and both face packs identical to BJ. The packs manifest differs only in commit. Every indexed audio range was checked for contiguous coverage and matched against public bytes and Git blob IDs. The raw manifest minus listenFirst and record serialized exactly to the emitted JSON. The audio.tsv SHA-256 matches the [previous serialized member table](https://github.com/BrandonChurch93/VR-Poker/blob/cb421301d794a71b2e59bc953fc0ccbd10a1186e/tests/B15789/audio.tsv), so that table is not duplicated here.

This is evidence for the private release package, not a shader, listening, recovery, live-play or deployment claim. [Checksums](SHA256SUMS) cover the files in this receipt.
