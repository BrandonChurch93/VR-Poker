# B14844 — What was in the hand when Vince answered?

The original glass and the served replacement both produced a real stream. Vince dodged in both cases despite the uninterrupted grip. He took a paid whiskey bottle under the same conditions. A player who released that whiskey and picked it back up got a dodge. **Whether to extend whiskey's take to paid glasses is open.** The single red case tests that hypothesis, not a settled requirement.

## Observation

Base 802f114e207b3ee382032ad9355de4de2dd112cf. First run 2026-12-20 22:12:02 UTC; TypeScript clean; Vitest 6 passed, 1 failed, 44.36 s. Only a comment labeling the open question was added to the test after this run. No product changes or renders. Use the verified external reference copy and run:

    ./node_modules/.bin/tsc --noEmit --pretty false
    ./node_modules/.bin/vitest run --maxWorkers=1 tests/vessel-answer

Live night.later 1987, auto-play off, fingers only. Each run taps the house card for one purchase, checks the money-spent event, pushes the ante and reaches the player's pending turn. A closed fist at the cheek raises temper to 2. The left hand takes and tips the vessel, then returns upright. The test rejects input presses and named holds. No game state was set. The original glass is glass.You; the paid one is bought.1, not a free replacement. The other glass stays on the table.

| Vessel | Spill ticks | Mouth flow ticks | Open / regrip | Vince response | Held at response | Fill remaining |
|---|---|---|---|---|---|---:|
| Original glass | 2468–73 | 2468–77 | Neither | Dodge 2674 | glass.You | 29.74% |
| Paid glass | 2474–79 | 2474–84 | Neither | Dodge 2680 | bought.1 | 27.08% |
| Paid glass | 2474–79 | 2474–84 | 2541 / none | Dodge 2680 | None | 27.08% |
| Paid glass | 2474–79 | 2474–84 | 2541 / 2555 | Dodge 2680 | bought.1 | 27.08% |
| Paid whiskey | 2448–58 | 2448–69 | Neither | Take 2654 | bought.1 | 97.11% |
| Paid whiskey | 2448–58 | 2448–69 | 2520 / 2534 | Dodge 2654 | bought.1 | 97.11% |
| Paid beer | 2608–18 | 2608–28 | 2680 / 2694 | Dodge 2814 | bought.1 | 95.16% |

The attached observations.ndjson contains the seven test log rows. No vessel still emitted liquid at the response. Every incident had one hands.drink.vince, one liquid.poured, a wet mark through hit + 480 and the same pending turn, step number and pot at the end. The table's spill is loss by lean (src/scenes/table/glass.ts:64–80); pourTick requires positive outflow from the mouth (pour.ts:298–306). These are not just incidental level changes. The physics does not model liquid colliding with a man's face (pour.ts:35–36); the gameplay hit uses proximity at spill. No direct fluid collision is claimed.

## Contract and prior attempts

Kit 13 §6 says take from the hand but dodge with nothing to take, including something already poured. A partially full vessel remains, not the liquid that left it. Addendum 001 lines 87–88, 120 and 141–142 and script/shop_events.json:608,875 establish the event as hands.drink.vince and the answer as temper.vince.3 only after an actual take. Paid status can accompany this same event; it is not an alternative event. These texts do not explicitly settle a held paid tumbler after a completed pour. The glass item in src/shop/items.ts supports throw or break, not a poured use. Do not relabel it as thrown.

Git history: 05a5bd469 (B2793) distinguished whiskey use from anonymous splashes without a UID. 425bbfd3c (merged by 04547e7a4, B14429) bound only whiskey to the held purchase. src/shop/hears.ts:1416–19 still sends physical glass and beer spills as hand splashes, not an order-bearing action. src/shop/system.ts:1136–46 checks the exact live order for an item use. 1e4dbd0e9 generalized cancellation before answer on loss of grip (extinguisher coverage in tests/deferred-grip). The paired whiskey trials demonstrate that cancellation; absent attribution means the same inference is not justified for glass or beer.

No prior paid beer attribution product attempt found in the examined history or kit journals; kit/PROGRESS.md at this base ends at Status 844, Dec 18. That does not prove unrecorded attempts never occurred. B14835 4e7ba9063 was one test-only run, not a product attempt or ancestor. B14844 is a single separate black-box run. Existing whiskey and beer tests do not cover a regrip on a live pending turn; tests/shop.by-hands checks the drink event rather than this answer.
