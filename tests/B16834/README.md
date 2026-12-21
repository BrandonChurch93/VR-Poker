# Sal's tonic during a second delivery

The mouse grew Sal's hair in both hands on separate nights. Only the no-clippers case passed in full. The other night had a **running clippers pass, not a cut**. Nothing here proves the mouse can restore a shaved strip. No rendered pictures were produced.

## How it was played

Runtime 955273a9832406cf65a41f410c07c4dd4d153f99, live night.first, seed 877, 16:9. Two independent starts of the night in one Vitest invocation. Engine desktop inputs, not a physical browser visit. The pointer follows the projected card, items and Sal's moving head. No supplied game state, head pose, hand pose, shop press, money, timing override or manual hair change. Poker shortcuts are interpreted by pokerKeys. No product changes.

Open the card on the felt and touch Bad ideas, the tile and Buy. Point, lean with E, aim again and press to pick up. Sit back, T to open the tonic. Move the tool aside; Tab and release to keep it in hand while the free index touches Back, another tile and Buy. Tab back and resume the grip. Hold E and T while pointing at Sal's hair as he serves. The subsequent hairspray purchase is for a real delivery, not a spray action. In the clip night, first try the clippers while he delivers tonic, put them down, then take the tonic with the left hand.

[route.log](route.log) records input ticks (world counter after the step is one greater). The finger checks require actual touching at the named control. The two tracked approaches with tonic and one with clippers each lost the held object for zero ticks.

| Recorded event | Plain, right | After clippers attempt, left tonic |
|---|---:|---:|
| Paid prices in order | 30, 20 | 30, 30, 20 |
| Tonic open | 5494 | 7544 |
| Splash and growth, both sourced to Sal; salBald true → false | 6433 | 8480 |
| Closest tonic center to drawn head center | 287.13 mm at 6482 | 248.84 mm at 8537 |
| Sal G5.13, Vince G5.r02, Donnie G5.14 started | 6445, 6734, 6825 | 8492, 8781, 8872 |
| First paid ante, shuffle event, Sal G5.15 started | 6810, 6870, 6991 | 8850, 8910, 9038 |
| Hand ended, next paid ante | 11224, 11490 | 13272, 13560 |
| Hair still full at final observation | 11530 | 13600 |

The first shuffle response is not the next ante. Both nights raised one use.tonic.shuffle (G5.m12) after growth (G5.m11), with the distinct reply actually started. See logs 97–128, 177–178, 349–381, 434–435. The sound evidence is engine play rows and started lines, not a listening test.

Clippers switched on and buzzed at 5968, stopped at 6967. Closest center distance 303.32 mm at 6411, no clip.cut, no sides or new-hair flag, no dispatched cut. The [tonic entry range](../../src/shop/hears.ts#L449) is 400 mm but the [clippers contact check](../../src/shop/hears.ts#L801) uses the head shape with [60 mm blade allowance](../../src/shop/hears.ts#L1741). A visual overlap or a buzz is insufficient. Compare [scripted regrowth](../shop.tonic-recut.test.ts), [direct order coverage](../shop.seated-18.test.ts), and [tonic state changes](../../src/shop/items.ts#L887).

## Limits and receipts

Opt-in command from the repo root: `B16834_RECORD=1 NO_COLOR=1 node_modules/.bin/vitest run tests/B16834/tonic.test.ts --no-file-parallelism --reporter=verbose`. It requires an unused output location and the game's local timing manifest. One pass, one strict prior-cut failure, left intact. The separate single-file typecheck rejected the CLI selection (TS5112) before checking; no typecheck pass claimed.

The four nine-state excerpts selected were clip-clippers-late (6389), plain-grow (6433), clip-reply (8600), plain-ante (11530). Exact SHA256 values in route.log lines 275, 100, 360 and 176 respectively. They are local capture inputs, not PNGs. Command: `GIT_NO_LAZY_FETCH=1 node tests/B16834/seat.mjs clip-clippers-late plain-grow clip-reply plain-ante`. [draw.log](draw.log) records failure importing the stage before the first frame. No assertion about cuff occlusion, legibility, visible hair, actor motion or live performance follows from state alone.
