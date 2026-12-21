# Six stock shop files on AA

**163 of 163 passed** in one selected unit run on [AA](https://github.com/BrandonChurch93/VR-Poker/commit/38b065a970f7f1f2a908da40ab3e6cd4b804015d), 21 Dec 2026. Tree `36da0f28c816cb65581df3c699bbafd348f63392`, parent `39684bab3ef9e4507860bd92180105c96fece8f8`. No other project, snapshot update, browser render or release gate was part of this result.

| tests/shop.*.test.ts | Passed |
| --- | ---: |
| items | 8 |
| comeback | 4 |
| gags | 135 |
| disposal | 7 |
| flow3d | 3 |
| buying | 6 |

The 135 include 125 named gag press/event/response cases. The separate buy.short test within that file passed in 6,817 ms. [Verbose output](shop.txt) contains individual results, the exact command and process accounting. Its SHA-256 is `e31b696e73385bbe27ca507f87daa7adca4f5f086a5fb31d44183a3e8e3b6323`.

## Controls

- [Preparation](prep.txt): one 13.407 s sparse setup (90 s estimate, 180 s group kill limit). All 8,690 checked-out tracked files matched their Git blobs. Reused locked dependencies after comparing package and lock files, checked all nine direct versions. External copy verified 15/15.
- One worker, no retries or cache, stop at first failure, stock test timeouts. A dedicated group started at 09:59:38.879 UTC with 10,656,837,632 bytes free after a fresh external-copy verification. Estimate 360 s, group kill limit 720 s. Vitest 241.82 s; external wall 244.300 s, exit 0. Working tree clean before and after.
- Logs are from a detached AA worktree. This evidence-only branch adds no product or test changes. Not a full-suite result.
