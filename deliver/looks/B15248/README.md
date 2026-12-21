# B15248 — desktop cassette view blocked at first card tap

One live visit ended before the purchase. The shop card stayed flat and closed after the first tap. There was no second attempt. **No F rotation, cassette opening, reclosure or unobstructed boombox price was observed.** This is not a failed cassette test; the player never reached it.

## What the player saw

The [seated view](seated.jpg) at tick 16 passed the hardware and image checks. The [blocked view](blocked.jpg) at tick 3853 shows the house card under the hand. The ante was still pending, the player had $200, pot $30, and the order and purchase lists were empty.

The [failure record](error.json) contains six trusted events: down, up and click for Sit and for the card. The card press at (643.52, 595.52) lasted from observed tick 3721 to 3731. At the same coordinates the earlier [B15229 visit](https://github.com/BrandonChurch93/VR-Poker/blob/36fb7488bcde0a40368af1b378a85c548e963906/deliver/looks/B15229/result.json) went from 3723 to 3731 and opened the card.

The two intervals were 10 and 8 ticks. Both are under the [0.2-second timeout](https://github.com/BrandonChurch93/VR-Poker/blob/51cc0f74089e92aee776461e6fcd7aab741c9f4b/src/hands/sources/mouse.ts#L3712-L3747) at [60 ticks per second](https://github.com/BrandonChurch93/VR-Poker/blob/51cc0f74089e92aee776461e6fcd7aab741c9f4b/config/showcase.json#L642). Browser event ticks are not exact internal processing ticks. The reach, target and tracking checks were not individually logged, so the reason for the miss is **unresolved**. The new look angle and [F control](https://github.com/BrandonChurch93/VR-Poker/blob/51cc0f74089e92aee776461e6fcd7aab741c9f4b/src/hands/mouse-keys.json#L27-L30) had not been attempted.

## Dotted lines

Both captures show the same kind of thin black dotted outlines on either side of Sal as the earlier [price picture](https://github.com/BrandonChurch93/VR-Poker/blob/36fb7488bcde0a40368af1b378a85c548e963906/deliver/looks/B15229/price.jpg). In blocked.jpg trace the left pair up from the ashtray across the felt and stacks toward the dartboard, and the right pair from the cigar across the red doorway. They change shape between frames and cross objects at different depths.

These are a visible rendering blemish in this desktop capture, not just framing or fixed wall markings. The paths match the [two smoke sources](https://github.com/BrandonChurch93/VR-Poker/blob/51cc0f74089e92aee776461e6fcd7aab741c9f4b/config/look.json#L145-L176) and the [moving ribbons](https://github.com/BrandonChurch93/VR-Poker/blob/51cc0f74089e92aee776461e6fcd7aab741c9f4b/src/world/smoke.ts#L178-L240). The precise rendering cause and behavior on other devices are unknown.

## Hardware and custody

- One T4, driver 620.70.10. Chromium WebGL2 reported ANGLE NVIDIA Tesla T4 OpenGL ES 3.2. First nonblank 1280×720 rough-tier frame: three built actors, 85 draw calls, 18.4 ms readback, 34 ms JPEG capture, not gameplay frame time.
- 99 server responses, all 200, including GET /lobby-still.png and GET /lobby-still.json. No HTTP failures, page errors, console errors or observed context loss. The stop was a journey assertion, not a GPU failure.
- O commit 51cc0f74089e92aee776461e6fcd7aab741c9f4b. All 124 files verified against manifest blob 367220b0e0b2cd5c6077e53dc5e4f983b3f0c231. Worker manifest SHA-256 e8b5dbdc6d7a660208ceeb777d1bfc84dfb506c15951bac599d26891795ba3cf; site digest 378bfbfde7118bc53dafba58ed3010da7c6cef3d002048bb6b69d92fc7aa1e9d.
- App ap-fY8DXRLGxLXGVnoMo3cbOd, call fc-01MAB7PNY98ZGHY4D29789YCJP, Volume vr-poker-b15248, directory /B15248. Worker logged its stop at 80.847 s, committed error.json and returned. Retrieval completed on the same call. No retry, manual cancellation, deployment or separate container check.
- Scripts under out/work/B15248. All five returned files matched worker sizes and digests. Both image hashes were checked again against error.json. The early checkpoint is not the final outcome.

## SHA-256

- blocked.jpg: `f6815393a34c5fe33331e89023db22de3db1e40faa06b043ef4240653a611533`
- seated.jpg: `627abb0f48040fbebc2e2a786ee93b289839554d4b86af57385dbfb76d8b39da`
- checkpoint.json: `0d84a4f52ab9bccc657848bdb63587a574da17faa35d0e7bf0bf50b00faea94c`
- error.json: `01986e019bfdcb542dcc655d56e5537958d91703e33d5662ea39268952107162`
- run.log: `83f4031910b46160c8256d63a84fe7a8e2bc1da62efcc108508c613c1c39cba3`
