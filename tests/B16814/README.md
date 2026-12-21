# B16814 — combined development verification

Pass on [955273a9832406cf65a41f410c07c4dd4d153f99](https://github.com/BrandonChurch93/VR-Poker/commit/955273a9832406cf65a41f410c07c4dd4d153f99), tree `eaf4a8d8efc4d9f0d0210d042dacd3960d7237cb`. The three parent hashes, source and test blobs, and SHA-256 values are in setup.log. scope.json compares this join with bceb46ab. Tests ran in a separate clean detached checkout, not on the evidence commits.

## Three starts, December 21, 2026 MT

1. 10:49:19–10:49:52, 4/8 min estimate/limit. `timeout -k 5 480 bash setup14.sh join14`. Fresh sparse checkout; detached reference copy from blob IDs, 15 checksums and 14 configured keys verified; package hashes checked and dependencies installed from lock. No approved originals checked out.
2. 10:50:07–10:52:20, 7/14 min. `timeout -k 5 840 bash check14.sh units`. Strict project typecheck passed in 10.514 s; 291/291 tests passed across 25 files in 121.500 s wall, one worker, no skipped cases. See units.log for the full selection and results.
3. 10:52:31–10:56:12, 9/18 min. `timeout -k 5 1080 bash check14.sh shaders`. Unmodified tests/room.shaders.test.ts passed 2/2 serial in 220.459 s wall. Rough 30.923 s: 142 compiled, 71 linked, wall RGB 117/84/60. Film 181.051 s: 216 compiled, 108 linked, RGB 116/83/59. Each drew a developed print with six slots, zero shader, console shader or GL errors. The bundler emitted an inlineDynamicImports deprecation warning.

The external drivers are saved as text. Each start captured stdout and stderr together. Free space was 9,600,790,528 bytes at setup and 8,309,858,304 at the final check; projected growth checks reserved 5 GiB. No retries, substitutions, repins, release or deployment.

## Coverage and limits

- Review: 117 passes. B16810 review-levels 7; stock sampler 40, talkreview 39, room 8, cardswhole 13 and radiosampler 10. This covers signed row differences, dry mix behavior, unavailable LUFS, measured click energy and card fit, not a listening assessment.
- Audio: 118 passes. B16808 interrupted 4; B16812 expiry 7; B16432 frozen-seat 4; B16436 frozen-graph 7; B16784 wake 8; B16788 lead 15; B16798 follow 9; livesound player 44, return 4, visibility 7; talk heldolder 6 and wordend-player 3. These do not establish native interruption frequency.
- Shop: 56 passes. B16809 can 2; B16811 natural 2; B16785 release 29; B16653 return-draw 6; shop vincekeeps 8, kept 5 and onecopy 4. Both natural cases (409 and 613) used the existing roll, settled on felt and allowed a new grip. B16809 remains conditional: the blocked-roll case does not establish ordinary-play throw readiness.
