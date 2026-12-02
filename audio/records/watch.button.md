# watch.button

- Row: `sound/sounds.json`, `watch.button` (group small, order 2, kind piece, 0.5 s, takes 3, keep 3)
- Source: the watch on the player's wrist. When: the help button on the wrist is pressed
- Sounds like (the spec, not edited in the build): the pusher of a metal wristwatch pressed: a tiny mechanical click
- Must not: a beep, a chime, any interface sound

## Piece 1 (Dec 2, 2026, 2:05:54 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "The metal pusher button on a mechanical wristwatch pressed once, tiny mechanical click. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 0.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 6, charged 6 by the API's character-cost header; running total 5167 of 25000. The account read 95290 before and null after (a drop of 0). That is 12.00 credits a second asked for, 12.50 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:05:51 GMT; character-cost: 6; content-type: audio/pcm; content-length: 92160
- File kept: `audio/sfx/source/watch.button.piece1.wav` (92204 bytes, sha256 4e665d46b55b4fee); raw 16-bit PCM at 48000 Hz, read as 2 channels (0.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.07 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 0.480 s, 48000 Hz, 2 channels; loudest sample -6.2 dB; true peak -5.7 dB; loudness -24.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 0.480 s against the row's 0.5 s (off by 0.020 s; allowed 0.050 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -7.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.220 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 0.5 s and one event: "the pusher of a metal wristwatch pressed: a tiny mechanical click". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.220 s; the call held 1 whole stretch; loudness -25.6 dB (the RMS of its loudest 0.05 s); brightness 5049 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:06:00 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "The metal pusher button on a mechanical wristwatch pressed once, tiny mechanical click. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 0.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 6, charged 6 by the API's character-cost header; running total 5173 of 25000. The account read 95290 before and null after (a drop of 0). That is 12.00 credits a second asked for, 12.50 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:05:58 GMT; character-cost: 6; content-type: audio/pcm; content-length: 92160
- File kept: `audio/sfx/source/watch.button.piece2.wav` (92204 bytes, sha256 90c0693f47bb1ed7); raw 16-bit PCM at 48000 Hz, read as 2 channels (0.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.89 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 0.480 s, 48000 Hz, 2 channels; loudest sample -6.4 dB; true peak -6.4 dB; loudness -25.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 0.480 s against the row's 0.5 s (off by 0.020 s; allowed 0.050 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -10.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.020 s for 0.150 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 0.5 s and one event: "the pusher of a metal wristwatch pressed: a tiny mechanical click". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.020 s, length 0.150 s; the call held 1 whole stretch; loudness -24.6 dB (the RMS of its loudest 0.05 s); brightness 7260 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 2:06:00 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- NOTHING SHIPS: 2 of the 3 pieces the row keeps are bought and passed (one event a call, Decision B19): no row ships with fewer pieces than it keeps, and the game treats the row as a stand-in until then
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
