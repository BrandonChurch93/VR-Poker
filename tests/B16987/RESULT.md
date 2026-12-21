# B16987 and B16994 — Sal’s empty left wrist

Base fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3. B16979 is a separate test change; its production sources are identical to the base. No edits to the historical tests, assets, puppet clock, grip keys or table code.

## What moved

The draw can interrupt a sip that has not reached the glass. The draw's target moves while the arm rotations blend; the empty wrist can travel too little early and overshoot on the last two steps. For a dominant interrupted sip, the left wrist now follows a chord between the mix's start and its pickup sample, in the collar's coordinate system, transformed back after shoulder turn and breathing. Only the open interval is corrected. The glass and felt guards still run. On a named sip's return from draw to idle, the hand now clears the rim over the transition rather than losing the collision lift in a single step.

| Cut and step | Original wrist (mm) | New (mm) | Plain cutter (mm) |
| --- | ---: | ---: | ---: |
| Sip 1, cut 8, +5 | 104.388 | 78.450 | 35.443 |
| Same, looking at Vince | 108.656 | 85.853 | 34.249 |
| Sip 3, cut 35, +26, looking at Vince | 89.099 | 42.745 | 43.125 |

These are body steps, not consecutive clock ticks. The original test bars entries over 60 mm that exceed the cutter's own step by more than 60 mm; for a named walk any step over 60 mm also has a 30 mm maximum excess. The largest new early step is 94.8 mm vs 46.1 mm plain. This is not an absolute 60 mm bound.

## Evidence, in order

- B16987 1 (4 min estimate, 8 cap): sparse setup missing a pinned Blender JSON; no draw, base.log. Start 2 (1/2 min): base2.log includes temporary observations before/after glass and before the deal solver; no trace code remains.
- B16987 3 (100/200 seconds): candidate.log is the rejected diff for provenance, not a patch to apply. final.log retains its failed preflight (missing audio/FORMAT.json), 25 paired failures and four early assertion failures. Both named assertions passed. Only the independent named return landed in 39daea64a65f56b992d9694e706031722fdae37e.
- B16994 1 (1/2 min): post1.log, shoulder-frame approach, scoped TS and 2,952 steps passed. Start 2 (1/2 min): post2.log, limit to dominant reaches, same checks with exact matrix comparison to unchanged base production. Of 3,024 paired poses the right wrist and hold never differed. Left wrist and hold were identical on 2,736 fixed samples including 1,080 from pickup until idle. Differences occurred at 72 empty approach and 151 return samples. This comparison is of the two rigs, not a live card-contact measurement.
- B16994 3 (70/140 seconds): post3.log, six selected historical assertions passed. Two views × 193 cuts, zero early failures and zero named failures, largest named excess 0 mm in each. No other cutters were run. Logs retain output with terminal color removed.

## Reproduction

Use the pinned rough body and normal repository setup. Set SAL_COMPARE_ROOT to a separate checkout with the base production sources for the matrix comparison. The paired probe covers 12 cut points per sip and view, from the prior step through +40; the historical tests independently cover all cut points through +64.

    node_modules/.bin/tsc -p tests/B16987/tsconfig.json --noEmit
    node_modules/.bin/tsx tests/B16987/probe.ts
    node_modules/.bin/vitest run tests/scene.sal.walkhome-cutters.test.ts -t 'row 6, cut by .deal the draw'
