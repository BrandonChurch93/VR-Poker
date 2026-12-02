# coins.single

- Row: `sound/sounds.json`, `coins.single` (group shop, order 3, kind piece, 1 s, takes 3, keep 3)
- Source: the coin. When: one quarter flicked, dropped or landing in a glass
- Sounds like (the spec, not edited in the build): one quarter landing on felt, and one ringing on wood
- Must not: a game coin pickup sound

## Piece 1 (Dec 2, 2026, 10:23:29 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single quarter coin dropped onto a felt table, one soft dull tap. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 9096 of 25000. The account read 91362 before and 91362 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:23:26 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/coins.single.piece1.wav` (192044 bytes, sha256 81d570f582fad9e1); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.94 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -8.4 dB; true peak -7.8 dB; loudness -28.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -11.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "one quarter landing on felt". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: two events (`sounds_like` names two different events: one quarter landing on felt; one quarter ringing on wood; the manager (M15)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 0.260 s; the call held 1 whole stretch; loudness -28.4 dB (the RMS of its loudest 0.05 s); brightness 12315 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 10:23:37 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single quarter coin dropped onto a felt table, one soft dull tap. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 9107 of 25000. The account read 91362 before and 91362 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:23:35 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/coins.single.piece2.wav` (192044 bytes, sha256 a8c0729769786eda); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -9.1 dB; true peak -8.5 dB; loudness -31.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -14.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "one quarter landing on felt". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: two events (`sounds_like` names two different events: one quarter landing on felt; one quarter ringing on wood; the manager (M15)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.060 s, length 0.220 s; the call held 1 whole stretch; loudness -31.0 dB (the RMS of its loudest 0.05 s); brightness 10838 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 10:23:47 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single quarter coin dropped onto a wooden table and ringing briefly. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 9118 of 25000. The account read 91362 before and 91362 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:23:42 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/coins.single.piece3.wav` (192044 bytes, sha256 d4d5081a55ee376e); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.88 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -9.4 dB; true peak -9.1 dB; loudness -27.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -9.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "one quarter ringing on wood". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: two events (`sounds_like` names two different events: one quarter landing on felt; one quarter ringing on wood; the manager (M15)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 0.900 s; the call held 1 whole stretch; loudness -27.3 dB (the RMS of its loudest 0.05 s); brightness 5552 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:23:48 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: two events (`sounds_like` names two different events: one quarter landing on felt; one quarter ringing on wood; the manager (M15)). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -28.4 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `coins.single.1`: from `coins.single.piece1.wav`; the piece starts 0.000 s and is 0.260 s long (the call held 1 whole stretch); brightness 12315 Hz (spectral centroid); loudness -28.4 dB, peak -11.1 dB, not turned up or down; cut 0.000 to 0.290 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/coins.single.1.ogg` (6859 bytes, decodes to 0.29 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/coins.single.1.mp3` (8660 bytes, decodes to 0.29 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `coins.single.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/coins.single.piece1.wav` (55724 bytes, sha256 9631c582434f2a3d); both sets are encoded from it with no filter added
- `coins.single.2`: from `coins.single.piece2.wav`; the piece starts 0.060 s and is 0.220 s long (the call held 1 whole stretch); brightness 10838 Hz (spectral centroid); loudness -31.0 dB, peak -14.2 dB, turned up 2.5 dB; cut 0.050 to 0.310 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/coins.single.2.ogg` (6758 bytes, decodes to 0.26 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/coins.single.2.mp3` (7508 bytes, decodes to 0.26 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `coins.single.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/coins.single.piece2.wav` (49964 bytes, sha256 1b4074550ef04c8d); both sets are encoded from it with no filter added
- `coins.single.3`: from `coins.single.piece3.wav`; the piece starts 0.000 s and is 0.900 s long (the call held 1 whole stretch); brightness 5552 Hz (spectral centroid); loudness -27.3 dB, peak -9.9 dB, turned down 1.1 dB; cut 0.000 to 0.930 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/coins.single.3.ogg` (17684 bytes, decodes to 0.93 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/coins.single.3.mp3` (23636 bytes, decodes to 0.93 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)). LISTEN TO FIRST at Review stop 2 (a number of the piece stands out; that buys no remake): its length 0.90 s against the row's middle 0.26 s
- `coins.single.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/coins.single.piece3.wav` (178604 bytes, sha256 7f5dce0aa40da692); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
