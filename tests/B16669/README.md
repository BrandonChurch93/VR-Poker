# B16669 — two purchases in use, mouse, Donnie

No measured grip fault on this route. This is a contact audit, not a change
to production or to a gate. Base e55813b0bd0dc8cfcc6dc042a731a515947b0840,
tree 77a93e77bfd7a6a5407b559e05746ea44e855fc7. Test committed before execution
at eb2b4127f5a53486b372e23f04c03f6a3f44167d.

## Interaction

The regular single-object bench (tools/lib/gate-hands.ts:83–125) takes,
looks, waits, puts and rests. This complements it at actual use under
kit/03-METHOD.md:119–125 and kit/13-SHOP.md:75,130. Follow the Donnie route
in tests/hands.mouse-flame.test.ts:284–299 without running or changing that
file. One startNight, night.later seed 1987, mouse with the seat view. Two
shop.buy presses, not menu traversal. No pose injection. Take the served
lighter, light it, buy the spray, switch hands, take it, point and squeeze,
release both by mouse, then step another 180 ticks. Both use.hairspray.fire
and use.hairspray.fire.donnie dispatched. No test of whether the pictured
jet intersects the pictured wick.

## Observations

World ticks 829–2563 inclusive, every step from the first served rest plus
one, through both drops and settling. Measurement starts for the can after
its own served rest (630 steps). Tick labels are world.tick after stepping.
Negative signed depth means a gap. Exact extrema and their ticks are in
observation.log. There were no missing readings flagged in scope.

| Measure | Right: bought.1 lighter | Left: bought.2 hairspray |
| --- | ---: | ---: |
| Grip | lighter | generic fist |
| Grab / first free tick | 1129 / 2399 | 2119 / 2340 |
| Held / fully blended ticks | 1270 / 1264 | 221 / 215 |
| Blend ticks (limit 7) | 6 | 6 |
| Worst own depth, mm (limit 4) | 0.9655 | −0.0129 |
| Worst closed thumb offset, mm (limit 8) | 0.0000 | 2.0919 |
| Minimum opposite prop gap, 221 paired ticks, mm | 46.906 | 123.172 |
| Minimum opposite prop gap, 20 firing ticks, mm | 46.906 | 123.787 |

Minimum hand/hand, hand/head and felt gaps over all 1,735 ticks were
73.208, 195.562 and 30.327 mm respectively. Both purchases ended asleep
on the table. Drops are not aimed put-downs: the 2 mm return check is
unmeasured here, not a pass.

## Scope and limits

The gate readers in src/hands/bench.ts:43–86 use the live table port for
shape/layout. Thumb seat applies after blending. Opposite fingers including
thumb use shown curls in the opposite wrist frame against each table pose:
the can's round body and the lighter's authored three-box open outline
(src/hands/grips.ts:327,1020–1030,1148). This is a grip-envelope check,
not exact lid animation before ignition or a triangle-level surface test.
The small can skin gap is not a guarantee about model tolerances. The bench
hand/head/felt checks use landmark balls, not a full mesh. Other props,
whole palms against the opposite object, exact nozzle and striking contact,
other targets, mirrored or tracked inputs, and visual judgment are unknown.

## Execution

Two starts, no repeat. Setup 5.73 s (180/360 s, 2 GiB projection),
15/15 detached references verified, matching lock and local dependency
copy. Combined proof 27.25 s (120/240 s, 1 GiB projection), stock
npm test -- tests/B16669/contact.test.ts then npm run typecheck, both exit
0. Each disk check exceeded projection plus 5 GiB. Logs strip ANSI color
and trailing horizontal whitespace. SHA-256:

- contact.test.ts: 9f21c6c4ba1e81efdeee8d603c8ee27a554a9c82542c7864ed99a31e401b6fb6
- setup.log: f386fc0ad1f43a4fe72824f0bbb334d594521159a86070ebc4e707f43fc229c9
- observation.log: 778da3f09b512ffce594fb1331c042f68b23a459b515f31dac668ddae03ed0d1
