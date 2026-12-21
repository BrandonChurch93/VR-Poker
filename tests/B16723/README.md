# B16723 — the hand before the catch

MEASURED on [c7fcab1](https://github.com/BrandonChurch93/VR-Poker/commit/c7fcab1daf07ee2c4f9ce2e5e066d46c62272548), tree fc70269ae1587c884f10975dffe7bafa73cc1862, over [b979088](https://github.com/BrandonChurch93/VR-Poker/commit/b97908855a404deb72ce45f9a1a56f26c2f9197c). Sparse TypeScript check passed; [approach.test.ts](approach.test.ts) 7/7. No render.

The fixture supplies a delivered order and loose purchased piece, a witnessed hand grip and a first post-release sample, not a night or checkout. The table steps the free flight. The shop must see that same purchase, read the actual hit, ask the table, and wait for its answer. The target is the predicted centre after the impact step, including that step's rebound. The drawing can read only one recorded reach; the solver operates on a private dart. A different flight, intervening solid or refused request cannot advance the reach to a held grip.

## Measurements

Each row covers the approach through the first released image, including **all 24 held images**. Travel is the largest adjacent-tick motion of hand_R. Clearance is the minimum height of right-hand skin vertices (dominant hand or finger bone) over groundAt at each vertex. Miss is index_3_R to the actual held dart centre, not a skin-to-dart mesh gap.

| Height | Max travel, both tiers (mm) | Min clearance, rough / film (mm) | Max held miss, both (mm) |
|---|---:|---:|---:|
| High | 44.630 | 68.747 / 68.730 | 0.000051 |
| Low | 39.632 | 12.304 / 12.304 | 0.000032 |
| Middle | 33.009 | 27.618 / 26.953 | 0.000032 |

The paired real puppet step picked cuffs without a receipt and stayed idle with one. Both left the business random stream in the same state. This uses the existing scheduler's refusal path, which measures the next wait from rest rather than the end of a skipped action. A cuff in progress is not interrupted. Other checks include no early palm, table refusal, abrupt diversion, stale/regripped receipts, unrelated or simultaneous throws, obstacles, busy arms, JSON pose replay, and the held-to-return boundary.

## Starts on Dec 21, 2026 (MT)

1. 09:19 setup, estimate 300 s / cap 600 s, 1.5 GiB projected. Filtered shallow clone; fetched the exact base as the upstream tip had moved. Detached tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0; 14 config keys and contact, 15/15 SHA-256 matches under out/. Sparse sources and npm ci; 17 GiB free after setup.
2. 09:22:03–13, 90 / 180 s, 300 MiB projected. [First output](B16723-j2.log), [26f6f2f](https://github.com/BrandonChurch93/VR-Poker/commit/26f6f2f931b0cbc62072436397611e72616665a4). tsc failed on direct stuck reads; Vitest 3/5. High throw met the targets. The low flight below my first cutoff fell back to the old grip, missing by 155.997 mm. Switched to stuckDartsOf, allowed heights at least 30 mm over the rail outside the table, and corrected the cuff gate's resulting-pose versus physics tick.
3. 09:23:20–29, 45 / 90 s, 100 MiB projected. [Final output](B16723-j3.log). Local node_modules/.bin/tsc --noEmit and node_modules/.bin/vitest run tests/B16723/approach.test.ts, both exit 0. Reference copy set via VRPOKER_REFERENCE_COPY.

UNKNOWN outside this control: the old full-night outcomes, skin-to-dart triangle contact, clearance between sampled vertices, headset and desktop appearance, audio playback, and performance under load. This is not a replay of an exhausted stock test. Only an idle Vince with more than two and up to four puppet steps of clear lead to his near right side can start this gesture. Other catches use the prior path. Moving obstacles are rechecked at each observation; their future motion is not guaranteed. No claim of a full build or full-suite pass.
