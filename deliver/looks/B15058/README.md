# B15058 — Sal's hands cross in 3D. Diagnostic only, not a fix.

Production base F: `47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0`. Clean measured SHA `36fc386b5270af16bbe78dcf28d8a459d08c44fd` adds only the intentionally failing reproducer. No production changes retained. Do not treat this branch as green.

The guest still at `7dfc7a02b1ee7f0487c69761cea7b3317ec7f639:deliver/looks/B15040/draw.jpg` prompted this check; it does not establish an exact tick. This is a separate engine replay on F, not a pixel match or a new guest run. No valid before/after seat pair exists.

## Reproduction

With the verified detached reference copy supplied in VRPOKER_REFERENCE_COPY, run:

    node_modules/.bin/vitest run --project unit tests/B15058/self-draw.test.ts tests/men.drawseats.test.ts --maxWorkers=1

Unaltered baseline stdout/stderr: `original.log`, SHA-256 `7ea6b58a06bc71dac489d8fc0154b49f2fe06d62b2067a59033a96363cd31586`. Two red self-draw tests, two green seat tests. The first failed assertion is the nonempty crossing list; the logged physical release error also exceeds the subsequent 30 mm bound.

The test steps night.first / capture / autoplay / 1987 with registered Sal hand steps and seats the actual joined rig. It intersects finite edges against opposing skinned triangles in world space, both directions, using triangles whose three vertices have a strongest bone on the same hand. It tests hand against hand, not forearms, everything in the room, or penetration depth. Palm proxies average wrist and four finger bases. The grip statistic is nearest sampled hand vertex to riding card center, not proof of contact with a particular finger or card face.

## Original measurements

- Opening deal: 20 crossing ticks in 288 sampled ticks on each tier. This is a whole-action count, not a claim that each hit occurs while dealing to Sal.
- Dealer draws: 6440–6519 inclusive, 3 swaps, last riding ticks 6480 / 6496 / 6512. Maximum consecutive center motion while riding 7.997 mm. Same riding trajectory hash on both tiers. Progression completes.
- Rough: 24 of 80 ticks crossing at offsets 24–35, 40–43, 56–59 and 72–75. Film: 32 of 80, adding 48–51 and 64–67. Minimum palm-center separation 51.274 mm. Maximum right hold to released card center 69.585 mm; maximum wrist step 101.220 mm on each tier. Neutral seat test alone misses this: maximum 6.998 mm release, 58.552 mm wrist across all seats.
- At 6480 in world mm: palms L/R (-138,854,-395) / (-172,878,-366); holds L/R (-133,818,-398) / (-183,854,-390); card.17 (-117,836,-375); remaining two (-78,829,-371). Triangles cross on both tiers. This is not just perspective.

## Stop after three rejected paths

1. Extra left-hand clearance exceeded the 60 mm wrist bound (77.473 mm, step 7).
2. Separating support and peel with shoulder easing left 12 crossing ticks per tier, even though release error dropped to 19.932 mm.
3. Wider clearance removed self-draw crossings but broke neutral Sal/3 step 10, left wrist 78.505 mm. Live maximum 131.168 mm rough and 80.444 mm film. At tick 6480 the left hold was (-28,802,-515), far from the packet. Release error 24.154 mm did not make this a valid grip. Riding trajectory and opening deal hashes matched the original. The 10 swap and two draw-height tests passed; the two seat and two instrumented draw tests failed. No clearance claim beyond those samples.

Candidate logs are failure records, not post-fix verification. The private experiments were discarded. The production path in src/scenes/sal/built/man.ts still uses poseStroke with subsequent clearance and shoulder processing. Any future investigation needs to constrain the actual posed wrist and the supporting fingers together, including the approach before pickup, rather than merely separating hold markers.
