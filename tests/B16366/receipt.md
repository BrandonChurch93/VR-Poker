# B16366 · Watch withdrawal on B16361

MEASURED: 215 tests passed in 23 files, none skipped, in one serial invocation (433.02 s). **Typecheck failed** before Vitest: the sparse checkout omitted parts/PARTS.json, so tests/room.build.test.ts:6 and tests/room.shapes.test.ts:9 reported TS2307. The pin contains that file (blob 54566e61340e4d53602a993d4de28f6f2056fea9). This is not a green typecheck or evidence of a missing file in the commit.

Pin: lead/join-b16361 eceb7df972c9a4cd24ce2df2eaf4ec9d8dd18f08, tree 07aba5fbd2abd60ad7f968896f7072b4e811f6b8, parent e5d02889d07fc7ae0066fb58d4330317eacdce5d. Empty porcelain before install, before each check and after testing. No writers, overrides of stock thresholds, game changes or status edits. Only after the checks did this evidence enter the checkout.

## What the checks showed

- B16355: Help opened at tick 4881 and closed at 4957. W at 4978 (+21) left the watch up for the return, then down at first free tick 4999. Only those two Help presses and sounds occurred; the player's turn stayed pending. The second test covered newer input and cancellation. B16341: six watch-button cases passed, including one modeled start after 60 ms of clock advance, delayed decode and suspension. The tap, release, reconnect, focus and motion guards ran with these.
- B16349: 21 jacket histories had matching live and offline positions, at least 28,785 active samples each (>500) and worst normalized stereo residual 1.074e-7 rounded up (<3e-7). Both tiers ran the paired pose checks, including the 5 mm bound where applicable. B16349_SAVE=1 saved only ignored out/work/B16349-settled data. B16348: 12 blade cases and 8 metal-bound/fallback cases passed, including the 0.085 m tip and 7-decimal geometry checks.
- Addendum 015: rough compiled 142, linked 71, wall RGB 117/84/60; film 216, 108, 116/83/59. Both exceeded zero programs and a maximum wall channel of 30. Each had six slots, a developed photo drawn once and zero shader, console-shader or GL errors. The bundler deprecation warning remains in the log.
- Both played inventories matched stock generation in memory (17 and 11 tests). The files list 89 game rows playing, 48 shop/music rows playing with files and tape.load code-only. The 11 startup and 44 live-player tests passed. UNKNOWN: physical Quest behavior, listening quality and the full night. This is a bounded check, not visual approval or a release verdict.

## Starts · Dec 21 2026, America/Boise

1. 05:40:56–05:40:57, 10 min estimate / 20 limit, exit 1. Shallow no-checkout clone; explicit git fetch --stdin for object IDs failed with bad revision. See setup.log.
2. 05:41:04–05:41:14, 10/20 min, exit 1. Git promisor lookup by ID obtained all 16 objects. Sparse branch creation left an empty index and the helper unavailable. setup2-excerpt.log omits only the unpopulated checkout listing.
3. 05:41:26–05:49:21, 15/30 min, aggregate exit 1. git read-tree -mu HEAD populated the configured sparse checkout with no references directory. Stock prepareReferences copied from blob IDs under out/work, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 verified, sha256sum -c 15/15. Root audio/FORMAT.json, both package files and eight rough/film GLBs matched Git. Locked npm ci exited 0, npm run typecheck 1, npm test -- --no-file-parallelism 0. Each started above 5,368,709,120 free bytes. No retries. validation.log records precise timestamps, bytes, paths, versions, commands and results. B16329_COMPARE, FACES_HEAD_DIR and FACES_BODY_DIR unset.

Recorded by B16366. SHA-256 of the adjacent evidence:

    a9f68e148c94f649438e0bea0a9b3b420ddcf56fdee5c7c48332b584c140d772  setup.log
    8a944b3ddbca516077412b66576458bba72e37e562e0c0a1669f3406d0057d09  setup2-excerpt.log
    8a5ea0e45aff5d652a26cb4b5100ef77a3fdd086a7e763da4ffe703ac26d4ea3  validation.log
