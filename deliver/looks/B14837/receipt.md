# B14837 — a continuous controller pour across two proximity zones

On 802f114e207b3ee382032ad9355de4de2dd112cf, the stock bottle moved from Donnie's zone to Vince's under uninterrupted outflow. This proves a change of proximity, not two face strikes or an entitlement to two events. The table also sent four ticks into a glass between the zones.

## Input and boundaries

Live night.later seed 1987, byHands true, autoplay false. Numeric head and two controller frames through controllerHands, no physical headset, no holds assigned, no use presses, no game writes. A right squeeze took whiskey_bottle at 1016. Grab time and physical possession stayed unchanged. During the measured sweep the greatest arm distance was 0.550001 m or less (bones 0.56), lean 0.348 m (limit 0.35), wrist step 12.97 mm or less.

## Final observations (837-c.log)

- 184 consecutive positive outflow stamps, 1130–1313 inclusive; only four spill ticks, 1130–1133. No loss of flow or regrip. The held center was within manAt range of Donnie 1130–1192, neither man 1193–1268, Vince 1269–1313. Mouth proximity independently: Donnie through 1198, Vince from 1268. Sal never entered range.
- Closest bottle mouth to drawn head center: Donnie 117.17 mm at 1130 (112.89 mm horizontal, 31.37 mm below); Vince 324.28 mm at 1283 (268.62 mm horizontal, 181.66 mm below). The mouth was always below the corresponding head center during held proximity. These are distances, not collision tests.
- glassUnder and actual pourInTick/pourTo both read glass.Donnie at 1204–1207. The remaining ticks landed on floor, rail or felt. No sip: nearest player mouth 632.66 mm vs 90 mm. See FLOW rows for each mouth, landing, tilt, glass and head measurement.
- One hands.drink.donnie and liquid.poured for Donnie at 1130. End temper Donnie 1, others 0; wetUntil Donnie 1610, others null. No further spill rows at the second proximity crossing. The test checks continuous outflow and proximity, not an inferred event for Vince.

## Attempts and commands

17 GiB free. All runs had the verified external copy in VRPOKER_REFERENCE_COPY, TZ=America/Boise and NO_COLOR=1.

```sh
timeout 4m ./node_modules/.bin/vitest run --maxWorkers=1 --no-file-parallelism --reporter=verbose tests/pour-cross/cross.test.ts
timeout 120s npm run typecheck
```

1. 837-a.log, exit 1, 5.64 s: low approach took glass.You. Not a bottle trial.
2. 837-b.log, exit 1, 6.53 s: overhead approach took the bottle. Crosswise wrist missed Vince's center proxy by 1.488 mm at 1283 (401.488 mm vs 400 mm). No glass or sip. This run did not reach two zones.
3. 837-c.log, exit 0, 6.65 s: changed controller yaw by 0.85 rad, same arm/lean caps and untouched engine. One test passed. Typecheck exit 0 (837-ts.log).

SHA-256 of final test bbcc95124be34cd05f9cfd7913b3d1876fa621cd54f9ec7c5314eca5f1dd352e; final run 69514061a13b0890239e86002e8ae04547849dadcb92b8598c3d3f3786e96839.
