# T · Seed 7 desktop shop visit

One stock live page in Chromium, not the earlier stepped visitor. Job 51839 started at 7:53:10 PM Mountain Time, December 20 2026. Estimate ten minutes, hard limit twenty. No deployed address was opened. [B15271](../B15271/README.md) describes the unchanged 127-file build at 8d86c9561fb9e45b6ba467c42ff5eeff66eced9d.

The observation driver was run from the checkout root with `timeout 1200 node --import tsx out/work/B15272/visit.mjs`. The [driver](visit.mjs) uses the stock hostcheck server without a transform, a 1280×720 viewport, live seed 7 and a 480×270 render request on the software GPU. It calculates pointer coordinates from the observed house card, printed tab UV bounds and camera projection. It neither changes the clock nor injects game commands. Unlike B15259’s seed 1987 input fixtures, this is a live browser click with an 85 ms requested delay, not an event scheduled at a chosen tick. Full-frame JPEG captures are taken directly by Chromium at quality 92.

The [opening](seat.jpg) showed “There he is!” The state read just before capture at world tick 13 recorded four seats with $200 each, empty hands, no orders and a $0 pot. The page returned HTTP 200 over loopback.
