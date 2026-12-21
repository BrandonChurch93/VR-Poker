# B16927 — desktop ranking-card withdrawal

Base 36d0cbae36edd8fb28d4f4864fea8d74443884a8. Baseline aec8eca8d3184ace813d459e7b77d546c59a8c50 adds only diagnostic cases and logs. No stock assertion, fixture, input, timeout or test source changed.

On seed 2 the two stock flag-off empty-hand groups fail at tests/hands.mouse-reach-two.test.ts:823. The ranking card is already gone from the hand for 29 ticks when both the raw and solved wrist jump (3838 left / 3813 right). The desktop rankReach carry obeys onArm, but putDown planned its line to the distant pointer without this bound. Normal movement then projects the empty hand back onto the supported arm. The correction applies that same height-preserving bound before constructing the lay and withdrawal, only for the supported ranking hand. No change to target selection, pickup, XR or shop rules.

| Mouse | Peak step mm before → after | Empty high m before → after | Down / pickup | Up / release before → after |
|---|---:|---:|---:|---:|
| Left | 611.613 → 30.117 | 0.91026 → 0.86348 | 3514 / 3536 | 3770 / 3809 → 3786 |
| Right | 535.800 → 30.117 | 0.90769 → 0.87486 | 3493 / 3515 | 3749 / 3784 → 3765 |

Shorter travel now takes 16 ticks from up to release, with unchanged timing formulas. At up + 200, the left case rests at home [0,0.7404,0.161] m and right at [0.2220497,0.7404,0.0712506] m (not a forced return home). No hold before down; rank pickups still 22 ticks after down. House-card and player-glass summary lines match byte for byte across runs for both mouse sides. Bottle movement and unintended glass push zero throughout the six cases.

## Reproduction

Run npm run typecheck and the corresponding command below from the repository root. Both stock typechecks exit 0 (type1.log, type2.log). Baseline run1.log: both stock groups and both independent rank cases fail; four independent controls pass. Revised run2.log: 16/16 selected passed (two groups, six traces and all eight shop.items tests including clippers and tonic and 125-event parity). The name filter leaves 14 unrelated stock cases out in both runs. This is not a full-suite or visual result.

~~~sh
REACH_ROWS=1 node_modules/.bin/vitest run --no-file-parallelism tests/hands.mouse-reach-two.test.ts tests/B16927/wait.test.ts -t "an empty hand.*flag off.*the house card|B16927"
REACH_ROWS=1 node_modules/.bin/vitest run --no-file-parallelism tests/hands.mouse-reach-two.test.ts tests/B16927/wait.test.ts tests/shop.items.test.ts -t "an empty hand.*flag off.*the house card|B16927|shop.items"
~~~
