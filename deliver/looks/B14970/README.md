# B14970 · Local G canvas playback

The original 3,539 inputs produced a visible orange burst, both tool releases, the paid ante and the next player turn. Not tick-identical to B14962. No scored clip, audible-line claim, production-host visit, headset test or seated UI claim.

Clean c7b76b5f02d38d0390f1b47365a909325e90fa76 (tree 6ab437634d7f057d3e702de812cf3728d9702368). Existing tools/lib/frozen.mjs buildSite, publicToo false, public served alongside, local unsigned fresh browser. Vite bundle SHA-256 65fde5f8688443f4f1bbd98eb7a61ab0879411547e5da57799b933a7ab378c92, 4 files, 7006995 bytes excluding public. Source B14962.inputs.json.gz from f1de6de758a14c44d11d9d2c6c74c09c8e380a9b; checked uncompressed SHA-256 5d0c5c363f8f5ff3c840afc866aa20a8ec38498cc5617f4108a81af786f54f5e before submitting the JSON text. No new planner run.

Pass A: openSite, live, night.later, seed 1987, handsReach=1, captions=1, autoplay false. Desktop Chromium SwiftShader 768×432 rough, all three built, no fallback men; register still lists 23 sound stand-ins. From vrPoker.ready at tick zero, hands accepted all 3539 rows; step(1) through every tick. still(view) returned the game canvas, not lobby chrome. No Sit Down or audio playback. No frame swaps, replacements, retiming, audio or overlays.

## Pictures and sequence

JPEG names use published world ticks. ignition.mp4: all 60 distinct eyes samples from 1470 through 1588 inclusive at stride 2, 60 Hz game, encoded at 30 fps, 2.000 s, no audio stream. The on-screen hair caption precedes the fire responses. This slice does not include the replies.

- 1530 eyes: lit lighter by the can. 1554 eyes: orange bloom behind the player's left hand across Sal and the room; hand obscures part of the source. Not a targeted hit.
- 1800 donnie.seat: Donnie caption. 2180 sal.seat: Sal caption. 2450 vince.seat: miss, Vince partly cropped and his caption already over. 3539 eyes: poker, cards down, hands free.

## Event and timing comparison

trace.json groups cover zero-based input ticks [start,end). Each changes array starts afresh per group: input tick, left hold, right hold, lighter lit, cash, pending actor, pending action, speaking IDs. events pairs give input tick and event. max is each arm's peak actual shoulder-to-wrist distance with head lean, metres; delta is maximum absolute difference against the original per-tick in-game distances, not a vector error. details.json includes end info, missing requests and console.

All 3539 samples per side within 560 mm; peaks 540.000057 mm left, 540.000078 mm right. Largest distance differences vs B14962: 0.0001111 mm left and 0.987299 mm right. Card 297; $20 debit 648 (original 606), bought.1 served 1180 (1136). No separate stack pickup receipt in this browser trace. Left lighter 1192, right can 1335, flick 1447, untargeted use.hairspray.fire happened 1531, one fire.ball play event, releases 1748/1893. Left stack.You.13 held 2517–2587, ante 2664, deal 2964/2965, You turn $170 world 3539.

| Line | Browser start–end | B14962 start–end |
|---|---|---|
| G4.01 Donnie | 1277–1361 | 1287–1437 |
| G4.02 Sal | 1352–1424 | 1428–1495 |
| G4.05 Donnie | 1727–1967 | 1744–1991 |
| G4.06 Sal | 2012–2268 | 2036–2371 |
| G4.07 Vince | 2313–2385 | 2416–2484 |

All five browser records have notLoaded:true and cutTick:null. Last three triggered at 1531. Live startup defers loading (src/main.ts); API readiness differs from the player gate (src/ui/page/seat-ready.ts). The run advanced simulation without waiting for audio decode. No audio URL in the missing list; /sw.js, /lobby-still.json and /lobby-still.png missing. No per-file HTTP/decode telemetry or audible playback verification. Cannot infer a seated user's experience or attribute all timing changes to a single cause.

Pass B: attempted to wait for normal Sit Down readiness for the missed Vince caption. Stopped at page.waitForFunction: Timeout 80000ms exceeded (#sit:enabled), before network idle, hands submission or any requested still. The chosen 768 px viewport is below phoneMaxWidthPx 820 (src/ui/tuning.ts); src/ui/page/page.ts disables Sit in phone state even on a narrow desktop. Thus this was not a valid audio readiness measurement. No third pass.
