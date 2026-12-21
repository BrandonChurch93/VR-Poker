# B15665 | Live headset lobby, final check

[Red baseline](README.md): 11 failed and 13 passed. [Final output](green.txt): 24 passed, exit 0, 516 ms, started Dec 20 at 22:43:57 MST. One invocation per revision, identical command, unit project, one worker, zero retries, timeout 50 seconds. Free bytes before #2: 5,802,196,992. The explicit external out/ copy passed prepareReferences again. Lazy Git fetching disabled.

Test-only commit c9d86dc301578968e39c9554558d029f8ca5fa28 was checked against the baseline proof before #2. The suite retained Git blob 23303c0528edf525446bbdf63d7a965d927ca961. The run used clean local commit 557970f2778ffaaf7347c78ad5eb7d0b12e7c751, child of 2656324ea0169aa71fe5acef9ea6358b96e36d7a. Its initial push and one non-thin attempt failed on a missing promisor object before the run.

Only src/copy.ts and src/ui/page/page.ts changed in the repair. In live first view, recognized headset browsers retain existing blocked-frame directions. An explicit top-page denial takes priority over support. Otherwise a negative support result shows the temporary fallback. A fresh check removes the old support hint, not the farewell. Status updates use the existing document policy snapshot and devicechange generation, not a new permission listener. The click and session paths are unchanged.

This verifies the synthetic Page boundary, not headset hardware, real browser layout, a live page, or a deployed build. No additional run.

SHA-256:

- src/copy.ts: dccf7d415cbdd47d6248200f05cf0d88b1f8604d97e5317a9044fe0eb6d6987c
- src/ui/page/page.ts: feff9f83107a70b589baa623b11d1681b77c3a2c58d9e38ae8e079618877305d
- tests/page.headset-hint-b15665.test.ts: 5e561e5394ae95faf61c95498699484cfd28cbf4eaa437117bf19a0148469700
- green.txt: b5ee52b8837f60fb24545dfb7c4efe5ab6f68e96787da0ae72cb3aa1b0312941
