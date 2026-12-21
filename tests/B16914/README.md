# B16914 — Vince toothpick, two shipped tiers

Join 36d0cbae36edd8fb28d4f4864fea8d74443884a8 did not contain B16906. Applied 590a298d unchanged as e1b5e9ae and added only motion.ts before measuring. Both captures used clean commits; outputs were copied in later.

- Before: e598294c652331d364f879e9cb558c287b5ce523, tree 9988ea278832fd3be2c9175fc08f164e52c55952.
- After: ff5e374986fbe5278d10f9e344f910eb653a6c93, tree 0ba6ed565b843a443479e39c832ed069ac4b2d86.

The shipped F1.29 grunt moves both stretches from 0 to 12/255 with zero smile on smooth tick 20. That alone fully triggered the laugh release. Bound the existing normalized stretch by bilateral smile: zero for a straight stretch, unchanged at the laugh's 1:0.45 ratio. No changes to rest, pure jaw or any asset.

| Peak head-local travel per tick, mm | Film smooth | Rough smooth | Film stepped | Rough stepped |
|---|---:|---:|---:|---:|
| F1.29 before | 13.1974 | 13.2100 | 18.7191 | 18.8357 |
| F1.29 after | 2.2065 | 2.3071 | 4.4779 | 4.6623 |
| Stretch 0 to .06 before | .3028 | .3027 | 1.2010 | 1.2005 |
| Stretch 0 to .06 after | .0072 | .0067 | .0286 | .0266 |
| D2.40 speech, unchanged | 11.0578 | 11.4143 | 22.2040 | 23.4050 |
| Body smile, unchanged | .1544 | .1310 | .6175 | .5238 |
| Laugh ramp, unchanged | 2.3970 | 2.4060 | 8.6094 | 8.6366 |

Each motion.json has every tick, in mm. “added” is the norm of the change in correction relative to the GLB's additive ride, not the difference in scalar speeds. On D2.40 it peaks at .0494 smooth and .1063 stepped: the large speech moves are already in the base ride. The guarded F1.29 smooth onset moves 1.1314/1.1772 mm; peak now follows at 21. Compare film and rough PNGs 18–23 in order, especially 19→20. The end stays at the lip instead of dropping onto the chin. These are original 480×240 front depth projections of the morphed geometry, not page lighting or whole-body captures. The two lines use shipped performances on an isolated world (719, start 200); the three ramps are controlled inputs, not recorded live gestures. This does not certify every combined speech/expression, a natural laugh's cadence or world-space velocity.

Final clean run: 58 passed, 5 existing expected failures, zero unexpected failures, 59.31 s. B14011 at air sample 1608: film/rough ball overlaps stick by 12.299/13.813 mm with 25.553/25.679 mm skin clearance. Loss 1609, seat 1788 (2.450 mm finger surface gap both), recovery 1884. Guard touch 9 puppet steps per tier, miss under .000065 mm. Interrupted carry tucked 1816 both. Fixed-seed head tests were CPU only; no replay imagery. Full typecheck exited 0.

Commands from root with a clean tree and an external destination:

    node_modules/.bin/tsx tests/B16914/motion.ts /tmp/b16914-after
    node_modules/.bin/tsc --noEmit --pretty false
    node_modules/.bin/vitest run tests/faces.head.vince.test.ts tests/men.vince-pick.test.ts tests/men.guardhold.test.ts tests/vince-jacket/interrupt.test.ts tests/B16914/ride.test.ts --maxWorkers=2
