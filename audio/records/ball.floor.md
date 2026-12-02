# ball.floor

- Row: `sound/sounds.json`, `ball.floor` (group shop, order 2, kind piece, 1 s, takes 4, keep 4)
- Source: the ball. When: the pink rubber ball bounces on the floor
- Sounds like (the spec, not edited in the build): a small hollow rubber ball bouncing on a wood floor: a bright rubbery pock
- Must not: a basketball, a cartoon boing

## Piece 1 (Dec 2, 2026, 10:20:33 AM MT)

- Why this call: piece 1 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small hollow pink rubber ball bouncing once on a wooden floor, bright rubbery pock. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 8843 of 25000. The account read 91483 before and 91483 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:20:29 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/ball.floor.piece1.wav` (192044 bytes, sha256 4da658d3fab8a86e); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.54 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -2.6 dB; true peak -2.5 dB; loudness -25.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.020 s for 0.580 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a small hollow rubber ball bouncing on a wood floor: a bright rubbery pock". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.020 s, length 0.580 s; the call held 1 whole stretch; loudness -13.3 dB (the RMS of its loudest 0.05 s); brightness 355 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 10:20:41 AM MT)

- Why this call: piece 2 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small hollow pink rubber ball bouncing once on a wooden floor, bright rubbery pock. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 8854 of 25000. The account read 91483 before and 91483 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:20:38 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/ball.floor.piece2.wav` (192044 bytes, sha256 c970d048e840622a); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.94 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -3.2 dB; true peak -3.0 dB; loudness -22.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.020 s for 0.400 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a small hollow rubber ball bouncing on a wood floor: a bright rubbery pock". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.020 s, length 0.400 s; the call held 1 whole stretch; loudness -13.1 dB (the RMS of its loudest 0.05 s); brightness 387 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 10:20:49 AM MT)

- Why this call: piece 3 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small hollow pink rubber ball bouncing once on a wooden floor, bright rubbery pock. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 8865 of 25000. The account read 91483 before and 91483 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:20:46 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/ball.floor.piece3.wav` (192044 bytes, sha256 6641700dac6679c3); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.63 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -4.2 dB; true peak -4.2 dB; loudness -23.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.020 s for 0.440 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a small hollow rubber ball bouncing on a wood floor: a bright rubbery pock". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.020 s, length 0.440 s; the call held 1 whole stretch; loudness -16.2 dB (the RMS of its loudest 0.05 s); brightness 491 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 4 (Dec 2, 2026, 10:20:58 AM MT)

- Why this call: piece 4 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small hollow pink rubber ball bouncing once on a wooden floor, bright rubbery pock. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 8876 of 25000. The account read 91483 before and 91483 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:20:56 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/ball.floor.piece4.wav` (192044 bytes, sha256 010c8e2aff233455); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.94 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -4.3 dB; true peak -4.3 dB; loudness -23.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.110 s for 0.420 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a small hollow rubber ball bouncing on a wood floor: a bright rubbery pock". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.110 s, length 0.420 s; the call held 1 whole stretch; loudness -16.6 dB (the RMS of its loudest 0.05 s); brightness 571 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:21:01 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -16.2 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `ball.floor.1`: from `ball.floor.piece1.wav`; the piece starts 0.020 s and is 0.580 s long (the call held 1 whole stretch); brightness 355 Hz (spectral centroid); loudness -13.3 dB, peak -2.6 dB, turned down 2.9 dB; cut 0.010 to 0.630 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/ball.floor.1.ogg` (10401 bytes, decodes to 0.62 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/ball.floor.1.mp3` (16148 bytes, decodes to 0.62 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `ball.floor.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/ball.floor.piece1.wav` (119084 bytes, sha256 55c9ea43da27ae51); both sets are encoded from it with no filter added
- `ball.floor.2`: from `ball.floor.piece2.wav`; the piece starts 0.020 s and is 0.400 s long (the call held 1 whole stretch); brightness 387 Hz (spectral centroid); loudness -13.1 dB, peak -3.7 dB, turned down 3.1 dB; cut 0.010 to 0.450 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/ball.floor.2.ogg` (7742 bytes, decodes to 0.44 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/ball.floor.2.mp3` (12116 bytes, decodes to 0.44 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `ball.floor.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/ball.floor.piece2.wav` (84524 bytes, sha256 e043559da507cee8); both sets are encoded from it with no filter added
- `ball.floor.3`: from `ball.floor.piece3.wav`; the piece starts 0.020 s and is 0.440 s long (the call held 1 whole stretch); brightness 491 Hz (spectral centroid); loudness -16.2 dB, peak -4.5 dB, not turned up or down; cut 0.010 to 0.490 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/ball.floor.3.ogg` (8407 bytes, decodes to 0.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/ball.floor.3.mp3` (12692 bytes, decodes to 0.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `ball.floor.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/ball.floor.piece3.wav` (92204 bytes, sha256 4c9f58b53bd174d0); both sets are encoded from it with no filter added
- `ball.floor.4`: from `ball.floor.piece4.wav`; the piece starts 0.110 s and is 0.420 s long (the call held 1 whole stretch); brightness 571 Hz (spectral centroid); loudness -16.6 dB, peak -4.7 dB, turned up 0.4 dB; cut 0.100 to 0.560 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/ball.floor.4.ogg` (8337 bytes, decodes to 0.46 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/ball.floor.4.mp3` (12692 bytes, decodes to 0.46 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `ball.floor.4`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/ball.floor.piece4.wav` (88364 bytes, sha256 7440c73700f4541f); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
