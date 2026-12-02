# drop.felt

- Row: `sound/sounds.json`, `drop.felt` (group room, order 2, kind piece, 1 s, takes 3, keep 3)
- Source: where it lands. When: a small hard thing is dropped on the felt
- Sounds like (the spec, not edited in the build): a small metal object landing on felt with a soft thump
- Must not: a clang

## Piece 1 (Dec 2, 2026, 2:06:48 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small heavy metal object dropped a short way onto a felt table, soft thump. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5234 of 25000. The account read 95092 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:06:46 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/drop.felt.piece1.wav` (192044 bytes, sha256 923b7ed2ad8e5016); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -6.9 dB; true peak -6.9 dB; loudness -25.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -7.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.010 s for 0.370 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a small metal object landing on felt with a soft thump". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.010 s, length 0.370 s; the call held 1 whole stretch; loudness -15.3 dB (the RMS of its loudest 0.05 s); brightness 125 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:06:54 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small heavy metal object dropped a short way onto a felt table, soft thump. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5245 of 25000. The account read 95092 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:06:52 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/drop.felt.piece2.wav` (192044 bytes, sha256 12b11e6094a9f944); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.97 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -5.5 dB; true peak -5.5 dB; loudness -24.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -5.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.010 s for 0.360 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a small metal object landing on felt with a soft thump". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.010 s, length 0.360 s; the call held 1 whole stretch; loudness -14.1 dB (the RMS of its loudest 0.05 s); brightness 146 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 2:06:54 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- NOTHING SHIPS: 2 of the 3 pieces the row keeps are bought and passed (one event a call, Decision B19): no row ships with fewer pieces than it keeps, and the game treats the row as a stand-in until then
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
