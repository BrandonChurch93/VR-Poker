# B14783 | Core grip and seated input audit

MEASURED on clean detached B14780 e3d4a7570ba19a99133d120d137a8199e99e67ba, tree 25377e799c875c945910363373b8f444bb4f95b2. The evidence branch starts separately at 802f114e207b3ee382032ad9355de4de2dd112cf. The bundle verified (SHA-256 9262d37ba180a187959b026483ca74f97bea3c624ecf38057f505a3d9830f65d). The approved tree ID on both is 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798; the external archive copy verified 15 entries including contact sheet, covering all 14 configured keys. No master checked out. Root npm ci --no-audit --no-fund; unmodified command and tests, external outputs.

## What the grip gate establishes

MEASURED: npm run hands -- --out <external>/hands.json exited 0 in 8.815 s. All 17 unique config names in order, measured and passing with matching heldIn, no generic fallback. See hands.log and hands.json for ticks, holds, contact, clearance, return and thresholds. All routes are right-handed.

- Card fan uses the real table and game (seed 4), 161 held ticks, 805 card measurements, five returned. Lamp chain uses room systems with mouse input (seed 2), 29 held ticks; the special route measures pull and release, not a table put-down.
- The other 15 are scripted take, look, wait, put and rest on handsBench's fake table (seed 11). These are real grip definitions on surrogate fixtures. The gate checks the radius and half-height within 1 mm, not exact shape equality. It checks each script tick, then advances 30 settling ticks before measuring lag and rest. It does not check the full trajectory of a real table item after release.
- Separate diagnostic shape-check.jsonl: for each non-special THINGS kind, put one fixture at (0.2, 0.3) on a fresh seed-11 bench. Compare the bench port and tablePort.shape on that identical world and ID, field by field via node:util isDeepStrictEqual, and compare gripFor("right", shape). All 15 returned identical right grips. Thirteen shapes matched exactly: banded stack, whiskey glass, whiskey bottle, beer bottle, bottle opener, lighter, peanut, dice, car keys, ranking card, house card, cigar, cigar cutter.
- Single card has 32/0.4 mm radius/half-height instead of 31.75/0.15 mm and lacks flatHalf; roll lacks rollHalf [33,27] mm. Both pass the gate. This comparison does not instantiate real table physics.

UNKNOWN from this gate: left-hand parity, full-scene reach and contact for every grip, semantic uses beyond looking on the bench, every poker move in each input mode, headset hardware and visual quality. This is not Phase 6 or 7 sign-off.
