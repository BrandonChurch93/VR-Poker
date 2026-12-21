# B15339 — The checked landing must be the actual landing

The overhang raised a returning ranking card by 12 mm. The fixed sweep leaves the entire things slice unchanged while blocked. In the paired fixture, relocating only the upper stack to clear the overhang permits one return to the original felt height without moving either stack during the sweep.

Base ae83d74fd5b3683f2c1682229411ee78d021f52a includes the [earlier view checks and their partial output](../B15332/README.md). No rerun of those checks. This is an isolated placement test, not a throw, eye tracking, spending, or game progression test. The desktop view and floor rest are supplied; layAt builds both stacks. The two cases start independently rather than advancing time.

Frozen test commit 12e7984be8ae3d5cdfd1545f6d2cecbc1aa5956a, bridge.test.ts blob e502ae6169e89fe11fa18bbdffa2471838497322 both runs. Product commit 11bf145caf8eafe56213ad63da14d947f36f2a75, tree 2ba9c2ba8b319c4bb3bb6dc6e62a540d66abb723. Two starts, one reserved.

## Why the overlap test missed it

kit/13-SHOP.md:116, src/scenes/table/queries.ts farGuide. The lower stack is 6 mm clear of the ranking outline. The upper stack lies across the card centre but its underside clears the nominal card top. Neither intersects the nominal slab. Placement from above counts the upper stack (things.ts:706–719,737,983–1022,1669–1682). The new check previews layAt on a private guide and private list before committing an exact XYZ table landing. No change to money, reach, cameras or timing.

## Terminal excerpts

Start 1, exit 1, Dec 21 UTC:

```text
bridge {"back":["ranking_card"],"where":"table","p":[0,0.7524,0.161],"low":[0,0.743,0.071],"high":[0,0.749,0.101]}
clear {"back":["ranking_card"],"where":"table","p":[0,0.7404,0.161],"low":[0,0.743,0.071],"high":[0.3,0.743,0.14]}

AssertionError: expected [ 'ranking_card' ] to deeply equal []
 ❯ tests/B15339/bridge.test.ts:50:16

 Test Files  1 failed (1)
      Tests  1 failed | 1 passed (2)
   Start at  03:24:09
   Duration  2.64s (transform 1.94s, setup 0ms, import 2.45s, tests 18ms, environment 0ms)
```

Start 2, exit 0, Dec 21 UTC:

```text
bridge {"back":[],"where":"floor","p":[0.22,0.0004,1.8714555],"low":[0,0.743,0.071],"high":[0,0.749,0.101]}
clear {"back":["ranking_card"],"where":"table","p":[0,0.7404,0.161],"low":[0,0.743,0.071],"high":[0.3,0.743,0.14]}

 Test Files  1 passed (1)
      Tests  2 passed (2)
   Start at  03:24:23
   Duration  2.54s (transform 1.87s, setup 0ms, import 2.35s, tests 12ms, environment 0ms)
```

Vitest 4.1.12. 16 GiB reported free before each invocation. Strict TypeScript preflight on the same test blob before the evidence-only parent update: exit 0 in 1.564 s. Strict TypeScript after fix: exit 0 in 1.866 s.

```sh
node_modules/.bin/tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --types node,vite/client --resolveJsonModule --isolatedModules src/core/facts.d.ts src/scenes/sal/puppet/system.ts tests/B15339/bridge.test.ts
VRPOKER_REFERENCE_COPY=$PWD/out/work/B15332 NO_COLOR=1 node_modules/.bin/vitest run --project unit tests/B15339/bridge.test.ts --maxWorkers=1 --no-color
```
