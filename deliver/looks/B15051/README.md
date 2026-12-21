# B15051 — seated close views during recorded speech

Technical stills only, without a picture counterpart. A captured instant inside a recorded word is not a lip-sync test, a motion check, a grade or approval.

Clean D `df7cd43343ac660a526380394ec247e0c1c9a1b0`. Recreate the event source with `npm run take -- --preset review.hand --seed 27 --out out/work/B15051/review.hand.take.json`. This is the scripted review hand, not an unscripted playthrough; see `src/capture/reviewhand.ts:1–19` for its special selections, including Donnie's A6.43. The take stays out of Git. Its adjacent original record gives SHA-256 `8371918a4a0a8ce539d711f3fa75331e848f597336f4bef51a70b051d93b5e9f`, also verified against the generated file.

| Camera and speaker | Line | Frame → night tick | Speaking ticks | Voiced span (s) | Selected word (s) | Sample offset (s) | Mean level |
| --- | --- | --- | --- | --- | --- | --- | --- |
| sal.close · Sal | A2.01 | 604 → 8969 | 8920–9062 | 0.030–2.060 | draw 0.666–0.948 | 0.8167 | −14.4 dB |
| vince.close · Vince | A6.38 | 1416 → 10593 | 10565–10652 | 0.030–1.190 | pay 0.383–0.544 | 0.4667 | −12.7 dB |
| donnie.close · Donnie | A6.43 | 1564 → 10889 | 10809–10943 | 0.020–2.070 | can't 1.170–1.413 | 1.3333 | −14.2 dB |

## How to check the moment

- At 60 ticks/s and 30 capture frames/s, the take starts at night tick 7761 and runs 9600 ticks. Add twice the frame number to 7761. Read the last `slices.talk` and `slices.men` entries at or before twice the frame number, in take-relative ticks. The speaker's `speaking` row is uncut, and the man's `lineId` and `faceLineId` both match the table. Face lines begin and end at the indicated speaking ticks.
- In `sound` the relevant event plays from that actor's mouth at the first speaking tick, kind line, take index 0, offset 0, rate 1, gain 1. Use the play tick, not a preceding set-off cue. Seconds are relative to that play tick. Check `script/lines.json` and `public/audio/manifest.json` → items → line ID → timing (passed, sound, words).
- Measured the actual 48 kHz mono files `public/audio/opus/voice/ID.ogg` with FFmpeg `atrim=start_sample=A:end_sample=B,volumedetect`. The windows [A,B) were [38240,40160), [21440,23360), [63040,64960) respectively: 1920 samples each, centred on the frame. Levels are for the unmixed voice files, not the room mix.

## Camera and copies

Use `npm run still -- --view VIEW --tier film --format seatStill --preset review.hand --seed 27 --frame FRAME --out out/work/B15051/VIEW.png`. Stock cameras start at the player's seat and fit the head and card-holding area to 80% of the frame height (`src/capture/views.ts:66–83,106–113,129–131`). Native 2720×1530, film tier, 16 samples, with original still records. Each update JPEG is a full-frame reduction with `magick VIEW.png -resize 1280x -sampling-factor 4:4:4 -quality 95 VIEW.jpg`. No camera, lighting, acting, timing or source edits.
