# spray.shake

- Row: `sound/sounds.json`, `spray.shake` (group shop, order 3, kind piece, 1.5 s, takes 2, keep 2)
- Source: the hairspray can. When: the can is shaken or dropped
- Sounds like (the spec, not edited in the build): a half-full aerosol can shaken, the liquid slapping inside
- Must not: a spray paint ball rattle

## Piece 1 (Dec 2, 2026, 10:29:22 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A half-full aerosol hairspray can shaken briefly, liquid slapping inside. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 9583 of 25000. The account read 90954 before and 90954 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:29:18 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/spray.shake.piece1.wav` (284204 bytes, sha256 baa6d01e5f9a822c); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.65 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -0.7 dB; true peak -0.7 dB; loudness -22.4 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 11 sounding parts; the longest silence between two is 0.100 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1.5 s and one event: "a half-full aerosol can shaken, the liquid slapping inside". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (shaken: several slaps of liquid; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.060 s, length 0.960 s; the call held 1 whole stretch; loudness -22.8 dB (the RMS of its loudest 0.05 s); brightness 4974 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 10:29:30 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A half-full aerosol hairspray can shaken briefly, liquid slapping inside. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 9600 of 25000. The account read 90954 before and 90954 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:29:27 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/spray.shake.piece2.wav` (284204 bytes, sha256 a3cef0ed2202d7ff); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.80 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -8.7 dB; true peak -8.5 dB; loudness -25.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -8.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 9 sounding parts; the longest silence between two is 0.060 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1.5 s and one event: "a half-full aerosol can shaken, the liquid slapping inside". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (shaken: several slaps of liquid; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.100 s, length 1.170 s; the call held 1 whole stretch; loudness -27.6 dB (the RMS of its loudest 0.05 s); brightness 8450 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:29:32 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (shaken: several slaps of liquid; the buyer's reading (it differs from the manager's list, which does not name the row)). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -27.6 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `spray.shake.1`: from `spray.shake.piece1.wav`; the piece starts 0.060 s and is 0.960 s long (the call held 1 whole stretch); brightness 4974 Hz (spectral centroid); loudness -22.8 dB, peak -1.5 dB, turned down 4.9 dB; cut 0.050 to 1.050 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/spray.shake.1.ogg` (23000 bytes, decodes to 1 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/spray.shake.1.mp3` (25364 bytes, decodes to 1 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `spray.shake.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/spray.shake.piece1.wav` (192044 bytes, sha256 00c7a1af439cbc27); both sets are encoded from it with no filter added
- `spray.shake.2`: from `spray.shake.piece2.wav`; the piece starts 0.100 s and is 1.170 s long (the call held 1 whole stretch); brightness 8450 Hz (spectral centroid); loudness -27.6 dB, peak -8.8 dB, not turned up or down; cut 0.090 to 1.300 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/spray.shake.2.ogg` (25659 bytes, decodes to 1.21 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/spray.shake.2.mp3` (30548 bytes, decodes to 1.21 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `spray.shake.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/spray.shake.piece2.wav` (232364 bytes, sha256 312cfeb1356f31c1); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
