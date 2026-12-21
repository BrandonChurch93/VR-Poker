# B15317 · One squeeze for the delivered pair

Base W 8396e3e267a1199b3ebc22afecf5b8cfd79ddcf4. Integrate through 9b79a56f76f02273b0a531fa59943888dc80c3da only. The two evidence branches are not for integration.

- C1 2230d94e28115041dd1b06cdb63f8c634286e183. Unexpected genuine second BUY touch while moving across the held card. Separate raw log and notes at 84eb4a9a0b684a80cd3806e7d2552e0cf0dfa93d. Not a duplicate charge for one contact.
- C2 fc2e22d756373d4e806bb2d0d0435e09098fc1f7. Retract along the card normal and go around its right edge in the existing wait. No checks changed. One touch on Buy and one purchase. Only the split pair failed: live right catch/lift/launch/rest and mirrored left receipt. All 11 negative controls passed.
- C3 same tests: pair d528e6c4802e3021f35b465b5986a1c8f2e6dbb7; guards 2addacddb31743995f384189300b2a9a7f8f18f1. Only index.ts and dice.ts changed. A physical claim for an arriving die can include its free mate when both original order members finish their paths on their common receipt tick. No retiming, wider reach, or change to ordinary airborne throws.

## What ran

Live night.later 1987, two simulated controllers, physical ante, You turn before draw. Left holds house card. Right contacts dice at poll 1474 and Buy at 1528. No forced hold, direct press or written contact in the live test. Both runs show one $10 debit ($190 to $180), game total 80/80 stacks, unchanged pot, cards and turn. Peak wrist reach 540 mm and head travel 310.74 mm. No headset measurement or additional hand settlement claimed.

| Event | C2 | C3 |
| --- | --- | --- |
| Close / receipt / first visible hold | 2056 / 2060 / 2061 | 2056 / 2060 / 2061 |
| Same UID pair gap; distance to right pinch point | 24 mm; 28.15 / 40.11 mm | Same |
| Early holds / close count | 0 / 1 | 0 / 1 |
| Held through lift | Primary only | Both |
| Launch at 2126 / rest at 2156 | Primary only | Both |
| Roll poll / hit count | 2157 / 0 | 2157 / 0 |

Guard fixtures stage provisional grips at the actual table step on serveOrder paths. Left picking up member 2 takes member 1. Opposite grip, pending pickup, named request, different UID or pair, take-off, delayed path, distant sibling, absent or stale receipt, and hidden sibling all exclude the auxiliary pickup. The hidden case stages the away state, not a live floor purchase.

## Execution

16 GiB free. Estimate 50 s cap 100 s per Vitest run. C1 exit 1 (11.97 s), C2 exit 1 (11.59 s), C3 exit 0 (12.45 s, 13/13). No further starts. Scoped native TypeScript on C3, estimate 30 s cap 60 s, exit 0 with empty output. No B15306 rerun. Raw C2, C3 and type logs adjacent.

```sh
timeout 100s node_modules/.bin/vitest run tests/B15317/ --maxWorkers=1 --testTimeout=60000
timeout 60s node_modules/.bin/tsc --ignoreConfig --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client src/scenes/table/index.ts src/scenes/table/dice.ts tests/B15317/*.ts
```
