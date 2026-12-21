# B16563 activity sound checks

Base: 3b257458e3fafa1b0c8d85255aaf470ec4b51d70. Red commit: 3887f1435440ee5e2a280f8c0c1905655cad4b9f. The final run used that commit plus the changes in src/sound/log.ts and src/sound/things.ts. Existing dependencies were reused with an unchanged lockfile.

| Start | Estimate / cutoff | Projected growth | Free before (bytes) | Outcome |
| --- | --- | --- | ---: | --- |
| 1 setup | 30 / 60 s | <100 MiB | 18127917056 | exit 0 |
| 2 red | 30 / 60 s | <100 MiB | 18127892480 | 4 failed as expected, 2.99 s, exit 1 |
| 3 final | 90 / 180 s | <300 MiB | 18127794176 | Vitest 89 passed across 8 files, 12.18 s, exit 0; focused tsc exit 1; combined exit 1 |

The focused TypeScript invocation reported TS2339 for ManState.heldBusiness at src/scenes/men/gesture.ts:117,168,247. The augmentation is in src/scenes/sal/puppet/system.ts:64–66, not an explicit root of the focused check. Neither file changed. No rerun or full project typecheck was made.

See setup.log, red.log and green.log for run details. The checks exercise event selection and log parity, not listening quality or full-night replay.
