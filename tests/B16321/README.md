# Joined fold and return checks

On December 21, 2026, the clean joined commit `046997a4676188e5d3a6ac71ede749528652ee55`, tree `501296b9643e0049bd621eb739bfb867b371495f`, parent `9bf95752767eeee7c333549b71748c4058ce982a`, passed typecheck and all 737 tests in the 14 requested files. The checkout was unchanged after testing. This does not test the rest of the game or a physical headset.

| Start | MT | Estimate / cap | Elapsed | Result |
| --- | --- | --- | --- | --- |
| [Prep](16321-prep.log) | 04:47:45.980 | 90 / 180 s | 1.809 s | Exit 0. Verified the 15 copied checksums, pin, dependency versions, 14 input hashes and two sampleTick sites. |
| [Typecheck](16321-type.log) | 04:47:50.537 | 120 / 240 s | 9.897 s | Exit 0. |
| [Mixed](16321-mixed.log) | 04:48:02.609 | 420 / 840 s | 254.041 s | Exit 0. Vitest reports 251.19 s. |

One serial Vitest invocation with its own file ordering. Counts include each group's guard file: B16319 113, B16318 89, B16309 377, B16299 80, B16281 31, B16267 23 and B16251 24. No retries, product edits or changed assertions. Each process group had a three-second termination margin inside its cap. Free disk exceeded 5 GiB at each start.

```bash
git fetch --depth=2 --filter=blob:none --no-tags origin lead/join-b16320
git switch -c agent/b16321-proof FETCH_HEAD
timeout -k 3 237 npm run typecheck
arr=(tests/B{16319,16318,16309,16299,16281,16267,16251}/*.test.ts)
timeout -k 3 837 npm test -- "${arr[@]}" --no-file-parallelism --maxWorkers=1 --reporter=verbose
```

The logs preserve all rows, with terminal colour escapes stripped and the local checkout path replaced by a dot. SHA256 before sanitizing:

- Prep: `5035f7e2ce951b728d4271c7cd11985599706333dc791dae90162c3606913c38`
- Type: `c99031b1a697d25a3f946230e767fcaffd562002e90287fb0b899401e1a84385`
- Mixed: `982cd10c1810a7b6e35c0992a31d1e9238444e5bfdb38c2937b6ddf0abe0c171`
