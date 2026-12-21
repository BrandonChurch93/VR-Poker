# B16303 · Joined motor and playback regression

Default project typecheck passed. The [serial group](B16303-check.log) passed 148 of 149 tests across 19 files, with one missing local record. After restoring the exact Git blob, the [affected file](B16303-recovery.log) passed both tests. All 149 distinct cases therefore have passing results, not a single green group. Zero skipped, no test-name filtering and no automatic retries.

Product 0881f232f385379e7b8990ef32a987f95b320f8b, tree 09b7e9f190a6531c65364437f10fc3cd253a5f4e, sole parent 456ebff3524fdad59d88a3081109f85f19966f28. Clean detached product at each run. No product, tests, timers or dependency pins changed.

## What moved

Both B16298 files passed in the original group: 10 ownership cases and the carry. The scripted right hand carried the second purchased pair (bought.2) 0.669 m from its start at absolute tick 1704. The keyed motor stopped 51 ticks later with a three-tick fade. Maximum sampled positional errors were zero for both instrumented live panner commands and the offline trajectory. Their last positions matched the last active target [0.3486984, 0.7810885, 0.8608688] m.

The shipped direct stereo render repeated identically and differed from the control without thing slices. Left then right sample-array SHA-256, not WAV hashes:

- Moving: d3aad6d0de3c35af88f609bc6d042faec9af1e9aba5571bff0416a8a79f7909d
- Fixed: 390da3b75de1f3645178dbef513bd329bd564db75bf7f56633bd20c7bf14103f

Other checks covered dual clipper switching, live positioning and fades, paid slides, boombox playback and key changes, pouring and extinguisher handoffs, and the stock mixer. This was a selected unit regression. Stock tests use simulated actions and audio instrumentation. These results do not establish human audibility, hardware reach, sample synchronization in every case or full-game correctness.

## Three starts on December 21, 2026

| Group | PGID | Estimate / KILL seconds | Wall seconds | Outcome |
| --- | ---: | ---: | ---: | --- |
| [Setup](B16303-setup.log) | 15629 | 90 / 180 | 11.31 | Exit 0. Verified parent, tree, both B16298 tests and package identities. |
| [Project and group](B16303-check.log) | 15848 | 240 / 480 | 115.22 | npm run typecheck (tsc --noEmit) exit 0. Vitest 102.99 s, 18 files passed, one failed, exit 1. |
| [Sparse recovery](B16303-recovery.log) | 17201 | 60 / 120 | 13.45 | Only tests/sound.tapekeys.test.ts, 2/2 in 9.46 s, exit 0. |

Start 2 omitted audio/records/tape.load.md from the sparse checkout. ENOENT at tests/sound.tapekeys.test.ts:200 stopped the second case. Start 3 used git sparse-checkout add /audio/records/tape.load.md and checked its Git ID 306af0cbdc7969dd0719a5f4510d2c8ce76b6045 and unchanged test ID 1591be6ab62d6b451b5121eb7ae575b5557a9be7. This is a production record, not an audio replacement. The expected missing tape.load sound remained absent; tape.buttons alone started.

UTC logs include complete test commands and Git IDs. Node 20.20.2, npm 10.8.2, Vitest 4.1.12, one worker. Each guard exceeded 5 GiB free and checked all 15 files of the external VRPOKER_REFERENCE_COPY, MANIFEST.sha256 blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0.

Raw log SHA-256:

    d310303b491cd071a1f2c17e73c6e030430be4052b22e58476d6b38787532888  B16303-setup.log
    1751dd5a5caa253aebef1fc90fd20d237819653dbdf4c5a239c489ad1e5b2afc  B16303-check.log
    4ef630e858ce1633c80bf4bc0f832bdca83f043818966f351de5faeaccf2790c  B16303-recovery.log
