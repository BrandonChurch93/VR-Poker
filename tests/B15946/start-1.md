# B15946 — start 1: setup failure

The first process exited 1 during module resolution, before the observer body ran. This is a setup failure, not a result for gameplay, sound or the product.

- Tested commit: b067b3b9aa78cc7284922575dd187e229deb4124, tree f362e3f6d480c4aaebdeb8548e1e1d54440b6242. Only tests/B15946/continuous.mjs added to 6dac2d125d31a215f4a4eb8b8c71c683f4d5cc31. Clean before and after.
- Command: `timeout -s KILL 360s node --max-old-space-size=4096 --import tsx tests/B15946/continuous.mjs`. Estimate 180 seconds; hard cutoff 360 seconds. Node 20.20.2.
- December 21, 2026 MT: 01:13:37.749240175–01:13:38.564203541 (0.815 seconds). Free disk 16,810,037,248 bytes before and 16,806,834,176 after. Available memory 7,596,134,400 bytes before.
- First error: `ERR_MODULE_NOT_FOUND` importing audio/FORMAT.json from src/sound/index.ts. The file is in the pinned tree at blob 32db6a0b515180eb46200ead3eaf40f857f2bd29 but the checkout omitted it. The installed Git accepts `--no-cone` for sparse-checkout set, not add. I missed the unsuccessful addition before launch.
- Standard output and error SHA-256: 18714b8f029785157c60186453df2dbfafda07cd14be713cb61d9cc98f80a552. All 3,163 production audio paths including the manifest matched their Git blobs; this did not verify the separate audio format import. External reference copy: 15/15 digests matched.
- Process starts: 1. Engine starts: 0. Seed 1987 requested, zero ticks, no inputs, no observed fees or balances, no sale, payout or exit. Mixer not reached: used and missing counts unknown, not zero. External service fees $0, no paid calls or audio generation. No attempt at a full night or release gate.
