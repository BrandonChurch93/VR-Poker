# B14818 — A held mouse press nudges the house card before pickup

RED on plain public gameplay 802f114e207b3ee382032ad9355de4de2dd112cf. Test-only child 577a96118635d148faa3e8396edec1ddd7f1c8c3 on agent/house-pregrip-b14818. Neither B14806 nor any private changes applied. Original tests/hands.mouse-readhand.test.ts blob 9901d434decb3cf6e9123bb0a8092e8258d842b9 unchanged; new tests/house-pregrip/approach.test.ts. No gameplay edits, changed limits or timing exceptions.

## One run, no retry

External copy previously checked against the manifest and configured references; verified again with sha256sum -c MANIFEST.sha256 in that copy. Node 20.20.2 / Vitest 4.1.12, 7.5 GiB free. From the checkout with dependencies installed:

~~~sh
mkdir -p ../out/b14818
df -h .
VRPOKER_REFERENCE_COPY="$PWD/../out/matrix-refs" timeout 420s node_modules/.bin/vitest run --retry=0 --maxWorkers=1 --reporter=json --outputFile=../out/b14818/pregrip.json --reporter=verbose tests/hands.mouse-readhand.test.ts tests/house-pregrip/
timeout 180s npm run typecheck
~~~

pregrip.json exit 1: 8 pass, 4 fail, zero skips, split identically across original and new tests. Both original failures and both new failures report 1.6149376029896476 mm vs ≤1. typecheck.log exit 0. For each new assertion inspect meta.trace.steps, including both source wrists, actual wrists, physical push points and pushWith call results through first grip. The Vitest spy is pass-through with no replacement; the stock case is uninstrumented. The integration result, not a reconstructed contact estimate, determines movement.

## Default pointer route

createEngine with makeSystems({playerByHands:true}), seed 1987. Real mouseHands(config, tablePort), default view as in the original test, not a room.v1 override, scripted poses, browser events or a headset. Wait for the player's prompt; point from (0,−.2) to mouse.screenOf(card.p) in 20 moves, wait 20. Tab down/up one tick each then 0 or 6 ticks, or no Tab and wait 6. Hold button 60 ticks, F down/up, step 60. No release while approaching. House aim [.005,.7405,.286] maps to [.006390407,−.190621188]; ranking aim projects to [0,−.040777622]. The source actually requests pendingPickup on the correct card from step 1 in all six cases. House take distances L/R 591.127/588.442 mm; the nearer right hand is lent the mouse after Tab, not an accidental target change. Ranking is equidistant and keeps the chosen side.

| Target | Tab | Down | First push and first motion | Grip | Final hand | Max before grip (mm) |
| --- | --- | ---: | ---: | ---: | --- | ---: |
| House | none | 3470 | none | 3486 (+16) | right | 0 |
| House | +0 | 3466 | 3481 (+15) | 3488 (+22) | right | 1.614937603 |
| House | +6 | 3472 | 3487 (+15) | 3494 (+22) | right | 1.614937603 |
| Ranking | none | 3470 | none | 3492 (+22) | right | 0 |
| Ranking | +0 | 3466 | none | 3488 (+22) | left | 0 |
| Ranking | +6 | 3472 | none | 3494 (+22) | left | 0 |

Down is the input tick. All other ticks above are post-step (engine tick + 1). The maximum starts from the position at down and includes every tick strictly before the first hold, exactly as stock. First held displacement is retained but not misclassified as pre-grip. Both house Tab cases remain closed through +21 and open at +22, not during the shove.

## Where the line changes

In src/hands/sources/mouse.ts the ordinary nearer-hand pickup begins while an early up on print could still redirect to a tap (6336–6356, 6505–6515). The across-card approach (3061–3066, 3200–3206) intends to come over the grasp and descend vertically. But the temporary feltTap condition also calls onArm on the interpolated wrist (6822), projecting its horizontal position while preserving height (2344–2352). The descent's start is the actual projected wrist (6799–6801), not the originally planned over point. The existing checkFeltTap at 7518 drops the pending tap when age exceeds ticks(.2) = 12 (3617–3621, 3591–3595). The held button has not asked for a tap.

For both Tab delays the first downward sample is still projected. On +14 the age is 13 and the raw mouse wrist follows the unprojected easing toward the original grasp. This is a source-line inference cross-checked against the numerical wrist samples, not a spy on private mouse state. For example, apply the source's quintic easeBoth at 2/6 to +12 and +18: the calculated x/z [.048277628,.422269089] match +14 raw rounding. A still-projected result would instead be [.050275619,.428560196]. At 1/6 the projected x/z [.049178705,.425106338] match +13. No change of reach bound is proposed.

| Step | Right raw wrist x/y/z (m) | Empty flat underside minus card top (mm) | Actual pushWith result |
| --- | --- | ---: | --- |
| +12 | .0489600 / .7858204 / .4244177 | +12.000 | empty |
| +13 | .0491787 / .7844069 / .4251063 | +10.587 | empty |
| +14 | .0482776 / .7774624 / .4222691 | +3.642 | empty |
| +15 | .0473343 / .7659087 / .4192989 | −7.820 | house_card |
| +16 to +18 | ends .0457087 / .7459969 / .4141802 | −7.820 | house_card each tick |
| +19 to +21 | unchanged | −7.820 | empty |

At +15 the hands system keeps wrist y at .766, but incoming and actual horizontal wrist movement are identical. Both hands hold nothing. Right flat centre moves −.9433/−2.9702 mm in x/z. It is 57.769 mm from the card axis inside the 107.5 mm push radius sum, forward dot +.00018003227 m². Left is 204.175 mm away, 47.356 mm high, forward dot negative, returns nothing. src/scenes/table/index.ts:917 calls the real queries.ts:1269–1330 pushWith; index.ts:949 then advances free things. The sleeping card wakes and moves from [.005,.7405,.286] to [.004511175,.7405,.284460820] in that one step. The later three returned pushes add no distance. No-Tab house has nonpositive forward dot as it comes low; ranking has no lateral flat travel during its descent. Neither has an actual returned push.

The implicated path is the mouse pickup's transition out of provisional tap projection, not shop release handling or a physics exemption. Raw wrist distances from the nominal seated right shoulder [.2,1.04,.9] at +13/+14/+15 are 559.999/565.838/574.026 mm; these are not a moving-shoulder clearance certificate. Ranking's zero shove also says nothing about reach compliance. No new trials, no browser or rendering proof and no manual signoff.
