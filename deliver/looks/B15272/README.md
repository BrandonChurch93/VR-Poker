# T · Seed 7 desktop shop visit

One stock live page in Chromium, not the earlier stepped visitor. Job 51839 started at 7:53:10 PM Mountain Time, December 20 2026. Estimate ten minutes, hard limit twenty. No deployed address was opened. [B15271](../B15271/README.md) describes the unchanged 127-file build at 8d86c9561fb9e45b6ba467c42ff5eeff66eced9d.

The observation driver was run from the checkout root with `timeout 1200 node --import tsx out/work/B15272/visit.mjs`. The [driver](visit.mjs) uses the stock hostcheck server without a transform, a 1280×720 viewport, live seed 7 and a 480×270 render request on the software GPU. It calculates pointer coordinates from the observed house card, printed tab UV bounds and camera projection. It neither changes the clock nor injects game commands. Unlike B15259’s seed 1987 input fixtures, this is a live browser click with an 85 ms requested delay, not an event scheduled at a chosen tick. Full-frame JPEG captures are taken directly by Chromium at quality 92.

The [opening](seat.jpg) showed “There he is!” The state read just before capture at world tick 13 recorded four seats with $200 each, empty hands, no orders and a $0 pot. The page returned HTTP 200 over loopback.

## PASS · local desktop input

Job 51839 finished 8:08:36 PM MT, exit 0. [Live trace](trace.jsonl) records three trusted pointer pairs on the canvas. Ticks below describe observations immediately before screenshots, not frame locks. Each [whole JPEG](inventory.tsv) is 1280×720. The small print at this resolution is difficult to read; selection was verified via state, not by reading the image.

1. [First ante](ante-pending.jpg), tick 3573: three men $190 each, player $200 and $30 pot. The flat printed Bad ideas tab center (684.06, 595.52) took one tap at 3622–3624, 106.2 ms by DOM timestamps. [Grid open](first-tap.jpg) at 3730 on Buy it again.
2. One tap at (673.52, 556.38) on the upright tab, 3784–3788, 168 ms. [Bad ideas grid](category.jpg) at 3892. No detail, no Back needed. Neither tap bought or held an item or changed balances.
3. With the sheet still open, down at 3944 on stack.You.14 (389.27, 588.40), [grip](grip.jpg) observed at 4005. [Crossing](crossing.jpg) left of the sheet at 4144, release at 4158 (574.50, 534.51). [Paid](paid.jpg) by 4265, Sal to shuffle. All $190 plus $40 pot, still $800 total. Exactly one $10 ante, no order, purchase, shop spend or remaining grip. The open grid did not block this route.

101 paths requested, none missing, no page errors. Before and after siteHash 151fdf54952f3d916ceb7f96369101d5de79f731a916f477c9d4c153babc67e8, 127 files, 143,845,143 bytes. No second guest, deployment or headset conclusion.
