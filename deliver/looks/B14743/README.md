# B14743: Sal's wrist guard — gameplay measurements

Measured Dec 20, 2026 on Node v20.20.2, using the repository lockfile. This is CPU work in Sal's pose calculation, not a measurement of headset frame rate.

- Gameplay baseline: `a951fb86ba51bd598e413539e071c51be9aacb1d`.
- Same production code plus digest tool: `e03585b1278a1b6aabddfa2b828984a2163917d5`.
- Gameplay fix: `d4e5056a85843ca90501faa62fc2bcd97a036522`.
- Unchanged `tests/scene.sal.draw-cost.test.ts` Git blob on baseline and fix: `a4da9b0877761534c12e294dbc4de900413fac48`.

## Original B4187 test

The seed 2 film walk used the list read (772 items), night.first, autoplay, capture, 71,057 draws, 3 parents above the body. The baseline failed at line 282; the fixed version passed both on its own and in the full file.

| Independent body updates | Baseline | Fix | Original gate |
|---|---:|---:|---:|
| Total | 35,752 | 11,388 | — |
| Per draw | 0.503145 | 0.160266 | ≤0.361 |
| Draws with updates | 22,164 | 10,164 | >1,000 |
| Peak | 33 (deal, tick 4,312) | 4 (gather the cards, tick 8,440) | ≤111 |
| Draws over 16 | 3 | 0 | — |

On the baseline a separate in-memory probe wrapped the body's updateMatrixWorld, called the original method, and counted direct wrist.ts callers by their man.ts stack site during the film walk. The four changed sites accounted for 12,569 and 1,943 calls in pose, 2,416 in poseStroke and 7,436 in posePosed. Their sum is exactly the observed reduction: 24,364 whole-body traversals (68.15%). There is no new ancestor traversal. At these sites the existing hand samples refresh their own ancestor chains and descendants needed for distance checks, and the existing pose pipeline refreshes before reading the rest of the tree. Other callers retain the eager update.

## Exact pose comparison

The same tool ran before and after, reading the pose as returned without synchronizing it first. It hashed Float64 bytes in tree order for each object's position, quaternion, scale, local and world matrices, visibility, child count and morph influences. Each row below had identical SHA-256 on the two revisions.

| Tier | Probe | Samples | Before = after |
|---|---|---:|---|
| film | Every step of 143 clips | 5,190 | `268162c2416eff4d1763fe45a5bd9b63599540402419b29833bac985fb80c27d` |
| rough | Every step of 143 clips | 5,190 | `fb9dc70c81b03d807c15ae5c50791b584f459ff8ae400620290fa114c6af0ea3` |
| film | night.first seed 2 | 71,057 | `3a740475ff50885337ca537e0c61d4887574569341fad2368df851bba47d7a15` |
| rough | night.first seed 2 | 71,057 | `d42b2ce4ca7a7457041abeb07165f91c76ed4ab49e59ddfcf7a64dfd98d0ec0e` |

## Other checks and reproduction

Typecheck passed. The full draw-cost file passed 5/5: the seed 9 first 1,000 draws averaged 1.453 ms film and 0.972 ms rough; 33,316 restored poses and 2,321 omitted queries were recomputed with zero differences. Six related files passed 33/33, including wrist and mesh clearance, card and prop contact, hand motion and cut-sip recovery.

Use the normal verified external reference copy via VRPOKER_REFERENCE_COPY. Run the first three commands on the tool-only and fixed revisions, then the remaining checks on the fixed revision.

```sh
node_modules/.bin/vitest run tests/scene.sal.draw-cost.test.ts -t B4187
node --import tsx tests/sal-pose-cost/digest.ts film
node --import tsx tests/sal-pose-cost/digest.ts rough
npm run typecheck
node_modules/.bin/vitest run tests/scene.sal.draw-cost.test.ts
node_modules/.bin/vitest run --maxWorkers=2 tests/scene.sal.{wrist,all-clips,actions-props,handsteps,b798-holdsteps,walkhome}.test.ts
```
