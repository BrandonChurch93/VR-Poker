# B16333 joined sound validation — partial, blocked at collection

MEASURED: The stock inventories match the joined code. Typecheck and seven of ten suites were blocked by a sparse checkout omission, so this run does not establish a joined pass.

## Inputs

- Base `0cec9b999f0f0692eb5121ed3f165f98d9c6786a`, tree `14739680f99715ab2bf9042df8fdcc2ef16fee39`.
- Fast-forward to direct child `09eab40f06079d83d3d67c7a282a137626e07680`, tree `fe006e7a5c023caa1e9781435939a634d065b463`; clean.
- Inventory-only child tested: `1330216283c50b7c6efd57b80ef3bdbb9f83e79b`, tree `640e13cbab3838948b95487c05840b09d01fc572`; clean before and after tests. No changes to package pins, tests, scripts or runtime code. Node 20.20.2, npm 10.8.2, Vitest 4.1.12. B16329_COMPARE unset.

## Attempt log

1. Setup, estimate 15 min, stop 30 min. Fresh sparse checkout, locked npm ci (123 packages, 5.811 s), public/audio, kit, scripts, tools and tests present. Free before install: 9,977,081,856 bytes.
2. Joined run, estimate 8 min, stop 16 min. Both stock writers exited 0. Initial object-ID fetch with blob filter failed (bad revision, 0.805 s); no tests yet.
3. Continuation, estimate 8 min, stop 16 min. Lazy retrieval by object ID (16 blobs, 10.028 s); stock isolated copy verified 15/15. Stock commit hook used. One typecheck and one Vitest invocation. No overruns; stopped without retry.

## Measurements

| Command | Free bytes before | Wall time | Exit | Result |
| --- | ---: | ---: | ---: | --- |
| npm run sound:played | 9,516,761,088 | 1.705 s | 0 | 89/89 played by code; 0 unknown, 0 plan faults |
| npm run sound:played -- --shop-music | 9,516,756,992 | 2.405 s | 0 | 48/49 played; existing tape.load has code but no item |
| npm run typecheck | 9,360,478,208 | 9.832 s | 1 | TS2307 at src/sound/index.ts:21:20 |
| npm test -- (files below) | 9,360,478,208 | 13.255 s | 1 | 3 files passed, 7 failed collection, 65 tests passed |

Vitest reported 10.63 s. Passed: tests/livesound.played.test.ts (17), tests/livesound.playedshop.test.ts (11), tests/B16332/guards.test.ts (37).

All remaining files failed to import the same module, before running their tests:

- tests/room.shaders.test.ts
- tests/B16329/ember.test.ts
- tests/B16330/rail.test.ts
- tests/B16331/contact.test.ts
- tests/B16332/print.test.ts
- tests/B16312/mouth.test.ts
- tests/B16313/mouth.test.ts

Diagnostic: `Cannot find module '../../audio/FORMAT.json'` at `src/sound/index.ts:21`. The operator included public/audio but omitted the separate root audio/FORMAT.json from the sparse selection. Git lists that file at HEAD (blob `32db6a0b515180eb46200ead3eaf40f857f2bd29`). This is an environment error; shader compilation and the remaining sound behaviors are UNKNOWN from this run.
