# crackers.single

- Row: `sound/sounds.json`, `crackers.single` (group shop, order 3, kind piece, 1 s, takes 3, keep 3)
- Source: where it lies. When: one firecracker goes off
- Sounds like (the spec, not edited in the build): one small firecracker: a single sharp crack
- Must not: a gunshot

## Piece 1 (Dec 2, 2026, 10:31:49 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single small firecracker going off indoors, one sharp crack. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 9941 of 25000. The account read 90429 before and 90429 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:31:45 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/crackers.single.piece1.wav` (192044 bytes, sha256 59eca39887d0c83f); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -5.5 dB; true peak -5.5 dB; loudness -30.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -7.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.360 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "one small firecracker: a single sharp crack". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.360 s; the call held 1 whole stretch; loudness -23.7 dB (the RMS of its loudest 0.05 s); brightness 1157 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 10:31:57 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single small firecracker going off indoors, one sharp crack. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 9952 of 25000. The account read 90429 before and 90429 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:31:53 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/crackers.single.piece2.wav` (192044 bytes, sha256 d806090facd1d9cc); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -1.0 dB; loudness -29.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -5.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.430 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "one small firecracker: a single sharp crack". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.430 s; the call held 1 whole stretch; loudness -22.1 dB (the RMS of its loudest 0.05 s); brightness 1367 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 10:32:05 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single small firecracker going off indoors, one sharp crack. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 9963 of 25000. The account read 90429 before and 90429 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:32:03 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/crackers.single.piece3.wav` (192044 bytes, sha256 1e0f65343be00ba9); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -5.1 dB; true peak -5.0 dB; loudness -28.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -7.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.490 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "one small firecracker: a single sharp crack". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.490 s; the call held 1 whole stretch; loudness -21.1 dB (the RMS of its loudest 0.05 s); brightness 1316 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:32:07 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -22.1 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `crackers.single.1`: from `crackers.single.piece1.wav`; the piece starts 0.000 s and is 0.360 s long (the call held 1 whole stretch); brightness 1157 Hz (spectral centroid); loudness -23.7 dB, peak -7.7 dB, turned up 1.6 dB; cut 0.000 to 0.390 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/crackers.single.1.ogg` (6052 bytes, decodes to 0.39 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/crackers.single.1.mp3` (10964 bytes, decodes to 0.39 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)). LISTEN TO FIRST at Review stop 2 (a number of the piece stands out; that buys no remake): its loudest sample is in its first 0.005 s, inside the fade in: the sound may begin with the call's file
- `crackers.single.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/crackers.single.piece1.wav` (74924 bytes, sha256 deb7347104231497); both sets are encoded from it with no filter added
- `crackers.single.2`: from `crackers.single.piece2.wav`; the piece starts 0.000 s and is 0.430 s long (the call held 1 whole stretch); brightness 1367 Hz (spectral centroid); loudness -22.1 dB, peak -5.2 dB, not turned up or down; cut 0.000 to 0.460 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/crackers.single.2.ogg` (7208 bytes, decodes to 0.46 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/crackers.single.2.mp3` (12692 bytes, decodes to 0.46 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)). LISTEN TO FIRST at Review stop 2 (a number of the piece stands out; that buys no remake): its loudest sample is in its first 0.005 s, inside the fade in: the sound may begin with the call's file
- `crackers.single.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/crackers.single.piece2.wav` (88364 bytes, sha256 e6cc98709054611c); both sets are encoded from it with no filter added
- `crackers.single.3`: from `crackers.single.piece3.wav`; the piece starts 0.000 s and is 0.490 s long (the call held 1 whole stretch); brightness 1316 Hz (spectral centroid); loudness -21.1 dB, peak -7.4 dB, turned down 1 dB; cut 0.000 to 0.520 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/crackers.single.3.ogg` (8031 bytes, decodes to 0.52 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/crackers.single.3.mp3` (13844 bytes, decodes to 0.52 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `crackers.single.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/crackers.single.piece3.wav` (99884 bytes, sha256 8281fc3304075560); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
