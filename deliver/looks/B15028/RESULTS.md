# B15028 · A brush on one side of the hand, a pinch on the other

MEASURED — On base 0400f69da12acf40f970f99134dcc52422129481, two new isolated pinches produced no protected-contact row. The corrected candidate produces exactly one for either hand; all eight negative controls still pass. One further case supplies the close through the real hands system and verifies that it is not repeated. TypeScript clean, focused 11/11, adjacent 24/24. These results concern the decision to report a grab, not a transfer of cash.

## What changed

[B15023 geometry and calculation](https://github.com/BrandonChurch93/VR-Poker/blob/535b845d9e17e40f1eced9c540fc13c3c7d317e5/deliver/looks/B15023/GEOMETRY.md) identified a disagreement: the table's surface-distance ordering can favor an object the palm cannot take. A real side collision can accompany an unobstructed active index. The new fixtures have no night or seat route. They use Vince's stack, a level wrist and mirrored free objects; the gap from the grip proxy to the nearer bottle is 14 mm versus 22 mm to the paper. Both the little tip inside the bottle proxy and the index inside the stack are asserted.

STATED — [Change](https://github.com/BrandonChurch93/VR-Poker/commit/2688c2ef2a8e4d053c4027c3269cba01ebb4b7b7) is limited to competing claims on an empty close:

- [Table](../../../src/scenes/table/index.ts#L962) passes current hand samples to [stepPeanuts](../../../src/scenes/table/peanut.ts#L235). Only a fresh reported close with joints, no recovery or blocked hand, and grip velocity no greater than the existing carry threshold supplies extra evidence. No state added.
- [indexClearOfWrap](../../../src/hands/system.ts#L353) reuses the same palm, wrap, fist and index-at-palm checks as the hands. An unnamed measured pinch must clear a standing wrap that fails the palm test. Re-express measured tips on the legal wrist. A separating plane in plan view must put the padded wrist, thumb and index on the clear side of the cylinder. This is conservative, not a swept mesh solver.
- [sayGrabbed](../../../src/scenes/table/queries.ts#L289) still picks protected targets the old way. Only settled-in-place flat money on the table, not a drawn substitute or a moving path, can defeat this specific veto, and only if its solid contains the active index centre. Continue checking every closer competitor. No broadening of ordinary reach, change to ownership, shove, capture, tie distance, receipt protection, or line routing.

## Evidence

MEASURED — Dec 20, 2026 MT, Node 20.20.2, Vitest 4.1.12. Free space 17 GiB before install, 16 GiB before checks. Exact tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 archived by tree ID to separate out/B15028, verified by prepareReferences. That untracked input copy is outside the candidate; no render or clean-tree visual proof is claimed.

| Job | Estimate / cap, seconds | Elapsed | Receipt |
|---|---:|---:|---|
| 26682 | 30 / 60 | 4.413 | npm ci --ignore-scripts --no-fund --no-audit, 123 packages |
| 85018 | 30 / 60 | 1.514 | separate copy, verification succeeded |
| 52919 | 30 / 60 | 2.811 | sparse import missing sound/sounds.json; zero tests collected, restored required input dependencies |
| 54626 | 30 / 60 | 4.710 | [baseline tests](https://github.com/BrandonChurch93/VR-Poker/blob/6a6f9613a01d6680e9ef2abc069749ed807fd764/tests/B15028/protected-pinch.test.ts), 8/10, both sides expected stack.0 on Vince, got empty |
| 10205 | 60 / 120 | 8.712 | intermediate TypeScript, exit 0 |
| 30682 | 60 / 120 | 14.632 | final TypeScript, exit 0 |
| 13704 | 30 / 60 | 8.323 | [final tests](https://github.com/BrandonChurch93/VR-Poker/blob/2688c2ef2a8e4d053c4027c3269cba01ebb4b7b7/tests/B15028/protected-pinch.test.ts), 11/11; last focused attempt |
| 15912 | 90 / 180 | 24.497 | five original files, 24/24 |

Both mirrored positives compare the whole thing list and game state before and after reporting and require no hold. The real hands case supplies a fresh close, holds nothing and produces no duplicate on the next tick. The eligible grip case actually holds the bottle and does not accuse. No reply to an intervening bottle, a second nearer free candidate, no contact, an 0.8 m/s sweep, an open hand that demonstrably shoves, a fist, or missing, named, recovery or stale input. Baseline test blob cf5eff7057c4533c02d7a83a18033ac320e5d393; final 98cc2b8f1b081119b66da5203d601b2938a42dd1.

Command record, not a request to repeat capped work:

```sh
export VRPOKER_REFERENCE_COPY="$PWD/out/B15028"
timeout 120 node_modules/.bin/tsc --noEmit --pretty false
timeout 60 node_modules/.bin/vitest run --project unit tests/B15028 --reporter=verbose --no-color
timeout 180 node_modules/.bin/vitest run --project unit tests/table.grabbed.test.ts tests/table.peanut.test.ts tests/table.realhands.test.ts tests/hands.mans-thing.test.ts tests/hands.glass-side.test.ts --maxWorkers=2 --no-color
```

UNKNOWN — No replay of B15013 or assertion about that route now passing. The new tests do not measure a B9 start, playback, actual ante, live hardware, or a whole night. The contact rule is deliberately narrower than touch with any fingertip; ambiguous, synthetic jointless and unmeasured attempts keep the previous fallback.
