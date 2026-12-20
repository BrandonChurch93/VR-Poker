# B14967 — a context interruption without an animation callback

Branch `agent/stereo-reset-b14967` starts at `ac7df6fc6f93e199eefe6d004325f8bb4f3a74ae`. The production change is confined to the two canvas listeners in `src/capture/api.ts`: discard XR view history on loss and on restoration. The loop's existing lost-context check cannot catch a short loss if no animation callback runs during it. That sequence is allowed by the emulator pump (`tools/emulator/xr-emulator.ts`, lines 19–28).

The regression uses the actual live stage, canvas listeners, session, source selection and engine follow path. A synthetic XR pair, in-memory event targets, inert hold timer and stub renderer submission counter replace the device and GPU. No browser, real picture, tracking log, physical headset, or assertion that a stack visibly moved. The test does not write to the world. The two submissions before the interruption establish a positive pair, ruling out an always-null result. Both events are dispatched before the next callback. The first resumed tick must have null evidence; only the next tick may pair with the first post-restore submission.

## Proof

Clean failing commit `5dc50cb190241002b4ed697db7eefb8f287d562e`, tree `48154f13d9ee901b4e433deed2acef57ab78459f`. Clean fixed commit `6ddda4313626381e70f05dcfc9185ec98d74298d`, tree `dc0329455ba6d7a9240da50c2ceb3b20b8c16e4a`. Identical test blob at both: `5dfeb41f61ba7e382d8b7d65d8f84b3982191a6a`.

Command: `node_modules/.bin/vitest run tests/stereo-reset-b14967 --maxWorkers=1`. Three invocations total, no old proof reruns.

1. `red-1.log`: collection failed, 0 tests, missing sparse dependency `pipeline/blender/sal/sal.json`. Not the regression.
2. `red-2.log`: after including existing dependencies, 1 failed. Loss and restoration each caused 0 invalidations. The first resumed tick incorrectly had a pair. The next pair was fresh.
3. `fixed-3.log`: 1 passed. Each event caused 1 invalidation. The first resumed tick had null evidence. The next pair was fresh.

Separate fixed-commit command: `npm run typecheck`. The first attempt (`type-1.log`) failed due to omitted tracked declarations and a kit import in this sparse checkout. After including `tools/**/*.mts` and `kit/notes/third_reader/backed22.ts`, the second (`type-2.log`) exited 0 with no diagnostics. No type changes, test waivers or configuration changes.

All streams are original combined stdout/stderr captured outside the clean worktree, including terminal formatting. The external reference copy checked 15/15 hashes and 14/14 configured files. Disk was checked before each run; a transient dip after the failing proof cleared before the fixed proof, with 5,511,434,240 bytes free when it began.

```
c3a544ccdcb060768764cc178b463031bfa4d48f2038ecc85f328c354f3bfd52  red-1.log
8ce0f6f3bf244ca0ba5a4988e9e82885ecec9c498da864d849c85d879ab4c219  red-2.log
dc1aaa14c81236fb631ce66be714ca5b0164b129833108a7ad7ef8b3fae3bf54  fixed-3.log
1a8d50546f4da7fb5d8011bd4e0a438984d9679ccf6c04fa7695199381ca1619  type-1.log
898ed995a22fbf0d3179f4c1c73c769925cf6b4e6c10a32da5ee7cbcd567e6e1  type-2.log
```
