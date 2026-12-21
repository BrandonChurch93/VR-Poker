# B15093 — low backward slip of a live card

**Red on 3b9b2bfc2baa9c2b05758f0d367a2da44ec666fb.** At input tick 1613 the table moved card.6 by 2.172076 m in one tick, from the floor behind the player to Donnie's nominal hand. Both head samples aimed within 3.58° of the new position. The card was beyond even a full standing body's length from every man. Turning the head away changed neither the motion nor the attributed return. No false play, identity loss, cost or stalled turn occurred.

## Eligibility and attempts

Kit 13-SHOP.md:116: “Where no man can reach it, it is back in its place the next time that place is out of the player's view. Cards return to the hand or the deck they belong to.”

For this deal, the card belongs to You, seat You, spot loose. The free-air toss exception in src/scenes/table/queries.ts:964–968 excludes a low stroke with vY ≤ 0.25 m/s and height below felt + 0.16 m. No cardThrows stamp was seen. The floor sweep (index.ts:978; queries.ts:1564–66) requires asleep, free, alwaysComesBack. Its farGuide guard only applies to canonical ranking and house guides (queries.ts:1489–90; things.ts:2225). A free floor card is neither a guide nor a floor stack, so queries.ts:1420–44 assigns the nearest seat's hold point immediately. The floorCard flag removes the ordinary wait, not this relocation.

History audit: dealt-card-return and stray-card-deadline take the middle card and use a scripted toss toward [1.6, 0.2]. B14874 is desktop mouse. B14988 exercises a controller/tracked change over the line, B15069/76 the high four-card fan at the draw, B15043 a house guide, B14918 a stack, B14906 keys and B15037 a firecracker. None of those was replayed. No prior low, backward, live pinch to a demonstrably unreachable floor location with a head-direction control was located. Two new attempts inclusive of this control; one remains. No product modifications.

## Reproduction

Live night.later 1987 with recorded voice lengths, hands enabled, autoplay off. Controller grip poses, head, squeeze and trigger only. Ante normally, lift with the left at the first before-draw betting turn, pull zero-based slot 3 with the right, keep the other four held throughout. Look toward Donnie or turn left. Lower the card and open after an eight-tick 0.30 m backward sweep at height 0.815 m. Peak right wrist speed 2.25 m/s, maximum wrist-to-leaned-shoulder distance 0.509 m and peak head offset 0.0012 m in the measured interval. No tracking handoff, forced input action, path or world edits.

| Input tick | Both runs |
| ---: | --- |
| 1540 | First edge or reach exit, still held |
| 1576 | Grip opens, card in air, velocity [0, −0.15863, 2.20523] m/s after physics |
| 1601 | Back wall contact |
| 1605 | Floor landing and left_table |
| 1613 | came_back on Donnie, [0.26, 0.00015, 1.943818] → [0.497, 0.94, 0] |
| 1614 | Returning through air |
| 1647 | Asleep at original row centre [0.074, 0.74015, 0.418], 107 ticks from first exit |

The pickup event's source equals the prior physical position. Subtract each man's configured standing height and the full card half-diagonal from his seat's horizontal distance to that source. Remaining gaps: Vince 388 mm, Sal 1,266 mm, Donnie 269 mm. This is a conservative impossibility check, not an arm-length estimate.

| Heading | Floor source | New position | Home slot | Predicate |
| --- | ---: | ---: | ---: | --- |
| Facing Donnie | 103.919° | 3.579° | 30.605° | Red |
| Turned left | 87.223° | 109.767° | 82.405° | Control passes |

Angles are between the forward axis and each centre, using both the input and hands head samples (agreement within 0.001°). No rendered image, per-eye frustum, occlusion, hand contact or visual quality claim. The control only shows that the named assignment is behind the viewer in that orientation; it does not make that unreachable pickup legitimate.

Both runs retained exactly 52 distinct card IDs, the same object, all five identities, poker state and the other four grips. No debit, bet, fold or trade. After restoration a deliberate right knock advanced the turn to Vince at world tick 1779, pot $40 and player $190.

## Command record

Strict 80736 passed. Facing 21849 failed only the final near-axis assertion; away 51364 passed. The test is a reproducer for the existing transition, not a post-fix acceptance test: it first requires an assignment, so removal of that assignment needs an independent test of hidden-home timing. Keep the third attempt reserved.

~~~sh
node_modules/.bin/tsc --ignoreConfig --strict --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client tests/B15093/*.ts
node_modules/.bin/vitest run --project unit tests/B15093/low-return.test.ts -t facing
node_modules/.bin/vitest run --project unit tests/B15093/low-return.test.ts -t away
~~~
