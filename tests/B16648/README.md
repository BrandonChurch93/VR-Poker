# B16648 — Vince caught the dart and returned it to the board

One continuous desktop visit to the stock build of 2e602d67086cfc51983c3cb6ac78d2d198446e10, tree f7cad0d3da7551aebf0d761c7385950d7df31d36. The player bought three darts before paying the ante, threw the first at Vince and left two on the felt. [Vince holds the dart](10-catch.png) and [answers “Like that.”](11-result.png). The game recorded the return as Vince’s, not a player bull. This is one live mouse run, not a headset, listening or performance test.

## What the game recorded

[Throw samples](throw.json) track bought.1. The right hand held it at tick 1418; it was in the air by 1422. At 1438, shop.dartHeld names Vince, since 1435, throwTick 1459. The table’s retired dart was at [−0.678974449069703, 0.9768374000000003, 0.15002945350636543]. The stuck row names the same ID, by Vince, from this point at 1459 to the dartboard at 1471.

- 1435: one catch.palm play, source Vince, at [−0.39999999999999997, 0.74, 0]. This is the sound anchor, not the physical retired position.
- 1471: one darts.board play, source dart, at [−0.4674827306358838, 1.725339925559387, −1.9119897871939413]. All three coordinates match the stuck point exactly, 2.203839 m from the retired position. Both requests used gain 1, take 1, rate 1, loop false. No darts.bounce request in this trace.

## Inputs and observations

Chrome desktop, 1280×720 viewport, scale 1, local stock dist, query `?mode=live&preset=night.later&seed=1987`. No headset, autoplay, time control, custom game code or state writes. Input used browser pointer and keyboard events only. Read-only vrPoker.state(), events() and mouseAt() supplied observations and screen targets. The live clock advanced slowly on this machine.

1. [Sit down](01-seat.png), hold the [house card](02-grip.png) at (644,619), F, Tab and release. On the [menu](03-menu.png), click Fun and games (748,401), [Three darts](04-darts.png) (681,426), Buy (790,453), Back (788,474). The [order](05-purchase.json) records tick 309 and the card balance changed from 200 to 180. Tab back, press and drag the card toward its start, release.
2. Sal began [serving](06-serve.png) at 956. The purchase settled at 1184 with [three darts](07-table.png). Lean with E toward the first (766,558), re-aim as the view moves, press at (838,613), [take it](08-taken.png), release E while holding the button.
3. Drag toward [Vince](09-aim.png), ending at (157,189), and release once. The player's ante remained pending. No retry.

The PNGs are unedited browser surface captures. Each matching JSON brackets its capture with before/after arrays: tick, pending action, left and right holds, card open, card details, purchases, house-card/dart positions and projected pixels, Vince head pixels. The data object is a subsequent read, not the screenshot tick. For example the catch frame was bracketed by 1442–1458 inside the held interval; the result was bracketed by 1478–1494 after landing. Frame samples are not an every-tick trace. [SHA-256 checksums](SHA256SUMS) cover all images, observations and the original build log.

## Starts, 21 December 2026 MT

| Start | Time | Free bytes before | Growth above 5 GiB floor | Estimate / cap |
|---|---|---:|---|---|
| Verify clean sparse pin and dependencies | 08:42:59–08:43:01 | 8050610176 | 1 GiB | 2 / 4 min |
| [Stock npm run build](build.log) | 08:43:01–08:43:24 | 8050196480 | 1 GiB | 3 / 6 min |
| Local desktop visit through server stop | 08:43:31–09:06:13 | 7687200768 | 2 GiB | 14 / 28 min |

The existing independent out/work copy of tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 passed the 15-row manifest check (2711c8ef8df9cac46f3d4573daa3ab9b33e768d0). The stock build stamped a clean 2e602d67 before the evidence commits. Only tests/B16648 changed afterwards; the served build did not change. Local server stopped without publication.
