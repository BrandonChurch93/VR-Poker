# B14873 | Case bottle and opener

No production edits. The exact B14879 tree fixes the reserved-route slip and reach in these samples, but **both clear-target carries exceed 560 mm**. A legal resting place need not be reachable from the seated shoulder. Do not promote this as a green bar route.

## Child measurement

Clean detached 478354a5b860175f1e2cdcd91d4d7bb4d22059d6, tree 23acd77f3005f82551d368aaced661399f4bd5ea (see structural-manifest.txt). Stock test prefix 867379069b5ae75d10d647b5a058bc58b8522162. All routes take and open the case bottle with the left hand and initially put down the opener left. Only the retake, second lay and next grasp differ. Stopped before any deliberate ante. No changes to stock tests.

Second lay, millimetres. Up = final held pointer sample before delivering button-up. Release = first unheld tick. Peak and minimum gaps are up through up+120. Positions are x,z; errors to the solver answer at release and sleep are below .001 mm, with zero horizontal drift from release in all four samples.

|Retake / request|Solver answer|Up / release / sleep / next grip|Arm up / release / peak|Min head / hands gaps|Result|
|---|---|---|---|---|---|
|Left reserved|141.481,322.053|2199 / 2227 / 2236 / 2444|474.175 / 496.994 / 500.000|257.497 / 48.437|Pass, 186 from pointer|
|Right reserved|136.615,321.307|2211 / 2239 / 2248 / 2456|461.846 / 537.480 / 540.948|408.251 / 40.771|Pass, 182 from pointer|
|Left clear|155,275|2199 / 2215 / 2224 / 2459|651.483 / 658.777 / 661.610|384.375 / 29.241|Fail, reach 2107–2239|
|Right clear|155,275|2211 / 2227 / 2236 / 2471|565.799 / 574.182 / 577.430|423.029 / 166.085|Fail, reach 2152–2238|

Whole-route minimum head/hand gaps for left clear 151.040/26.026 and right clear 227.996/43.791. All four retained player ante, step 5, $200 and $30 pot. Empty account and paid lists; beer.take and beer.pop only. Both clear placements were literal table answers. Sleep fan/house gaps were 51.130/24.614 left, 56.792/11.901 right. Both first fail the collected faults check at geometry.test.ts:488, solely reach.

## Why the left wrist stretches

The requested carryPose and actual wrist differ while the mouse eases toward the pointer. Head (0,1200,900), shoulder (-200,1040,900), lean zero, source wrist equals world wrist. HOVER.onArm true, BOUND.on false, pastArm false. Thumb seat gap effectively zero, tip to opener centre 41.169. All coordinates below in mm.

|Tick|Arm|Actual wrist|Requested wrist|Actual palm|Actual opener centre|
|---|---|---|---|---|---|
|2106|557.552|42.757,816.566,450.545|49.055,816.565,442.942|67.607,797.249,396.338|85.345,772,352.240|
|2107|560.057|44.535,816.566,448.399|50.841,816.565,440.793|69.447,797.249,394.221|87.236,772,350.143|
|2108|562.566|46.316,816.566,446.253|52.629,816.565,438.643|71.289,797.249,392.103|89.127,772,348.045|

At 2107 requested origin (93.939,772,342.710) and palm (75.972,797.248,386.716). Rotating the actual local grip (-7.638,-60.034,-99.001) by the wrist and translating recovers the actual origin to .00004 mm. No grip break. At 2199 the wrist has reached (108.864,816.566,371.691). Lowering at fixed x,z to y=788.565 increases the distance to 661.610 at 2220, already unheld. Right peak at 2232.

In src/hands/sources/mouse.ts:7355 the normal carry clamp covers servedHeld and windingUp (2076,1864); neither includes this case opener. The clear table answer matches the asked point, so :4608 returns null, not a freed pose. The down clamp :5712 excludes the opener and the release lean :5950 requires laid === freed. In contrast the left reserved route received a 121.708 mm lean. A hypothetical height-preserving onArm projection at left up carries the grip to (105.298,360.014), itself blocked; freePlaceNear then gives (135.687,320.308). Neither is the requested point. The comparison never drives input.

Actionable in HANDS, not by weakening TABLE. A fixed wrist endpoint requires at least 101.610 mm shoulder travel left, 17.430 right. Existing MOUSE_LEAN.mostM is 450 mm, not proof of a collision-free route. Any repair must keep the wrist in bounds during approach, preserve the original world aim as head moves, allow safe body travel through opening and recovery, and check head/other hand clearance. A release-only correction misses the first fault by 92 ticks left and 59 right.

Contact caveat: solver underside (things.ts:160–165) uses the authored half-height; the tilted opener has 16.671 mm nominal gap at release, but only .436 mm under its oriented 90×4×30 mm bounding box (kinds.ts:61). Two ticks later nominal gap 4.408 and oriented corner about −11.826, then the contact turn flattens it (things.ts:2045–2064), ending flush. This is an envelope bound, not proof of visible mesh penetration or a floating rest. No rendered mesh measured.

## Receipts and reproduction

With the verified reference copy and project dependencies in place, copy geometry.test.ts.txt and candidate.config.mjs.txt to ignored out/work/ without .txt on the exact child. Run the command at the top of child-final.log. The pass-through spy records carryPose results without changing them. GEOMETRY JSON contains relay.rows around each transition, lengths in mm and position vectors in metres. The requested thumb is the pose template, not the live wrapped thumb; thumbFromSeatMm uses the production bench. Sampled columns: tick, arm, head gap, hands gap, lean, nominal underside, row gap, house gap, x,y,z. child-geometry.log preserves the original 0/4 report: child-first.test.ts.txt mistakenly subtracted q[1] instead of q[2] for z. All 12 sampled arrays match child-final.log exactly. Only the corrected report should be used for landing error and drift.

Parent control c0f56f73d5e2043948a3c1b8ff100dbe1e3ef15d on 2e4a0c8cf539cc4177abd76f31b5770db9599a67: final-type passed, final-stock 77/77. Unmodified shader rough 142 compiled / 71 linked passed before combined cap exit 124; single split film 216/108 passed, zero errors both. Earlier type.log preserves the diagnostic type error. These are not child gates.

final-life.log: unchanged LIFE blob 106e717100f67a1e00ea6708802fba5981e61cf7, 0/2. Original :376 five faults, free :368 missing beer.pop. Original bottle (-150,380) and opener (-25,405) overlap the reserved fan by 37.088 and 77.701 mm. The one-mm ring search's first legal answers (-215.586,404.462) and (141.481,322.053) are 70 and 186 mm away, not drift. The old opener also slides before sleep. Neither impossible pointer is recast as literal success. The extra-margin free control is not the clear child objective.
