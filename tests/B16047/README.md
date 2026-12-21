# B16047 — split stock unit results

218 distinct tests passed across two starts on clean 619f39edf7fe4176b8e9b39d88a35fed4cba5e40, tree 0db1e33e0db48615703f0c63b5b766670559820d. The 12-file invocation did not pass. This covers short unit tests only, not a full suite, night, hardware check or release gate.

1. prep.log: independent pinned dependencies, tracked test blobs, unit project and 15/15 reference copy. Estimate/kill 60/120 s, actual 7.027 s. unit.log: PG 17221, RC 1, 9.330 s. Seat visibility 4, demand 10, limiter 7 and loader 26 passed. Eight other files failed collection at src/sound/index.ts because the sparse checkout omitted audio/FORMAT.json. Seat visibility counts as historical start two after the B16022 overrun.
2. prep2.log: only sparse inclusion of tracked audio/FORMAT.json, estimate/kill 15/30 s, actual 1.308 s. prereqs.log: read-only scan of literal relative imports and resource sizes. unit2.log: PG 17961, RC 0, 9.619 s. Only the eight uncollected files, none shared with B16022: again-slot 7, failload 15, held 3, pageshut 31, player 44, start 11, visibility 7, packed-audio-recovery 53. All 171 passed.

Each test group used a 90 s estimate and 180 s group SIGKILL deadline, two workers maximum, retries and cache disabled, with over 5 GiB available. See the logs for exact commands, identifiers and outcomes. No passing file was repeated.
