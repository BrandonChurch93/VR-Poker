# B16753 — private directory restore

MEASURED Dec 21, 2026 MT. Cold loopback startup passed 14/14 before and
14/14 after selecting the rollback copy. The restored site matches all
212 historical paths, lengths and SHA-256 values. The switch was a harness
directory argument between independent runs, not a hosted or atomic cutover.
No production operation, warm-client proof, gameplay, transfer or archive work.
The [B16744 archive mismatch](https://github.com/BrandonChurch93/VR-Poker/blob/0cda16391017dc6b4858424b60fa86007dae06af/tests/B16744/receipt.md)
remains unresolved.

## Three starts

| MT | Estimate / hard stop (min) | Result |
| --- | --- | --- |
| 09:41:58–09:43:02 | 8 / 16 | New detached 3621e09, npm ci and stock build:play |
| 09:43:06–09:43:28 | 5 / 10 | Independent copies, pointer active, strict check, rehash |
| 09:43:32–09:43:53 | 5 / 10 | Revalidate, pointer rollback, strict check, rehash, compare |

[Selected output](measured.log) includes UTC times, free-byte gates, worktree
stamps and both checks. The workspace prefix is replaced with a placeholder.
Each start had at least 5 GiB free beyond projected growth. One render at a time.

Development 3621e09e0629250c6bf2147fc239e8b9a985725f,
tree d4ed67c608e363686626dd885d42b41a678a3171, sole parent
edca8df729a99e8aea8b23bd44518634c69ebfeb. Same sparse selection as
[B16421](https://github.com/BrandonChurch93/VR-Poker/blob/c0d1805c2a5e42336f6f0f6b17585c4eeb162f94/tests/B16421/receipt.md).
Copied blobs by ID from pinned tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798
into a new external out/ folder. Verified MANIFEST.sha256 Git blob
2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, all 15 checksums and 14 configured
picture names, set VRPOKER_REFERENCE_COPY. No originals checked out.
Clean root npm ci --ignore-scripts --no-audit --no-fund, npm run build:play,
default lobby, clean full stamp. The pre-existing rollback source was the
B16744 rebuilt folder verified against [site.tsv](https://github.com/BrandonChurch93/VR-Poker/blob/c0d1805c2a5e42336f6f0f6b17585c4eeb162f94/tests/B16421/site.tsv), not an archive.

Each root copied once to a distinct fresh directory under private out/B16753.
Stock node tools/hostcheck.mjs --strict --skip-build --dist ABSOLUTE_COPY
--record EXTERNAL_JSON, first from development then from clean
cece056a0cf90915b5db718778a6035ee3182cf6. Same hostcheck Git blob
3da0f437a39a60c8fa4295e8802034ef80ee0610. No --live. cleanBuild false is
expected because neither check ran a build. The second pointer selection was
conditional on the first passing. No symlink, overlay, rename or replacement.

## Identity and startup

| Selected copy | Site files / bytes | Button files / bytes / seconds | Ready files / bytes / seconds |
| --- | --- | --- | --- |
| active | 131 / 143,974,659 | 32 / 7,553,654 / 0.567 | 104 / 70,624,823 / 9.566 |
| rollback | 212 / 167,095,191 | 32 / 7,524,522 / 0.544 | 104 / 70,594,718 / 9.411 |

No missing or outside requests. Ready is uncapped, button limit 25 MB.
Each before/after scan validated clean source stamps, safe relative names,
no case collisions, regular files with single links, 770 distinct device/inode
pairs across four trees, 21 directories per tree at 0700, every file 0600.
Source and copy hashes unchanged throughout. Sorted relative path + LF + raw
bytes site SHA-256:

- Active 5bc74ad80b969180d627a0bf38750661e6a337f5ebfd23834d5feb091581e427.
  [Inventory](active.tsv) 0b6f77ae7c0696783668e01468fe5b0859fa12d0a7f727d6cfc1809649d1d813.
- Rollback 7599d27db9aa7f9973d9e600701377ac9c2a0497b4995767d79245c67b98aab8.
  Inventory 205d6cdde0a19b139d482e618c723c7e87f9822d38623e449dde380aafa650c1.

## Compatibility risk

[Delta](delta.tsv) fields: category, path, development bytes and SHA-256,
rollback bytes and SHA-256. 81 identical paths omitted. Four shared names
differ: index.html, lobby-still.json, packs/manifest.json, sw.js. No other
shared-content conflicts. Only arithmetic, no union made:

| Selected base | Other paths absent | Additional bytes | Hypothetical 258-path total |
| --- | --- | --- | --- |
| Development | 124 scripts and three audio members | 28,974,437 | 172,949,096 |
| Rollback | 46 scripts | 5,853,902 | 172,949,093 |

Both totals fit 400 MB; largest member 8,276,780 bytes fits 10 MB.
Each total keeps its base's four mutable files. A reverse retention set
would no longer be the exact 212-file site. In development, 23 of the 46
development-only scripts were requested by the button and 43 by ready.
The three absent from that ready request list were assets/build-Cebw8WTz.js,
assets/draw-CM7UYDWt.js and assets/viewer-BrtLnsAX.js. If an already-open
development client later needs an uncached development-only path, the exact
rollback directory lacks it. Whether such a request actually occurs, cache
survival, listening, headset behavior and production access are UNKNOWN.
