# AD — typecheck passed; combined run failed at collection

The one combined invocation exited **1**: 15 of 16 files passed; all 50 collected cases passed, none skipped. The remaining suite, sound.music, never reached its tests. This is not an all-green integration result. [AD](https://github.com/BrandonChurch93/VR-Poker/commit/383d0a97c55e203bc0a2e32bc3a48b0f3b3db794) tree `bfe883ac8eec31481c6c9800e7f47f59827b7f51`, sole parent [AC](https://github.com/BrandonChurch93/VR-Poker/commit/c4b370caa9c103e5b2dc5157e2d24d41e975150e).

## Failure

The sparse input set omitted [pipeline/sound/row-languages.json](https://github.com/BrandonChurch93/VR-Poker/blob/383d0a97c55e203bc0a2e32bc3a48b0f3b3db794/pipeline/sound/row-languages.json). Git lists it as skip-worktree, mode 100644, blob `34fba52330286065a42d92c5f73dc88168bea5b5`. Collection of tests/sound.music.test.ts failed with ENOENT in [hear.mjs:35–36](https://github.com/BrandonChurch93/VR-Poker/blob/383d0a97c55e203bc0a2e32bc3a48b0f3b3db794/pipeline/sound/hear.mjs#L35-L36) via timing.mjs:23. This was a checkout omission, not an assertion failure, timeout or demonstrated defect in the joined code. No regeneration, amendment of inputs or retry.

## Results by file

| File under tests/ | Passed |
| --- | ---: |
| B16153/fold.test.ts | 5 |
| B16155/draw-slide.test.ts | 3 |
| B16156/radio-back.test.ts | 2 |
| B16148/full-fan.test.ts | 2 |
| hands.mouse-guide-draw.test.ts | 1 |
| hands.single-card.test.ts | 1 |
| table.paid-call.test.ts | 3 |
| dealt-card-return/free-return.test.ts | 2 |
| sound.tapekeys.test.ts | 2 |
| livesound.radio.test.ts | 9 |
| livesound.radiofirst.test.ts | 4 |
| sound.music.test.ts | Collection failed |
| radio-transition/fractional.test.ts | 7 |
| radio-transition/static.test.ts | 6 |
| livesound.places.test.ts | 1 |
| room.shaders.test.ts | 2 |

The unchanged stock shader test ran serially in software. Rough: 142 compiled, 71 linked, wall RGB 117/84/60, 30.724 s. Film: 216 compiled, 108 linked, wall RGB 116/83/59, 178.918 s. Both had zero GL, shader and console-shader errors, six print slots and a developed photo. The log retains the inlineDynamicImports deprecation warning.

## Starts

21 Dec 2026 UTC. Three dedicated process groups with a 5 GiB minimum and group SIGKILL watchdogs. All 8,698 materialized tracked files matched their blobs, including 62 pipeline TS files, 946 Opus and 946 MP3 files. Existing locked dependencies reused, 15/15 reference copies checked at each stage, clean detached tree after the run.

| Log | Start UTC | PGID | Free bytes | Estimate / cutoff (s) | Wall (s) | Exit |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| [Preparation](prep.log) | 10:18:30.356 | 9278 | 9,205,297,152 | 60 / 120 | 12.723 | 0 |
| [npm run typecheck](type.log) | 10:18:48.873 | 9672 | 8,199,168,000 | 30 / 60 | 10.215 | 0 |
| [One combined Vitest run](combined.log) | 10:18:59.813 | 9868 | 8,199,172,096 | 300 / 600 | 413.231 | 1 |

Vitest reported 410.69 s. External wall exceeded the estimate but not the hard cap; no per-test duration failures. Unchanged test timeouts, one worker, --retry=0 --no-cache --reporter=verbose. The complete invocation and raw error are in combined.log (SHA-256 `54e8b449c16645e98c0502b8fa8442303b9645951e79e85a2832494b5e3eb44b`). No full-suite or PLAYED checks, hearing or headset claim.
