# B14772 — The second press lands on the house card

MEASURED on ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9. The comment at tests/cash-takeback/withdrawal.test.ts:132–133 describes the old proximity pick, not the card under the pointer. No gameplay change, pin change or edit to any existing test. The original assertion at line 135 remains red.

## Reproduction

Run from the repository root with dependencies installed. The proof file is a standalone diagnostic based on the unchanged test's live gesture; it belongs outside the shipping suite. Copy it into an unused tests/guide-pick/ray.test.ts in a disposable checkout to use its relative imports.

    npm test -- tests/cash-takeback/withdrawal.test.ts
    npm test -- tests/cash-takeback/withdrawal.test.ts -t 'live second press: air' --no-cache
    npm test -- tests/house-card-tap/desktop.test.ts tests/hands.mouse-guide-draw.test.ts --maxWorkers=2
    npm test -- tests/guide-pick/ray.test.ts --no-cache

MEASURED: withdrawal 10/11 (only air red, including cold repeat); explicit ranking and settled retake both pass. Related suites 6/6, including a blocked control, unprinted edge and guide draw. Diagnostic 1/1. The supplied B14769 scratch build reproduced the same air failure in isolation. Approved-copy SHA checks 15/15; config filenames 14/14. No rendered frames or private build history included.

## Which ray wins

MEASURED: after release (mouse tick 3945, world 3946) and after consuming the down (mouse 3946, world 3947), NDC (-0.027140505, -0.497039008) and eye (0.0431133, 1.0207721, 0.7214086) are unchanged. Coordinates and distances below are metres. The live desktop camera uses world.hands.head and eyesFovDegrees (src/capture/gamescene.ts:94–110). The replay constructs its THREE.Raycaster independently of the mouse camera. The tiny directional difference comes from the stored head orientation.

| Measurement | Result |
| --- | --- |
| THREE ray | (-0.031891442, -0.489002030, -0.871699461) |
| Mouse ray | (-0.031891442, -0.489002111, -0.871699416) |
| Rounded house mesh, both snapshots | Only guide hit: (0.024945551, 0.7422, 0.224823444), distance 0.569674731 |
| House input face | (0.024945554, 0.7422, 0.224823552), distance 0.569674637. Edge z=0.2235: inside by 1.324 mm. |
| Ranking front plane | (0.024867293, 0.741, 0.222684422), distance 0.572128614 if extended. Edge z=0.2135: outside by 9.184 mm. |
| Cash at down | (-0.040588833, 0.783, 0.092883017), airborne, centre 118.023 mm from ray. After step still airborne, 120.895 mm off. |

The rounded plate uses the actual outline, extrusion and resting lift in src/shop/draw3d.ts:2188–2194,2896. The housing centre is y=0.7405; drawing adds 0.0009 and the 0.0016-thick plate adds 0.0008 to the face, matching src/shop/touch.ts:79,111–112 and src/hands/table-port.ts:785–791. The midplane at y=0.7405 alone would miss by 1.707 mm. The ranking envelope in the replay deliberately includes the entire card up to rankingFaceLift (src/scenes/table/draw.ts:1612–1614,1717), even corners; the ray misses that upper bound. This is a geometry check, not a framebuffer capture.

## Priority and gameplay

1. src/hands/sources/mouse.ts:7479–7485 consumes queued events before lean integration at 7742–7775. The left hand is free with no remaining line. The stored drag eye (0,1.2,0.9) is not the clicked view. At 1175–1191 a non-stack live pick precludes a saved-eye stack retry.
2. The generic pointedFrom candidate uses centre-to-ray distance within pickup circles (900–967), not first surface. Ranking 37.609 mm versus house 38.129 mm: it predicts ranking. Neither guide's centre plane is hit inside its rectangle. Cash is far outside its 31.5 mm radius, not playerMoney while airborne, and does not occlude the print.
3. B14414 (aa6d41f7) added the actual felt print ahead of noteEnd and proximity selection at 6342–6347. onPrint and feltPointed (3555–3589) require a front-facing hit and reject a nearer intervening box. This press is unobstructed. grab names the house card before contact, not a late collision substitution. The unnamed-pinch fallback in src/hands/system.ts:704–721 is not this mouse path.
4. The only grip is house_card. The original wager commits once at tick 4019, balance 190. A hold, not an early up on a control, was replayed. The existing explicitly aimed ranking case passes; settled cash is recovered with no bet and balance 200. Reversing priority for the stationary pointer would take a card the ray missed instead of the one actually hit.
