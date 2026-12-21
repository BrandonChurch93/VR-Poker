# B16744 — isolated reproduction from Git

MEASURED Dec 21, 2026 MT. **Site PASS, archive FAIL.** All 212 relative paths,
lengths and SHA-256 values match the [B16421 site](https://github.com/BrandonChurch93/VR-Poker/blob/c0d1805c2a5e42336f6f0f6b17585c4eeb162f94/tests/B16421/site.tsv).
This checks historical bytes against Git evidence, not a fresh visit to a live address.
No previous build folder, original archive or transferred artifacts were used.

## Three starts

Fresh isolated machine, serialized; estimate/cutoff in minutes. [Selected output](measured.log)
includes disk gates, pins, stamps, build summaries and the failed archive assertion.
At each gate free space exceeded projected growth plus 5 GiB.

| Start | MT | Estimate/cutoff | Stock build | Exact files | Bytes |
| --- | --- | --- | --- | --- | --- |
| X | 09:35:59–09:37:05 | 15/30 | 23.1 s | 128/128 | 143,885,373 |
| AI | 09:37:09–09:38:14 | 10/20 | 22.3 s | 128/128 | 143,906,960 |
| cece + assembly | 09:38:17–09:39:26 | 12/24 | 21.6 s | 131/131 | 143,944,557 |
| Combined in third start | before archive assertion | — | — | 212/212 | 167,095,191 |

Separate shallow detached trees, sparse patterns per [B16421](https://github.com/BrandonChurch93/VR-Poker/blob/c0d1805c2a5e42336f6f0f6b17585c4eeb162f94/tests/B16421/receipt.md).
Verified reference tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 by metadata;
materialized blobs by ID into three fresh external out/ directories, never checked
out originals. MANIFEST.sha256 blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0,
15/15 digests and all 14 configured names checked per copy. Set VRPOKER_REFERENCE_COPY.
Node v20.20.2, npm 10.8.2. Each root: npm ci --ignore-scripts --no-audit --no-fund,
then npm run build:play with default lobby still. Clean status before and after each
build; full commit stamps with no changes, default seven-character abbreviations.
No source edits, test runner, other shots, uploads of assets, account actions or deployment.

The same three input files matched each checkout's Git blobs. SHA-256:

| Path | Digest |
| --- | --- |
| package.json | 6fec479f89811a1ed9ad96a4e149baae8b1b90e97b047166c49546d8db053367 |
| package-lock.json | 9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098 |
| audio/FORMAT.json | 8718aad273bbfe60f6bc1868bdc33ca02b998040f47ca76d3429fbbe319eab62 |

Unmodified stock output roots relative to the private workspace and site SHA-256:

| Root | Digest |
| --- | --- |
| out/X/out/work/play/site | 0f20ad1ee48c12e7b8ec3303937485fad9af261b9dd0a5c7747bcc570b94027d |
| out/AI/out/work/play/site | 1fc072ab87d1a3775339a684d74f10ff2d76f7ccf6111372a9e55201d11e9746 |
| out/cece/out/work/play/site | c8a7aa10527ef9e29a5030b0f65b725f16256920c3fb4df1c6de81f2ad884fc9 |

## Inventory anchors

Each block: source commit and tree, historical inventory commit/path and Git blob.
Full inventory SHA-256 and site digests are in measured.log. Inventory bytes are sorted
path TAB length TAB SHA-256 LF. Site hash feeds path, LF, raw file bytes, in order.

- X b95e17eb6c27c5aad5ef266e36aea3328a3a64bd / 35f373b02d44c23b06462f0658eafa27a4b99d9d.
  a5d33ce1e80d8256fa9ef6076af13c1aceadcd11 tests/B15925/site.tsv 89594cd36a1312db60b4aa44e61772892e4d4016.
- AI 04558ed03a54a82bb3687d14c869b74be0e0c641 / 102dab14859aff35d4e47778cfc1f4b4ae4134a2.
  b1ce4c77a56a1c545aeb33d3c1fe5641825451c4 tests/B16199/site.tsv 836cba09e381ef862ad1a6cf28e9c6fd228e2a92.
- cece cece056a0cf90915b5db718778a6035ee3182cf6 / 7ae22a67a48c0a6f40cfacb523113a6811a54023.
  c0d1805c2a5e42336f6f0f6b17585c4eeb162f94 tests/B16421/pristine.tsv 5670472aa82b0164f8d1f980d3e5b81239004128.
  Same commit and directory: retained.tsv da06f37d811de0803542762802089b51d94c50c0;
  site.tsv 31157f9a08ac482a3a4f93f1e9178a4355e59119.

Rehashed X and AI during start three. Rejected unsafe paths, symlinks and case collisions.
Checked shared immutable content pairwise by byte comparison. Kept cece index.html,
sw.js, audio/manifest.json, packs/manifest.json and lobby-still.json. Preflighted
retained.tsv and combined inventory, then copied cece separately and exclusively added
43 AI scripts, 35 X scripts and three X audio members. Rehashed the resulting folder:
7599d27db9aa7f9973d9e600701377ac9c2a0497b4995767d79245c67b98aab8.

## First mismatch and custody

Fed the first inventory column to GNU tar 1.35 -C union --owner=0 --group=0
--numeric-owner --mtime=@0 --format=gnu -cf - -T - and gzip 1.14 -n -1.

- Expected [archive](https://github.com/BrandonChurch93/VR-Poker/blob/c0d1805c2a5e42336f6f0f6b17585c4eeb162f94/tests/B16421/archive.sha256):
  137,837,812 bytes, e6da6e849a470c59f6c44b9406b679be3b62db49a63f04a551cbc6afb455bb16.
- Actual 137,838,386 bytes, 90b1135e1561acd194cda8bcc81b1b2b04ea406f828cb624b487bb3b49e346f2.
  Exit 1 at compressed digest assertion. Stopped before archive member comparison and
  post-seal rehash. No retry.

Read-only mode census: each of X, AI, cece and union has 21 directories including the
root, all 0700. Every file (128, 128, 131, 212 respectively) is 0600. Private umask
077 is consistent with new files created from 0666 and directories from 0777.
Stock tools/build.mjs, tools/lobby-still.mjs and tools/lib/play-site.mjs write
generated files without explicit modes. A 022 mask would normally give 0644 and
0755 for new entries; copies can inherit source modes. The tar list contains only
regular files: it preserves their modes, not directory headers. A different file
mode can therefore affect the compressed digest even if every site byte matches.

Historical modes and mismatch cause UNKNOWN. X, AI, pristine and stage inventories
each have only three columns (path, length, SHA-256); retained.tsv adds origin.
None of the three historical seal.json records specifies permissions. No host
permissions can be inferred from these checksums. No historical archive was opened.

The private agent machine retains out/{X,AI,cece}/out/work/play/site, out/union and
out/B16744-stage.tar.gz for this working window. These are rebuilds, not originals.
Original custody elsewhere UNKNOWN. No transfer or persistent storage implied.
Only the matched directory on this machine is available here for a separately authorized
future operation after revalidation; the compressed file is not an identical rollback seal.
