# B15757 · BF private player build

One stock `npm run build:play` on clean detached `570624497894a5f88d80ea0c329435096ed11d2f` finished with [exit 0](build.rc) on December 20, 2026, 23:25:41.237279679–23:26:04.013554494 MT. Elapsed 22.776274815 s, estimate 60 s, hard cap 120 s. No prior BF build was found. No skip, retry, visitor session or publication. This is not the BD signal protocol or an audio-output result.

The [gate](build.gate) verified the commit, root tree `ec931b36d7113a096a3c152d7fc11b552bca6503` and source tree `440fa9c93b6ff6052da853f8e9ceb45ae38222c7`. No previous play site or dist existed. The external reference copy passed, dependency copies matched, and free space exceeded 5 GiB before and after. The checkout stayed clean.

## Package checks

- The [build log](build.log) records validation, 3,162 named sound members, 946 Opus, 946 MP3 and 1,270 timing files in 21 packs, both direct probes and 3,820 checked embedded members. The player build omitted 35 recording-only files. The six empty audio leaf directories are not files and are not included in the seal.
- The [build report](build.json) has no failures. All 128 regular files and their sizes matched the report; no hidden entries or symlinks. Total 143,874,046 bytes, largest 8,276,780, first code 7,458,502. These are not measured network transfers.
- The [stamp](dist.stamp.json) matches the clean BF commit and entry HTML. Lobby capture was enabled. The report, lobby metadata and pack manifest agree on the build identifier. The lobby PNG matches its recorded digest. The HTML names the entry chunk and both audio probes, all 21 audio packs, the audio index and both face packs exist.
- The [pin](pin.json) uses sorted path, LF and raw bytes for every member, cross-checked against the repository site hash. The [inventory](site.tsv) records path, length and SHA-256 with tabs and LF. Only evidence is included here, not the player site.

| Item | SHA-256 |
|---|---|
| Site | f523f99a5a04ee65d3c6031dc1d6d8bd203513cb1c57ac9e0d4d4495cfa34133 |
| site.tsv | 8a7ceec4d7c5e6afffda2ad4fef783e5758133fd8e21efdc04bcc680aedfdbd1 |
| pin.json | 837a37edcbc829b8fa635713bf21293e1de022ce804f3c20492689906bf562f9 |
| index.html | 14535e57a1c50cfe588978817db9fe2131e235106c6c81db00961c7fd198ac45 |
| assets/index-B293JMuN.js | 36ac6accd89b231d325aa7cf2a2a4b8fb451846f1747a4174e246cb87d0d3e10 |

## Offline comparison to AO

The [AO publication receipt](https://github.com/BrandonChurch93/VR-Poker/blob/87eaa10fd546c1a67ac2a606f2d923b384b85474/deliver/looks/B15579/receipt.md) identifies the [AO inventory](https://github.com/BrandonChurch93/VR-Poker/blob/c000f8750ecf86aac69f8e0db38dd7594ed898c9/deliver/looks/B15567/site.tsv), SHA-256 verified as `f3799543e9e7ed756aac520904182b000f3de7b23bcc61d66cae227138b840a1`. No live host was queried. The [full delta](delta.tsv) and [compressed list](delta.tsv.gz) describe differences, not deletion instructions.

- 92 paths are byte-identical, including the lobby PNG and audio packs. Four common paths changed: index.html, lobby-still.json, packs/manifest.json and sw.js.
- 32 JavaScript paths occur only in BF; 32 occur only in AO. No file was removed from AO. The 36 changed or new BF files total 2,525,621 bytes, or 881,418 bytes summed after individual level-9 gzip compression. Neither estimate includes protocol overhead.
- Both packages contain 128 files. BF is 12,887 bytes larger. The gzip list decompresses byte-for-byte to delta.tsv; it contains no runtime assets.
