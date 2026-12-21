# B16904 — desktop tonic retreat

Development branch from 02cf4c1243bb4a79997b9dd816a9687098ad65c2. The old B16898 failure remains at that commit; 856acd6213853354e179999271d5a06a242e349a records the first swept implementation and the short-return continuity failure. No table, body, mouse source, XR, grip or contact changes in B16904. Three starts including setup; no overruns.

The previous hand query tested a static endpoint. Table carry also sweeps from the last bottle height, using its round-side history and the recent movement of the requested grip. The new read-only query uses the same keepOut and heldRound functions and never advances history. Where a short diagonal could cut the post corner, the constrained wrist takes the bottle outward before descending. The original turn and grip stay unchanged. During a settled descent, translation is reduced as needed to budget at most two wrist steps of centre travel including the lever's rotation.

## Long E return

On B16898 tick 829, clay stepped 49.000 mm, the bottle shifted 56.189 mm and penetration reached 30.327 mm. On the revised branch there was no displacement or penetration. The measured centre and wrist steps from run2.log are in mm.

| Tick | X | Y | Z | Wrist step |
|---|---:|---:|---:|---:|
| 828 | 664.377 | 1161.593 | -6.333 | 36.666 |
| 829 | 625.235 | 1152.007 | -12.790 | 35.672 |
| 830 | 613.836 | 1152.007 | 22.060 | 31.214 |
| 831 | 602.037 | 1152.007 | 56.776 | 31.503 |
| 832 | 594.049 | 1114.183 | 45.124 | 36.666 |

## Verification and scope

Run 1 passed 8 of 9. The short E keyup moved the bottle centre 85.884 mm on its first frame even with the wrist in bounds. Run 2 kept that 75 mm gate and added 32 chord samples per retreat tick, checking the post against the projected vertical support of the Tripo head. Strict TypeScript and all 9 tests passed. Six tonic routes (short, long, arrows and aim, beside, side, escape) produced 720 retreat samples and 23,040 chord samples. No measured post cut; peak centre step 73.3324 mm; preview error and settled grip shift zero; peak rotation disagreement under 0.00000017 rad. Across the desktop cases, clay reach was below 560 mm, free wrist below 559.864 mm, step below 36.667 mm, peak lean 440.907 mm. All returned to the seat and released 15 ticks after up. Both left clipper placements passed. Opposite prior side histories in the query-only unit case matched actual table carry at Z = ±45.011 mm without mutating the queried world.

The eight desktop routes start with a tool resting on a seeded table and a fixed measured Donnie head. They drive the normal mouse source and step hands and table at the normal clock. Only the isolated ninth test seeds a prior hold and side history. These are not full-night, moving-head, shopping, contact, XR or production approval tests. A bounded solver can still fail to find a feasible pose for an untested geometry; the actual table retains final authority.

Commands: node_modules/.bin/vitest run tests/B16904/ --no-file-parallelism and node_modules/.bin/tsc --ignoreConfig --noEmit --target es2022 --module esnext --moduleResolution bundler --strict --skipLibCheck --resolveJsonModule --types node,vite/client src/core/facts.d.ts src/scenes/sal/puppet/system.ts tests/B16904/*.test.ts. Raw observations in run1.log and run2.log, statuses in type1.log and type2.log.
