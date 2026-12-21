# B16877 — stock desktop clippers: real mask change, safety RED

Tests only, off 45d7f0c4787ccdc7db7909ecfac85ed56f4d3c2b. No changes to production, assets or earlier trials. Three starts including setup; both focused TypeScript checks passed. Both gameplay tests deliberately retain failed assertions. No render, headset, tonic, or external payment. Do not treat either route as cleared for integration.

## What the ordinary input did

Both runs use night.first, seed 877, live desktop, hands on, autoplay off, room.v1 at 16:9 and 70° vertical FOV. The house card was picked and tapped through the normal finger contact reader: Bad ideas → clippers → Buy, one 30 in-game debit. The order was bought.1 at 5035; it settled at (0.22, 0.7565, 0.16) with zero yaw. The tests use only queued mouse events; the card and loose prop are located by screen projection. The haircut drags use fixed screen positions, not head tracking. No pose, state, shop press or aim injection.

- stock.test.ts / stock.log (2f0e482d7369fb09de6ed8a82305db536cc52b6c). Right pickup, look up with the free hand, lean, motor off then on, sweep temple to crown. All 1,218 settled ticks qualified. 151 motor-off in-gate ticks were quiet. Of 511 running in-gate ticks, 324 had a painted centre; none touched paint or skin with the teeth. At tick 5834 the prior centre logic would cut, but the best tooth ratio was 1.13594 and its radial gap 19.33 mm. The current shop raised nothing. Peak shift 23.32 mm and peak finger depth 20.37 mm. Red: no mask change.
- turn.test.ts / turn.log. The TURN input record contains all 1,063 [tick,event] pairs with the exact camera, FOV and aspect; no interpolated motion is omitted. The TURN take, turn, laid and finalTake records give the resulting tool poses. Take with left, right, left, right, changing hands with Tab. For the first three takes, press E near the served tool, grab, sit back, move over the felt, Shift-wheel dy=100 (one palm-up turn), hold still 75 ticks, release and wait 180. Rest yaw at ticks 5752/6409/7066: −39.14°, +73.09°, −118.52°. Wrist to face centre in the four unmodified grips: 69.52, 106.09, 136.13, 160.20 mm. The stock fist preserves pickup orientation.

After the final take, latch via Tab and release the empty hand. Drag empty screen from (−0.96,0.45) to (−0.72,0.95), release, switch back and hold. Move to (0.54,0.57), E down, then (0.54,0.652) and (0.49,0.621) motor off. T down at tick 7803, up after 10 ticks. With E held, move through (0.53,0.638), (0.58,0.65), (0.67,0.532), (0.675,0.41), (0.60,0.60), (0.48,0.63). Release E and toggle T off. See the input record for exact timing. Maximum lean during the approach was 441.38 mm of 450; shoulder span 559.9994 mm of 560.

## Classification vs actual grip safety

Two independent worksHeard memories observe the completed engine ticks. One reads the stock pose, the other omits only the wrist-local transform certificate on a separate read-only view to select the legacy branch. This compares decisions along the same recorded motion, not two separately evolved games. Actual events and world.shop.hair, not shadow outputs, determine success. The 13×3 grid is transformed by final table p/q, not the pre-clearance grip. Gap means radial distance to the ellipsoid, not shortest surface distance.

All 2,131 settled ticks met the classifier's source, turn and wrist checks, but only 1,950 had final centre shift ≤0.01 mm. Coherence in that classifier is not a certificate of hand safety. The motor-off 96 in-gate ticks raised no events. There were 323 running in-gate ticks, 182 with a painted centre; 228 were vetoed for teeth outside, 95 had painted tooth contact.

| Tick | Observed fact |
|---|---|
| 7664 | First unsafe, motor off. Shift 5.24 mm, finger depth 4.44 mm vs 4 mm limit. |
| 7859 | First running gate. Legacy mullet, new veto. Nearest tooth ratio 1.40261; radial air gap 74.32 mm. |
| 8036 | Legacy skin, no new contact. Nearest tooth ratio 1.02284. |
| 8045 | Screen (0.67,0.532). Centre skin. One of 39 teeth painted, ratio 0.999732 (0.048 mm inside radially). Real use.clippers.mullet.donnie, G5.m02, mask 1. Shift 9.54 mm and finger depth 6.86 mm: unsafe at the event itself. |
| 8064 | First painted sample within the finger limit; depth 0.488 mm, shift 0.756 mm. Already cut. |
| 8066 | Screen (0.671607,0.492786). Four painted samples, ratio 0.977224. Zero shift, signed depth −0.044 mm. Already cut, not a second proof of a first cut. |
| 8183 | Peak shift 21.82 mm and finger depth 16.50 mm. |

Of 95 logged painted samples, 75 met the depth limit, 35 had shift ≤0.01 mm. The full route had 105 unsafe ticks (66 running). The engine raised one cut only. Donnie's mask selects the middle hanging strip, not a local crown deformation. There was no frame inspection.

The hand places its local grip; table carry then translates the prop against solids independently. The shop reads the actual metal, but the stock fingers do not follow the translation. Next check: a separate stock-grip clearance correction that keeps wrist, fingers and carried prop together within existing step and reach bounds, and verifies a safe first event near the glancing stroke. Do not count the earlier unsafe hit or the later already-cut samples as a safe route; do not widen the hit volume.
