# B15765 · Private smoke clamp variant

The only stock `npm run build:play` invocation exited [0](build.rc) in 21.860707336 s, from 23:28:04.737379990 to 23:28:26.598087326 MT on December 20, 2026. The estimate was 60 s and cap 120 s. There was no previous variant build identified, no retry and no lobby skip.

The [source change](https://github.com/BrandonChurch93/VR-Poker/commit/bd04d2aa93792f33eafb11bad4aa9feb8c76ad8c) from BF was one line in src/world/smoke.ts. The rough player shapes chunk contains the new max(0.0, …) lower bound on the smoke ribbon coordinate. This static finding does not establish any pixel difference attributable to the clamp.

## Build and seal

The [gate](build.gate) verified the detached commit, tree and source tree. The dependency copy, package hashes and reference copy matched, and no prior output was present. Free space went from 7,127,945,216 to 6,983,614,464 bytes. The checkout stayed clean.

The [log](build.log), [build report](build.json) and [stamp](dist.stamp.json) record 3,162 audio members, both probes, 3,820 embedded members checked, 21 audio packs, a lobby capture and no build failures. All 128 regular files matched the size report; total 143,874,146 bytes. No hidden entries or symbolic links. The stamp matches the clean commit and index. The lobby PNG digest and identifier, packs identifier, audio probes, pack paths and HTML entry were verified.

The [pin](pin.json) uses sorted relative path, LF and member bytes, independently compared with the project's site hash. The [inventory](site.tsv) contains per-file lengths and SHA-256 digests.

| Item | SHA-256 |
|---|---|
| Site | a618afd0dd576a5143c63264aac2509872f54c3dec9cf8b962fe9cfafd683dbd |
| site.tsv | ade3b318148d810bb1d869d278b368f7f87d6ba724351658e2543fa85fd95bab |
| pin.json | 78323a881e0bffc07faadaa80046141032646f38ea87149e218d348df242fd8c |
| index.html | 118dbaacc9644c6f3adbaef0deba65c65f2eab84fd6675ab0b0b84f8ff368100 |
| assets/index-DWsOLDqj.js | 3babba42824adb93c1429c2382d30766f808ab6009062e6ae221c22cd6e0c61e |

## Comparison with BF

The [delta](delta.tsv) uses the verified [BF inventory](https://github.com/BrandonChurch93/VR-Poker/blob/d290338042849eccff591960fd120a4be87fbe41/tests/B15757/site.tsv). There are 96 identical files and 27 JavaScript names unique to each site. Five shared names differ: index.html, lobby-still.json, lobby-still.png, packs/manifest.json and sw.js. New or changed variant members total 3,903,852 bytes. The total site increased 100 bytes, including 90 in the lobby PNG.

No runtime files are included. This is packaging evidence only, not a controlled shader comparison, film build, test run, browser visit or publication.
