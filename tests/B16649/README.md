# B16649 — every-tick player grips

All 17 configured core grips passed on the first stock run at [2e602d67086cfc51983c3cb6ac78d2d198446e10](https://github.com/BrandonChurch93/VR-Poker/commit/2e602d67086cfc51983c3cb6ac78d2d198446e10), tree `f7cad0d3da7551aebf0d761c7385950d7df31d36`. This measures scripted grip behavior, not physical headset use, sound, night play or the separate bilateral shop-item matrix.

## Run

December 21, 2026, UTC. Each start required 5 GiB free plus the projected growth. No retries or overruns.

| Start | UTC | Estimate / cutoff | Growth | Available before (bytes) | Exit |
| --- | --- | --- | --- | ---: | ---: |
| [Setup and input hashes](prep.log) | 15:43:58–15:44:05 | 120 / 240 s | 2 GiB | 14,426,337,280 | 0 |
| [Stock hands](hands.log) | 15:44:08–18 | 60 / 120 s | 256 MiB | 13,555,675,136 | 0 |
| [Data-only comparison](audit.log) | 15:44:29–30 | 30 / 60 s | 128 MiB | 13,541,879,808 | 0 |

Fresh detached sparse source; package and lock byte-compared before copying the existing locked dependencies without Vite caches. Node 20.20.2, npm 10.8.2. The detached out/work copy (tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0) verified 15/15 before and after. VRPOKER_REFERENCE_COPY pointed to that copy. No originals checked out. Git status clean before and after.

Ran `npm run hands -- --out out/work/B16649/hands.json` with a new output directory. Elapsed 10.001 s. No speed change, browser or rendering. The 15 bench routes use seed 11. The scripted right fan uses 4 and the right mouse lamp chain uses 2, as defined by [the stock routes](https://github.com/BrandonChurch93/VR-Poker/blob/2e602d67086cfc51983c3cb6ac78d2d198446e10/tools/lib/grip-routes.ts#L51-L133).

## Independent comparison

Compared the [raw result](hands.json) in order against config.hands.coreGrips and the 17 expected kinds. Each row was measured and passed, with no reasons and heldIn equal to its core grip. Each console payload matched the corresponding numbers. At 60 Hz the routes covered 3,886 ticks, 2,436 held. The fan measured 805 card-ticks and returned all five cards. The lamp chain pulled once by 55 mm and released with the pending choice unchanged.

| Measurement | Worst result | Configured limit |
| --- | ---: | ---: |
| Finger depth, cigar cutter | 3.89 mm | 4 mm |
| Thumb distance, fan | 7.333 mm | 8 mm |
| Blend | 7 ticks | 7 ticks (rounded from 0.12 s) |
| Rest error | 0 mm | 2 mm |

Minimum hand and head clearance were 36.707 mm and 249.1 mm respectively. No positive felt penetration. The output Git blob matched [B16470](https://github.com/BrandonChurch93/VR-Poker/blob/e3b96d2c942adbfa3aaabca8419d2583fbb3565c/tests/B16470/hands.json), as did the SHA-256 of the 17 PASS lines including line feeds: `0ad8679c4e8155964a9cb9626859c0b0396295621aeea2ec27636de2b0aa9394`. [Checksums](checksums.txt) list Git blob, SHA-256, then path for the logs and JSON.
