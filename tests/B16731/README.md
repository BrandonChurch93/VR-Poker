# B16731 — Sal's first show, direct flip versus five drawn cards

Base a486b65f552e69bb93aa6890684c866f63e383f2, tree 150c9ecb9be3b24f7d23bf4b87a3f1781204f353. Observation only. No changes to the game, poses, timing, writer, checkers, capture, fixtures, settings or pins.

## What happened

At seed 1, night.first autoplay, the first Sal show is hand 1, a pair of queens. The event and play row are tick 7344; the world just stepped to 7345 is the first read (time zero below). A separate live createPlayer consuming those events each tick started node 204 immediately at 122.4166667 s on FakeAudio. Panner [0, 0.74, −0.4], connected to destination, rate 1, no offset, stop or future scheduling. The selected take index 1 is cards.flip.2, not the first file. Donnie and Vince had their own flips 4 and 2 seconds earlier. Neither overlaps; no other flip through +2 s. See observe3.log:10–17,139–145.

| Relative to read | Observation |
| --- | --- |
| 50 ms | Sal enters “show his cards”. |
| 345 ms | Strongest rolling 10 ms of decoded Opus centered here. At dt20–21 the five faces point away (eye dot about −0.98). MP3 and cut WAV centers 344.938 and 344.979 ms. |
| 583–667 ms | The fan is rotating toward the eyes; at ticks +35 to +40 direct 10 ms RMS is roughly 32–36 dB below its maximum. |
| 680 ms | Opus ends, 32,640 mono samples at 48 kHz. |
| 750 ms | All five first cross to positive face dot at +45, still in his hand; +44 negative. No direct samples remain. The strongest interval leads this crossing by 405 ms and the file ends 70 ms before it. |
| 933 / 1100 / 1133 ms | First descent marker +56, first lower box edge within 0.05 mm of felt +66, all in row +68. Contact is a secondary geometry proxy, not the definition of turnover. |

Method: use the rough Sal body joined from disk, matrix reads like tests/table.salshowturn.test.ts, every card's local +Y against the normalized direction to eyesOf("You"). Zero crossing is geometric, not a claim about readability, occlusion or perception. Each FRAME has five centers, face dot, world up and oriented bounding-box clearance. PROFILE gives centered 480-sample windows (zero outside buffer, null when center outside). Times use 60 Hz world reads, not an added tick of player delay. The sample does accompany earlier hand motion, but its main transient is during the lift, not the face reveal.

This is the real player called separately on a capture-mode world, not a browser or capture audio output. Loader reports ready, other buffers have duration only; FakeAudio records scheduling and routing without physical output or natural end callbacks. FFmpeg mono decoding, not device decoding. No render, room tail, summed mix, device latency or perceptual test. Listening UNKNOWN. This is one take and pose, not a universal delay estimate.

## Timing constraints

sound/sounds.json:394–405 names the turned face-up cards and a crisp snap on felt. kit/12-SOUND.md:93–98 calls for source placement, action-following sound and capture from the same log, not a numeric turnover target. src/sound/system.ts:259–260,608–650 uses the immediate seat event for Sal; src/scenes/table/cards.ts:2273–2321 preserves the hand turn. src/core/CONTRACT.md:96–116 defines tick as when the sound starts or takes effect and at as its point then. A hidden player-only delay would disagree with that log. tests/B16667/show.test.ts:20–31 expects immediate seat placement if its seed-5 loop encounters Sal; this is a conditional constraint, not proof that loop reaches this example. No attempt here to change or bypass that expectation.

## Start ledger — 21 Dec 2026 MT

1. 09:26:11–14 setup (180 s estimate / 360 s cutoff, 2 GiB allowance). Detached approved copy check, sparse inputs including four Opus, MP3 and WAV triples verified against pinned objects. Free 17,526,525,952 bytes.
2. 09:26:58–09:27:00 (240/480 s, 1 GiB). Failed before stepping: Node lacked Vite BASE_URL; CLI files with tsconfig caused TS5112. observe.log SHA256 118092aec8ad65f82af5b8cd0b38b521c37f8eae7085f3b37a446620144d3954.
3. 09:27:27–39 (240/480 s, 1 GiB). Explicit site "/" for the same disk loader, added energy profile and mesh exit reporting; scoped tsc with explicit options and --ignoreConfig. Both exit 0. observe3.log SHA256 02a7a459a0e42a0dcd404238914b08e3079d24ce1b0025aa02398ce3c2679647. Exact commands, free bytes and diagnostic hashes in logs. No further starts.
