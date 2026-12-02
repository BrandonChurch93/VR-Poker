# ext.down

- Row: `sound/sounds.json`, `ext.down` (group shop, order 3, kind piece, 1 s, takes 2, keep 2)
- Source: the extinguisher. When: the extinguisher is set down or dropped
- Sounds like (the spec, not edited in the build): a heavy steel cylinder set down on a wood floor: a dull clang
- Must not: a bell

## Piece 1 (Dec 2, 2026, 10:33:40 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A heavy steel fire extinguisher cylinder set down on a wooden floor, dull clang. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 10229 of 25000. The account read 90429 before and 90429 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:33:36 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/ext.down.piece1.wav` (192044 bytes, sha256 fa18865f939a6198); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.76 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -1.0 dB; loudness -20.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.010 s for 0.510 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1 s and one event: "a heavy steel cylinder set down on a wood floor: a dull clang". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.010 s, length 0.510 s; the call held 1 whole stretch; loudness -14.2 dB (the RMS of its loudest 0.05 s); brightness 221 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 10:35:20 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A heavy steel fire extinguisher cylinder set down on a wooden floor, dull clang. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 10306 of 25000. The account read 90086 before and 90086 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:35:17 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/ext.down.piece2.wav` (192044 bytes, sha256 004c39dd1d2e18d2); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.77 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.8 dB; true peak -1.8 dB; loudness -18.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.010 s for 0.490 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1 s and one event: "a heavy steel cylinder set down on a wood floor: a dull clang". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.010 s, length 0.490 s; the call held 1 whole stretch; loudness -12.5 dB (the RMS of its loudest 0.05 s); brightness 282 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:35:21 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -15.1 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `ext.down.1`: from `ext.down.piece1.wav`; the piece starts 0.010 s and is 0.510 s long (the call held 1 whole stretch); brightness 221 Hz (spectral centroid); loudness -14.2 dB, peak -1.1 dB, turned down 0.9 dB; cut 0.000 to 0.550 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/ext.down.1.ogg` (8122 bytes, decodes to 0.55 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/ext.down.1.mp3` (14420 bytes, decodes to 0.55 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `ext.down.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/ext.down.piece1.wav` (105644 bytes, sha256 73445e99fc3d208f); both sets are encoded from it with no filter added
- `ext.down.2`: from `ext.down.piece2.wav`; the piece starts 0.010 s and is 0.490 s long (the call held 1 whole stretch); brightness 282 Hz (spectral centroid); loudness -12.5 dB, peak -1.9 dB, turned down 2.6 dB; cut 0.000 to 0.530 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/ext.down.2.ogg` (8183 bytes, decodes to 0.53 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/ext.down.2.mp3` (14420 bytes, decodes to 0.53 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `ext.down.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/ext.down.piece2.wav` (101804 bytes, sha256 54445bdebbade7ff); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
