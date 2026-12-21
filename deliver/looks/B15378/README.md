## B15378 — same-side return separation

AA 07f220cea07dc2136fb13d8bb90f7c05d52e7718 tree 29cef47b8e8cccb4b92c3454cac92ef1de6abac2. Test 11a73dc159e1fdb1d62f1764b648f379ceee466f copies B15370 e7dc397dffdefb43132dcda147af6acdb313df09 with only observation and stricter checks added. Product 8c6512347bf08b33e35ef36d1e28b0ffe9ef2445 tree 4bffe717c640ee404dc83bf248c129a485916db0 changes letgo.ts alone.

### Red from the saved live trace, not a fresh launch

[Attempt 2/3](https://github.com/BrandonChurch93/VR-Poker/blob/43714b74cdac615566a823e5ec525e8bd76c5880/deliver/looks/B15370/two.log) records TRACK centers, not quaternions. Attempt 1/3 was the rejected project selector. At tick 1503 the centers of 0 and 2 were 0.213194 mm apart, less than the 0.3 mm sum of inscribed radii at ANY orientation. The old route (letgo.ts:629–642) turned to yaw zero face down on the first leg (or started within .01 degree); its corridor and spread were coplanar. On samples 1493–1516 at least one pair shared y=.94 and had XZ gaps below the full box dimensions 63.5 and 89 mm. All ten pairs did so 1493–1507; 0 and 1 did so all 24 ticks. This is geometry, not evidence of what a headset saw.

### Offline calculation before live approval

Read each original FIVE.rows way as semicolon-separated points (x,y,z,slideFlag). Use its first point as the floor start, insert one lift of 2D vertically with D = hypot(.0635,.0003,.089), and retain all four old destinations. Starts were 1456 for 1 and 4, 1457 for 0,2,3. Waiting peers sort top first, then farthest outboard, then slot, five ticks apart. A moving card does not restart. The departure order is 1,0,3,2,4.

|Slot|First exit|Lift origin tick|Motion ticks|Predicted home|Elapsed / 180|
|---|---:|---:|---:|---:|---:|
|0|1387|1461|76|1537|150|
|1|1388|1456|75|1531|143|
|2|1389|1471|73|1544|155|
|3|1389|1466|71|1537|148|
|4|1388|1476|70|1546|158|

For length L, N = ceil(1.5 L / .05). The turning leg exceeds .36 m, so even 180 degrees does not increase its length at 25 degrees per .05 m. At each integer tick t walk L u²(3−2u) along the polyline, u = clamp((t−origin)/N,0,1). Peak step 49.7524 mm. Check all 900 relative linear segments between consecutive poses over ticks 1456–1546, including settled cards.

- 180 pairs entirely before the end of both vertical lifts: fixed XZ, no turn; vertical ordering preserved and absolute height difference never decreases. The initial floor orientations cannot be reconstructed from this log. No new intersection if initial floor boxes fit. The passive observer checks actual orientations.
- 344 pairs not in the other two groups: for relative positions a and b, v=b−a, f=clamp(−dot(a,v)/dot(v,v),0,1) or 0 when stationary. Minimum of length(a+fv)−D was +11.4196 mm. The circumscribed spheres bound all intermediate rotations.
- 376 pairs both past the turn: take the largest over axes i of max(min(aᵢ,bᵢ),min(−aᵢ,−bᵢ)) minus the full box extent on that axis, with subtraction before the axis maximum. Minimum +2.0390 mm. This includes spreading, descent and resting row neighbors.

These bounds concern this trace only, not arbitrary floor scatters. The new test retains the identity, money, action, grip, turn, tracking, reach and per-card deadline checks. Its added observer measures actual quaternion changes, encloses each moving box by its ball or finds a separating axis over the step with a radius × angle allowance. No new renderer, configuration, hiding, input or state manipulation.

Preparation budget 6/12 min. External approved copy verified 15 hashes and 14 configured keys. Strict scoped TS 25/50 s, 12152832 KiB free, passed in 2.305 s:

~~~sh
timeout 50 node_modules/.bin/tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --resolveJsonModule --isolatedModules --types node,vite/client tests/B15378/*.ts src/core/facts.d.ts
~~~
