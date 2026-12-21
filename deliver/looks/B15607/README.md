# B15607 · Open desktop note between pictures

On seed 17, held desktop frames left the open note showing the start of the hand through three decisions. After the fix the same listener and simulation reported all three prompts correctly, hid the outgoing hand for all 60 pending ticks and showed the actual hand at rest.

## Revisions

- Base: 7026cbb5342ce47bd6a0319c8a520d1fc43f0df1
- Red fixture only: 7d742c2542a279c3a2d7a491054674fbddf77e16
- Product: 95982d360a08a1d89ec103119348c4b9ce8a9505 (tree 14cb814c9778220c50a17396a7ee7a28af8d7e67)
- Both runs: tests/capture.open-note-fence.test.ts blob d1f080e99f8ecc8bc77cd0cc877b804a015a65e5, SHA-256 a2d596b4b9c0ce417598d2e13aa314079d98a251f10b9f3671fbc9c7205e025f.
- Product diff: src/capture/api.ts +5, src/main.ts +3, no deletions. Command: `git diff 7d742c2542a279c3a2d7a491054674fbddf77e16 95982d360a08a1d89ec103119348c4b9ce8a9505 | sha256sum` → 107e8ffde58c382acf2ebf4730cc97246c702e6ac1a988b9b1cd11dc1af22b03.

The optional live callback runs only on productive, non-stepped, non-autoplay advances within the existing desktop fence skip after sound. The current world's visible non-stats note reuses the same card visibility and text equality checks. No new frame notification, graphics work, clock, eligibility change or capture path.

## Exact test commands

Run separately in the clean checkout at the respective revisions. The external whole copy was verified via prepareReferences() before and after each run (16/16 and 15/15), with at least 5 GiB free throughout the boundary checks.

```sh
export VRPOKER_REFERENCE_COPY=/home/user/workspace/B15511/out/safe GIT_NO_LAZY_FETCH=1
# Red
time timeout -k 4s 85s npm test -- tests/capture.open-note-fence.test.ts --maxWorkers=1 --no-cache --retry=0 --reporter=verbose
# After
time timeout -k 4s 65s npm test -- tests/capture.open-note-fence.test.ts --maxWorkers=1 --no-cache --retry=0 --reporter=verbose
```

| Witness | Red | After |
|---|---:|---:|
| Exit / wall seconds | 1 / 16.647 | 0 / 16.650 |
| Free KiB before / after | 11166776 / 11166820 | 11166764 / 11166804 |
| Failed assertions | 6 | 0 |
| Ante / turn / draw ticks | 3569 / 4372 / 5227 | 3569 / 4372 / 5227 |
| Fence polls / open advances / sound passes | 5290 / 5287 / 5287 | 5290 / 5287 / 5287 |
| Total renders before release / additional renders while held | 2 / 0 | 2 / 0 |
| Note writes after opening, including digit | 1 | 73 |
| Replacement index / deck / path / displaced / landing tick | 4 / 1 / 59 / 40 / 5288 | 4 / 1 / 59 / 40 / 5288 |
| Old hand visible while pending / premature new card | 60 / 0 | 0 / 0 |

The six red assertions covered three missed prompts, stale pending cards, a wrong landed hand and the retained Qh mark. Both runs passed idle, closed note, hidden tab, zero-tick, normal resumed picture, stepped and lost-context controls. This is a production loop and keyboard listener test with simulated graphics and page boundaries, not a browser, GPU, headset or performance measurement.

Raw local log SHA-256, including boundary checks:

- red.log: fbc584bf20581aa93bdb9d568ac5714046ea432c7ff67d8f1a4166d1c89a60f1
- after.log: a3d644b3c6365b04c3cb97a90d0074977b87246b46c33c0b53bd059444409e0f
