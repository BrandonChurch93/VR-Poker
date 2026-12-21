# B16369 — handle-first service

The paid clippers now arrive handle-first. The change is confined to serveOrder in src/scenes/table/bought.ts. It preserves the planner's rectangular footprint: if local +Z points toward the buyer's seat from the planned landing, compose the issued orientation with a half-turn about local Y before spawning. Both ends of the path use that orientation. No change to the planner, menu, payments, poses, grips, triggers, contact rules, meshes, thresholds or existing tests.

Base e5d02889d07fc7ae0066fb58d4330317eacdce5d (tree 0e11955860393adf56ea3a28351d76d7e14fc3a9). Frozen service test and startup error d4c7d5548685727b871323cc0338c17e9c107136. Runtime-only child f1c67732fb11fdfa2ee29704d46b81dcb44f01f8 (tree b16dbbaa2dc3030bdd9675aa606cdf11ed0ee675, bought.ts blob f20e6a46455e9caf65e088e4ac6fcc65fe53a225). The candidate log prints the pre-commit HEAD and SHA-256 of each tested working file.

## What was measured

- **No live pre-change run.** Start 2 stopped at Vite startup. The separate [paired control](plan.test.ts) reconstructs the old orientation from landingQ(plan.yaw), the actual expression on base line 394. It does not run a second production build. The ordinary +85 mm axis endpoint projected 81.458 mm toward the buyer under the original yaw and 81.458 mm away under the new one. Both blocked layouts went to the same floor fallback (9.123 mm toward versus away), not a second felt angle.
- [Paid order](service.test.ts), scripted shop.buy:clippers at tick 30 of night.later seed 69. One charge of 3 stacks ($30), bought.1 owned by You, resting on the felt. Across 80 samples from tick 774 through touchdown 836 and rest 853, the most buyerward metal vertex was 73.678 mm away from centre along the buyer axis and the least buyerward handle vertex was 73.206 mm toward the seat, rounded. Both prop tiers measured at local +85 mm and −85 mm. Closest measured slide/rest blocker gap 24.313 mm. Left and right graspPose approach dots against tool +Z were +0.85992 and +0.98841. No squeeze, trigger, wrist trajectory, cut, headset or rendering tested.
- Table fixture: identical centres each tick versus the original yaw path. Travel 0.728611 m, landing [0.22, 0.7565, 0.16], no palm displacement, maximum nearest-corner discrepancy 5.56e−17 m or less. All other 17 menu rows kept their rotations, including camera, hairspray, extinguisher and boombox. The cassette door checks were separate stock tests.
- [Candidate log](logs/candidate.log): 261 passed across seven files, TypeScript exit 0. New checks: 19 service, 3 paired. Unmodified stock: 27 table.bought, 140 table.serve.promises (including the tick-by-tick collision and reach witness), 58 table.serve.places, 3 shop.kinds, 11 shop.tapedoor. No conclusion about past reversal or payment-trace failures: those were not rerun.

## Execution

Three starts, Dec 21 2026 UTC. Each checked all 15 copied images against manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and free space above 5 GiB. Logs normalize the workspace prefix and trailing whitespace.

1. [Setup](logs/setup.log): 1.306 s (90/180 estimate/cap), 17,583,779,840 bytes available.
2. [Blocked](logs/blocked.log): 0.607 s (120/240), 17,583,792,128 bytes. The explicit copy environment variable was omitted. Vite's automatic materialization could not find local Git picture objects. No test ran. The service test remained byte-identical (blob b745c2770d69a265b6c7fcf4f80d65aba75a350d).
3. [Candidate](logs/candidate.log): 38.253 s (240/480), 17,583,693,824 bytes before Vitest and 17,583,632,384 before TypeScript. Used the explicit verified copy.

```sh
export VRPOKER_REFERENCE_COPY="$PWD/out/work/b16281"
NO_COLOR=1 node_modules/.bin/vitest run --project unit tests/B16369 tests/table.bought.test.ts tests/table.serve.promises.test.ts tests/table.serve.places.test.ts tests/shop.tapedoor.test.ts tests/shop.kinds.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose --no-color
node_modules/.bin/tsc --noEmit
```
