# B16946 — Vince pick, matched physical controls

MEASURED: all ten failures reproduce on the private B16942 join
`8e9c338827acdd516d1521b6add11df9f8ead89a`. All ten pass on
`545472e69ddb70d5d7d14ce955d64942f919985f`, a merge of the same join
and `ff5e374986fbe5278d10f9e344f910eb653a6c93`. These are geometry
defects in the old pose and ride, not missing assets or stale assertions.

The common ancestor is `36d0cbae36edd8fb28d4f4864fea8d74443884a8`.
The Vince line adds e1b5e9ae, e598294c (motion inspection only), then
ff5e3749. The merge changes only src/faces/names.ts and adds the original
tests/B16914/{ride.test.ts,motion.ts}. All three files are byte-identical
to ff5e3749. The B16919 audio tree is unchanged. No historical test,
expected failure, threshold, Tripo file or pose was edited in this check.

| Check | B16942 film / rough | With Vince film / rough |
| --- | --- | --- |
| Laugh, jaw 0.50: signed lower clearance, mm (allowed −0.30 to +0.50) | −1.94 / −2.46 | +0.31 / −0.12 |
| Laugh: visible length as fraction of mouth width (F2 0.305 ± 0.060) | 0.377 / 0.386 | 0.356 / 0.362 |
| Visible tooth crossing, inner tip hidden, and closed-lip seating checks | All three fail on both | All three pass on both |
| Purchased ball to pick, tick 1608, mm | −16.27 / −17.78 | −12.30 / −13.81 |
| Replacement finger surface gap, tick 1788, mm (under 4) | 2.53 / 2.53 | 2.45 / 2.45 |

Before: 10 red, five ball and replacement controls green. After: 16 green
including the new non-laugh stretch control. The other 37 cases were outside
the name filter in both runs. The inner-tip test samples the existing 1.80 mm
rim, not a relaxed radius. No drawing, capture or visual approval is implied.
Logs omit ANSI escapes, filtered-out rows and repeated failure diffs.

Run from the repository root with the verified reference copy configured;
omit tests/B16914/ride.test.ts on the baseline:

```sh
node_modules/.bin/vitest run --project unit tests/faces.head.vince.test.ts tests/men.vince-pick.test.ts tests/B16914/ride.test.ts -t "toothpick|purchased ball|finite sweep|lower hit|interrupted approach|cutter targets|ordinary additive" --reporter=verbose
```

Scoped strict TypeScript exit 0 for these three test files plus
tests/B16914/motion.ts with the repository's ES2022/Bundler options and
src ambient declarations. The motion inspection itself was not run.
