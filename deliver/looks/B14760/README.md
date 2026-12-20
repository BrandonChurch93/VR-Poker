# B14760 — Sal, released serve into a hold

Product: `a995b19819ac402ec6cf3922f5a3aecde20df431`, including `0416d0a5cba275db20d707e86689ed0f6b64ce07`, based on `d4e5056a85843ca90501faa62fc2bcd97a036522`. Only `src/scenes/sal/built/man.ts` and the new `tests/sal-serve-cut/exit.test.ts` differ. No changes to the table, input sequence, shop, action clock, serve contact solver, models, or existing tests.

## Reproduction

Use the verified external reference copy, not the original. Commands run from the product checkout:

```sh
export VRPOKER_REFERENCE_COPY="$PWD/../out/refs"
df -h .
npm run typecheck
df -h .
node_modules/.bin/vitest run tests/sal-serve-cut tests/scene.sal.serve*.test.ts tests/scene.sal.head-serve.test.ts tests/talk.servelean.test.ts --no-color --maxWorkers 2
```

TypeScript exited 0. All 28 tests across 6 files passed (115.37 s): 26 unchanged tests plus both new tiers. The unchanged suites exercise normal serves, grip anchors, steps, head tracking and interrupted or ended service. The new test replays the live night.later seed 2 shop inputs and witnesses quarters, detached, with Sal changing from serve to read a hand. It checks the maximum hand-skin step (2 mm at 6280, 60 mm thereafter), positive vertex clearance against the nominal glass, and exact SHA-256 of all bone world matrices when revisiting every tick in reverse through the switch.

The additional original draw-cost suite also passed on a995b1981: 5/5 (417.26 s). On seed 9 film averaged 1.452 ms/draw, rough 0.940 ms/draw. On night.first seed 2 film, the 71,057 draws had 11,388 standalone body builds (mean 0.160, limit 0.361), 10,164 draws with builds (floor >1,000), peak 4 (limit 111), and none above 16. The 33,316 repeated poses and 2,321 repeated omitted queries each had zero differences. That workload does not replace the separate night.later cold-seek measurement below.

```sh
df -h .
node_modules/.bin/vitest run tests/scene.sal.draw-cost.test.ts --no-color
```

## Measurements

The published roll is clear before the cut. The early return still uses a carry orientation, so the old free-arm ease did not run. After the push ends, the fix reconstructs the last serving pose from the kept way and blends both arms into the guarded hold during the existing lean-out. It does not delay the action or use a saved previous draw as the starting pose.

The following are maximum displacements in mm of deformed vertices with at least 25% hand/finger weights. The baseline is the B14756 replay; the final values are from the same input with the referee's `tests/slide-contact/arcs.ts` at `5b20f09a9f610ccbd86d43ed56cef0e47ad97a82` run against the product. The probe was not merged.

| Tier | Baseline 6279→6280 L/R | Final 6279→6280 L/R | Worst 6280–6340 L/R | 6295→6296 L |
| --- | ---: | ---: | ---: | ---: |
| rough | 375.442 / 314.259 | 0.353 / 0.752 | 50.038 / 29.173 | 45.244 |
| film | 375.000 / 314.223 | 0.916 / 0.757 | 50.773 / 29.201 | 45.944 |

The first trial still stepped 87.36 mm on rough. The second kept the seam below 1 mm but hit the drawn glass at 6293 and 6294. The third changed only the late left-hand rise and added the glass regression. Nominal sampled vertex gap was at least 3.401 mm on both tiers. The independent referee reported actual triangle gaps at 6294 of 3.516 mm rough and 2.826 mm film, with both adjacent ticks above 14 mm. Those are different measurements; the vertex guard alone does not prove triangle clearance.

## Limits and exceptions

- Same-rig reverse playback: 61/61 exact matrix hashes per tier, 6340 back through 6280. This does not establish universal cold-seek parity.
- Extra cold-seek check: for each tick 6279–6296, join a fresh rig from disk, seat it, draw just that world, update world matrices, then compare all bones and all skinned vertices in world space with a rig run forward from 6278. Rough matched 18/18. Film matched through 6283 and at 6296, but **film 6284–6295 was not bit-identical**. The largest joint difference was 0.663091 mm at index_2_L and largest vertex difference 0.756101 mm at 6284. The latter tapered to 0.129750 mm at 6294 and 0.064922 mm at 6295. The dense reverse test does not exercise this exception.
- The referee's baseline (`tests/slide-contact/B14756.md` on the probe branch) separately notes a rough sparse reverse mismatch at 6272, an ingress step and a set-down dip. All precede this change. A pre-existing right-hand stack overlap remains at 6280 (nominal vertex depth 0.724 mm rough / 2.650 mm film); no subsequent nominal stack overlap through 6340. No claim of global clearance, headset testing or visual sign-off.

## Isolated parent comparison

These proof-only commands use the same scene assets and forward sequence (6278–6340). The second command loads the sole differing source module, man.ts, from the unaltered product parent d4e5056 in memory. It is not a test of integration commit B14757.

```sh
df -h .
node --import tsx deliver/looks/B14760/cold.ts
df -h .
node --import tsx --import ./deliver/looks/B14760/parent.mjs deliver/looks/B14760/cold.ts
```

Parent: 36/36 fresh joins matched, both tiers, no local or world bone differences. Product: 24/36 matched. Thus **the cold discrepancy is new relative to the parent**. Draw order matched the forward order in each comparison. Only the film left index chain differed in world space. Its local matrices differed for index_1_L, index_2_L and index_3_L through 6291, then just index_1_L. The measured film maxima in mm were:

| Tick | Joint | Skin |
| --- | ---: | ---: |
| 6284 | 0.663091 | 0.756101 |
| 6285 | 0.611248 | 0.697556 |
| 6286 | 0.557342 | 0.636436 |
| 6287 | 0.501731 | 0.573159 |
| 6288 | 0.444846 | 0.510265 |
| 6289 | 0.387168 | 0.452576 |
| 6290 | 0.329204 | 0.391956 |
| 6291 | 0.271459 | 0.328920 |
| 6292 | 0.193378 | 0.257000 |
| 6293 | 0.145494 | 0.193998 |
| 6294 | 0.097030 | 0.129750 |
| 6295 | 0.048430 | 0.064922 |

## First divergence: reconstructed outgoing grip, film 6284

The following proof loader adds console observations in memory. It neither changes memo contents nor substitutes any solve or transform. It runs film 6278–6284 in order, then 6284 alone on a newly seated rig.

```sh
df -h .
TRACE_CUT=1 node --import tsx --import ./deliver/looks/B14760/trace.mjs deliver/looks/B14760/cold.ts
```

1. The incoming hold's three index quaternions matched both before and after normal prop guards. In `src/scenes/sal/built/man.ts:3176`, the reconstructed outgoing plan calls `serveRig.applyArm`. Its first grip solve (`serve.ts:2634`) matched, as did all three local quaternions immediately before the second, post-lift call at `serve.ts:2663`.
2. In that second `applyGripFingers` call both executions had the same object-relative position (−0.0093858503, −0.0558309070, −0.1477907730 m) and rotation. The per-rig `poseMemo` (`serve.ts:1559,1957`) on the forward rig contained key `L:quarters:-38,-223,-591:118,-190,-237,379` from tick 6279. That earlier position (−0.0093864195, −0.0558307133, −0.1477905113 m) rounded to the same key. The forward solve applied the cached index parameters [0.54, 1.46, 0.59, −0.49, 0] via `setChain` at 1961 and accepted the hit at 1987. The cold rig missed and stored [0.52, 1.48, 0.58, −0.50, 0] at 2280.
3. Immediately after this call the local index_1_L quaternion (x,y,z,w) was (0.25502550, 0.07815149, −0.18451475, 0.94594329) forward versus (0.24541847, 0.07655186, −0.18975642, 0.94757699) cold. Both distal index rotations also differed. These outgoing values survived the clearance pass and were blended at `man.ts:3195` against identical incoming values. The mismatch is therefore not a retained incoming HOLD transform. No fixes were attempted after the third trial.
