# ball.head

- Row: `sound/sounds.json`, `ball.head` (group shop, order 2, kind piece, 1 s, takes 2, keep 2)
- Source: the man's head. When: the ball bounces off a man
- Sounds like (the spec, not edited in the build): the same ball off a head: a soft rubbery bop
- Must not: a cartoon bonk, a boing

## Piece 1 (Dec 2, 2026, 10:22:01 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small hollow rubber ball bouncing softly off a person's head, soft rubbery bop. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 8953 of 25000. The account read 91395 before and 91395 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:21:57 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/ball.head.piece1.wav` (192044 bytes, sha256 93f5283bcee25057); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.96 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -3.0 dB; true peak -3.0 dB; loudness -25.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.020 s for 0.130 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1 s and one event: "the same ball off a head: a soft rubbery bop". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.020 s, length 0.130 s; the call held 1 whole stretch; loudness -17.9 dB (the RMS of its loudest 0.05 s); brightness 297 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 10:22:48 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small hollow rubber ball bouncing softly off a person's head, soft rubbery bop. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 8964 of 25000. The account read 91362 before and 91362 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:22:45 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/ball.head.piece2.wav` (192044 bytes, sha256 ed79982e357e39b4); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.03 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -3.7 dB; true peak -3.5 dB; loudness -24.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.020 s for 0.120 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1 s and one event: "the same ball off a head: a soft rubbery bop". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.020 s, length 0.120 s; the call held 1 whole stretch; loudness -17.8 dB (the RMS of its loudest 0.05 s); brightness 309 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:22:49 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -17.9 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `ball.head.1`: from `ball.head.piece1.wav`; the piece starts 0.020 s and is 0.130 s long (the call held 1 whole stretch); brightness 297 Hz (spectral centroid); loudness -17.9 dB, peak -4.7 dB, not turned up or down; cut 0.010 to 0.180 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/ball.head.1.ogg` (4104 bytes, decodes to 0.17 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/ball.head.1.mp3` (5780 bytes, decodes to 0.17 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `ball.head.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/ball.head.piece1.wav` (32684 bytes, sha256 12fea09371a5c9d8); both sets are encoded from it with no filter added
- `ball.head.2`: from `ball.head.piece2.wav`; the piece starts 0.020 s and is 0.120 s long (the call held 1 whole stretch); brightness 309 Hz (spectral centroid); loudness -17.8 dB, peak -4.0 dB, turned down 0.1 dB; cut 0.010 to 0.170 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/ball.head.2.ogg` (3958 bytes, decodes to 0.16 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/ball.head.2.mp3` (5204 bytes, decodes to 0.16 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `ball.head.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/ball.head.piece2.wav` (30764 bytes, sha256 ab71c0c9b2ddb748); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
