# B14881 — Vince takes the glass that poured, not a spare

Dec 20, 2026. Builder ruling on kit/13-SHOP.md §6: an unbroken purchased glass held continuously after a partial pour is still there to take. Main journal 24141256 (Status 1074) listed this as unresolved. B14844 (95d7396087b785ef6a0d053c6df9baa97eba4a2d) was a test and proof, not a glass product attempt. B14835 (4e7ba9063) was beer evidence, B14843 addressed beer, and B14844 cites 425bbfd3c for whiskey and 1e4dbd0e9 for cancellation on release. No earlier glass attribution fix found in those records. One product attempt here.

## Baseline and change

- Exact base 5c0297f9eb154ed45ef79b54274ec324c58abd4e. Before edits, detached local 5a3cadabf50c11d7f28a753ad96e0462d548ab2a added only the unchanged B14844 tests/vessel-answer/pour.test.ts. This local fixture is not an ancestor. glass-red.log: 6 passed, 1 failed at line 154 (exit 1, 41.29 s).
- Product 56ba3c62ca6f950e370b60ad30d10ed8b3611993. A physical glass spill still uses drink_splash, not the thrown-glass item use. Only a Vince pour can attach the matching unique sale, live loose glass and physical grip to that splash. Until the answer, losing the live order, glass instance, side or grab tick cancels it. A second member of the same order is ambiguous because keepStep takes a whole order.
- Clean tests 02c4f13a514960058089a25beaec80b9059605d0. Same live file under tests/paid-glass-b14881, blob efa3ba99e5b56019d7e17bc5ee22b547d3aef185 including the historical open-question comment. No other test ancestry. See integrity.log for trees, comparison and external reference-copy checks.

## Measured

live.log: 7/7 in 50.33 s. Finger-only night.later seed 1987 on a live pending turn. Same spill 2474–2479, flow 2474–2484, same 27.08% fill at reply. Instead of dodge at 2680, exactly one take of bought.1 at 2680, then away. One hands.drink.vince and liquid.poured at 2474; temper.vince.3 answers this incident. Pending turn, step and pot preserved. The six other JSON observations match baseline field for field. Stock dodges at 2674. Release 2541 or release and retake 2555 both dodge at 2680. Whiskey held/taken and regripped/dodged at 2654; beer regripped/dodged at 2814.

focused.log: 13/13 controlled shop cases, including a second paid glass, wrong/missing sale, stale order, confiscation, breakage, duplicate member, changed object, hand swap, grab stamp, thrown sound and anonymous splash. These simulate shop observations, not additional hardware trials.

- adjacent.log: 300 s batch cap reached (exit 124) during shop.lateorder after shop.by-hands reported 166/166 in 284.774 s. No overall pass claimed for this command. The 13 unfinished files ran separately without changing thresholds.
- orders.log: 55/55 across six files, including complete lateorder, laststep, buying, items, temper and vincekeeps. bottles.log: 20/20 beer and whiskey. pours.log: 18/18 hearing, episodes, deferred grip and replacement orders. Combined adjacent coverage 259 passes across 14 distinct files.
- types.log: npm run typecheck exited 0. shaders.log: 2/2 in 265.12 s, rough 142 compiled / 71 linked, film 216 / 108. Zero shader, console shader or GL errors in either tier.

Logs were collected outside the clean committed trees before copying here. VRPOKER_REFERENCE_COPY pointed to verified external copies. No hardware headset, full suite, deployment, direct fluid collision or unrelated frozen whiskey timing claim.
