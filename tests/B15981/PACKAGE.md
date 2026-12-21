# K: sealed stock play package

[K](https://github.com/BrandonChurch93/VR-Poker/commit/099d9cb764aa6362d695fb55b127674687781539) at lead/join-b15980, tree 3ab7d8f6e4fad7a44c0e6c12a6622334b716ad6f. Detached sparse checkout, clean before and after. Four files differ from J: Donnie’s glasslane and man, shop system, offline mixer. Public tree 9b3d275849ff1fefce3391349e7805eee86095b0 (3,897 files). Copied local dependencies after both package and lockfile comparisons, no install. No reference masters in this checkout. verifiedNames checked all 15 external copies and the manifest identity. This is not a hostcheck, visitor result or deployment.

| Dec 21 2026 MT | Stage | Estimate / hard stop s | PGID | Available bytes before | Elapsed s | Exit |
|---|---|---:|---:|---:|---:|---:|
| 01:43:10.908 | Checkout, verify | 45 / 90 | 31502 | 11,464,523,776 | 8.528 | 0 |
| 01:43:21.132 | npm run typecheck | 20 / 40 | 31679 | 10,621,702,144 | 10.238 | 0 |
| 01:43:33.461 | npm run build:play | 40 / 80 | 31814 | 10,621,698,048 | 22.551 | 0 |
| 01:43:59.701 | External guard, syntax, seal | 25 / 50 | 32372 | 10,469,453,824 | 0.908 | 0 |

One start per stage, memory and disk checked. Available after seal 10,469,421,056 bytes. [Inventory](K.tsv): 128 files, 143,891,826 bytes total, largest packs/audio-12.59ccbcad.bin 8,276,780 bytes, first code 7,472,463 bytes (not network first load). No build failures. The build checked 3,820 embedded members; 657 faces, 76 sidecars, 946 Opus, 946 MP3, 1,270 timing files and 21 audio packs. Lobby metadata: 099d9cb764, rough, seed 2, night.first, 1280 × 720.

The [guard](seal-K.cjs) was byte-compared with [J’s guard](../B15970/seal-J.cjs) after changing only the full commit and inventory filename. It verified the clean stamp, build and pack identity, file list and sizes, stripped manifest and all 3,162 audio entries against public. Site digest covers each sorted relative path, newline and raw bytes in order.

| SHA-256 subject | Value |
|---|---|
| site | f73ee1bb03f5a2fd930d99caafe80e367ec3ee5cc9634be2342146a9c2a2bd05 |
| K.tsv | 8258307a8e2f7372e87d3c4c33f30e25a980dd31822b6f087657691d18d707a4 |
| index.html | d8ada8ec2d7331937b2fcdc96fe47cf704c76e59c611d079b76be7ecbd794f01 |
| seal-K.cjs | f4248d37017a082a58c66ee164ee0b36ea4833f503ab15bbe4cc1556f6413480 |
