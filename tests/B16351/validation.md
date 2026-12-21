# B16351 · Clipper contact on the joined game

MEASURED: Typecheck passed. One serial Vitest invocation passed all 210 tests in 15 files with zero skips or failures. The clean commit before and after both checks was b6a8d28277681f9646b3fec26788ba730a659297, tree db0c045beb91607d5c3e89f8aa206fa943a7226f. Its only changes from ddbdcb79534348b946961f86b3e85ccba1a8dfc9 (tree e55d954833799a4fa0c233eaf4ed95aa0065e47f) are generated line citations.

## What ran

- Addendum 015 room shaders (2): rough compiled 142 and linked 71, wall RGB 117/84/60; film compiled 216 and linked 108, wall RGB 116/83/59. Both had a developed print and zero GL, shader or shader console errors. The stock deprecation warning is in the log.
- Hair map (20), clip zone (30), B15641 grey (5), B16348 teeth (12) and fallback (8). Both tiers' assets were present. The film map matched byte for byte. The rough comparison is descriptive, not a match requirement: differing cells out of 288 were Sal grey 8, Sal grown 13, Vince 18, Donnie 146 (no rough hair mesh).
- Ring (8), watch thaw (6), tonic continuity (20), catch (1), tonic seam (15), played inventories (17 and 11), live player (44) and format startup (11). Modeled audio and controller results do not establish listening quality or real headset behavior.

## Attempt record

1. Preflight, 5 min estimate, 10 min limit. Dec 21 2026, 05:24:31–05:24:42 America/Boise. Fresh branch from the exact new pin using the same locked B16346 install; no dependency changes. Stock verification reused the isolated 15/15 copies against the unchanged reference tree. Root audio/FORMAT.json, package pins and eight GLBs matched Git. See 51-preflight.log.
2. Joined checks, 8 min estimate, 16 min limit. 05:24:42–05:31:09. Stock writers returned 89/89 and 48/49 (existing tape.load code-only row). Only src/shop/hears.ts line numbers changed. After reporting drift, the two verified writer outputs were committed with the stock hook. Typecheck and the explicit serial file list ran once each with B16329_COMPARE, FACES_HEAD_DIR and FACES_BODY_DIR unset, no test-name filter or overrides. Vitest elapsed 348.53 s. No retries.

The adjacent logs retain original output, timestamps, free bytes and exits for the checks. All started above 5 GiB free. This is bounded joined validation, not a full-night run or a visual approval.
