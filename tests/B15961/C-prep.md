# C preparation and seal stop

Source e5bfc791593ec88c03d1420a3e55dfc994cd6743, tree 140bc7d41713b1d9669d8b446fabb034db5a6919. A comment moved in src/faces/wordless.ts from parent 74d34482210856925aa1c2b765052797d6907bbd; no executable difference. No earlier C packaged run found in the available history. Same sparse pattern as H. Fresh detached checkout, existing dependencies copied after both package files matched. No master in the checkout. The external manifest and all 15 copies passed verifiedNames. Public Git tree 9b3d275849ff1fefce3391349e7805eee86095b0, clean.

21 December 2026, Mountain time. Observed elapsed time in seconds. Free bytes are from before each stage.

| Start | Stage | Estimate / stop | Free bytes | Elapsed | Exit |
|---|---|---:|---:|---:|---:|
| 01:27:38.820 | Prepare worktree | 45 / 90 | 15,470,006,272 | 5.846 | 0 |
| 01:27:46.349 | npm run build:play | 40 / 80 | 14,643,134,464 | 21.541 | 0 |
| 01:28:09.620 | First external seal command | 25 / 50 | 14,490,894,336 | 0.105 | 1 |

Build reported 3,162 audio members, 657 faces, 76 sidecars, 21 audio packs, 128 files and 143.89 MB total. The independent seal command did not run its checks: the author copied line numbers into the script, SHA-256 b22413e39664bb2af44b3942f87ad3817a1c549d73f0d217908cd5a475ffb922. No C.tsv or observer start at this stop. No rebuild.

```text
seal-C.cjs:1
1   const fs=require('node:fs'), assert=require('node:assert/strict'), crypto=require('node:crypto');
    ^^^^^
SyntaxError: Unexpected token 'const'
Node.js v20.20.2
```

[Malformed guard as text](malformed.txt). After separate authorization, the [corrected guard](seal-C.cjs) matched the actual H guard (SHA-256 dda981267add272740b27ca1e75ed1297aec387c81d4bc3ded5a798a600992b5) byte for byte after replacing only the full product commit and /site.tsv with /C.tsv. Corrected SHA-256 af6bcd8819a74f8074d77fda18c8c58f4e9c11078d8415a8fc514392a4d8901c. Both guard and observer passed node --check. At 01:28:27.623 MT, 14,490,886,144 bytes free, one corrected verification took 0.804 s (25 / 50 s), exit 0. All 3,162 packed audio entries matched public bytes. Full stamp, clean tree, index, build list, sizes, short commit and empty failure list checked. [Inventory](C.tsv) SHA-256 5d9f4cca50f5eb6dd9bf311d36ef0a80492942506e7480d2444357a319572a27.
