# B16871 — a painted tooth beside skin

Base e4f851a3526e1da8723da8ce4f2881622d925358. The only production change is src/shop/hears.ts. Kit 13-SHOP §§5–6 and addenda/001-shop-lines.md:108 distinguish cutting a strip from a pass over bare skin. On Donnie any strip raises the mullet event. No purchase, scene capture, player reach, headset, payment, or rendered-frame claim.

## Evidence

Baseline 0b277d4a19bac80432654cbdf199dd09b287cdf3, before.log, is intentionally retained red. With the tool centre and face centre both mapped to skin, Sal's unanimous-face check fell back to the centre; Donnie used the centre directly. At two head yaws the original shop returned only skin for all six available mixed and single-tooth fixtures. The rough Donnie fixture search failed because that head stores hair on _PART 6 instead of a separate mesh. The first standalone typecheck also omitted the repository's ManState augmentation. The final test reads the rough mesh as faces/hair.ts does and includes the declaring module on the typecheck line. No production changes to those files.

Final after.log: 5/5 focused Vitest tests, TypeScript exit 0. The settled-grip test uses stock fistOn, derives wrist from tool and grip, and passes the input through worksHeard and applyItemUseAction. The metal corner is placed within 1e-9 m of an actual marked mesh point. Both the body centre and metal face centre read skin. The nearest sampled bare vertex to the face centre was within 4 mm in these fixtures; it is not a runtime threshold. The two fixed head yaws are +0.72 and −1.17 rad. The old body gate ratios are 0.9722–0.9943 (accept ≤1). Clipper dimensions, grip, distance checks, stroke memory, effects, art, tonic, and hairmap.json are unchanged.

| Mask | Mixed hair / skin | Single marked vertex (1 / 38) | Cut mask | Changed XYZ components | After tonic |
|---|---:|---:|---:|---:|---:|
| Sal grey rough | 15 / 24 | 1652 | 4 | 969 | 0 |
| Sal grey film | 17 / 22 | 3497 | 4 | 13810 | 0 |
| Donnie rough | 7 / 32 | 3640 | 2 | 549 | 0 |
| Donnie film | 16 / 23 | 458 | 2 | 2766 | 0 |

Each three-tick hold raised one hair event; the tonic action restored original mesh positions and removed the cut mask. Sal's touched vertex moved and his grown shell was applied after tonic. Donnie's touched scalp vertex did not move: the existing effect shortens the matching third of hanging hair below his ears. That is not a local crown deformation.

No cut from motor off, out of range, the flipped blade, an outward blade at a painted body centre, a tool centre buried in the head, a translated-away table row, or a 75 mm lower pass with zero painted samples. A distinct hanging-mullet box probe verifies contact outside the scalp, including the opposed blade. Legacy missing local pose, XR-marked and closing grips kept the previous skin result. No existing tests were edited or rerun. No broader regression suite was run.

## Scope and limits

Only settled, tracked, named non-XR holds with coherent wrist, local grip and tool turns use the new test, and only for Sal's pre-tonic grey/skin and Donnie's mullet/skin. A 13×3 grid tests the final table pose against the ungrown head and Donnie's unexpanded hanging box. One nearest painted contact supplies the patch; the old gate must already accept the held centre. This is a discrete directional mask test, not continuous triangle collision or direct sampling of a live texture. Mixed solid poses outside this grip contract use legacy handling. Mustache, bald crown, grown hair, Vince, and other props are outside this change.

    node_modules/.bin/vitest run tests/B16871/crown.test.ts --no-file-parallelism --reporter=verbose
    node_modules/.bin/tsc --ignoreConfig --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client src/core/facts.d.ts src/scenes/sal/puppet/system.ts tests/B16871/crown.test.ts
