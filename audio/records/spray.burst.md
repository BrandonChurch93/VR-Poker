# spray.burst

- Row: `sound/sounds.json`, `spray.burst` (group shop, order 2, kind piece, 1.5 s, takes 3, keep 3)
- Source: the hairspray can. When: a short burst of hairspray
- Sounds like (the spec, not edited in the build): an aerosol can spraying in short bursts
- Must not: a spray paint rattle, a fire hose

## Piece 1 (Dec 2, 2026, 10:28:45 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "An aerosol hairspray can sprayed in two short bursts. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 9488 of 25000. The account read 90954 before and 90954 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:28:41 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/spray.burst.piece1.wav` (284204 bytes, sha256 6f7b26f51978af4e); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -8.5 dB; true peak -8.5 dB; loudness -18.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -12.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.170 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "an aerosol can spraying in short bursts". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (spraying in short bursts: more than one burst; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.050 s, length 1.190 s; the call held 1 whole stretch; loudness -24.2 dB (the RMS of its loudest 0.05 s); brightness 10070 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 10:28:53 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "An aerosol hairspray can sprayed in two short bursts. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 9505 of 25000. The account read 90954 before and 90954 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:28:51 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/spray.burst.piece2.wav` (284204 bytes, sha256 e4cb35c81cd51cd2); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -8.4 dB; true peak -8.4 dB; loudness -16.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -12.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 3 sounding parts; the longest silence between two is 0.010 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "an aerosol can spraying in short bursts". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (spraying in short bursts: more than one burst; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.050 s, length 1.290 s; the call held 1 whole stretch; loudness -24.5 dB (the RMS of its loudest 0.05 s); brightness 9132 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 10:29:01 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "An aerosol hairspray can sprayed in two short bursts. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 9522 of 25000. The account read 90954 before and 90954 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:28:59 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/spray.burst.piece3.wav` (284204 bytes, sha256 89e970a5c1221c25); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -9.1 dB; true peak -7.8 dB; loudness -18.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -13.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "an aerosol can spraying in short bursts". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (spraying in short bursts: more than one burst; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.080 s, length 0.900 s; the call held 1 whole stretch; loudness -26.2 dB (the RMS of its loudest 0.05 s); brightness 10230 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:29:03 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (spraying in short bursts: more than one burst; the buyer's reading (it differs from the manager's list, which does not name the row)). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -24.5 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `spray.burst.1`: from `spray.burst.piece1.wav`; the piece starts 0.050 s and is 1.190 s long (the call held 1 whole stretch); brightness 10070 Hz (spectral centroid); loudness -24.2 dB, peak -12.6 dB, turned down 0.2 dB; cut 0.040 to 1.270 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/spray.burst.1.ogg` (19731 bytes, decodes to 1.23 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/spray.burst.1.mp3` (31124 bytes, decodes to 1.23 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `spray.burst.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/spray.burst.piece1.wav` (236204 bytes, sha256 b42f2c35040cc644); both sets are encoded from it with no filter added
- `spray.burst.2`: from `spray.burst.piece2.wav`; the piece starts 0.050 s and is 1.290 s long (the call held 1 whole stretch); brightness 9132 Hz (spectral centroid); loudness -24.5 dB, peak -12.6 dB, not turned up or down; cut 0.040 to 1.370 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/spray.burst.2.ogg` (20711 bytes, decodes to 1.33 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/spray.burst.2.mp3` (33428 bytes, decodes to 1.33 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `spray.burst.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/spray.burst.piece2.wav` (255404 bytes, sha256 8741f176d38d2fb7); both sets are encoded from it with no filter added
- `spray.burst.3`: from `spray.burst.piece3.wav`; the piece starts 0.080 s and is 0.900 s long (the call held 1 whole stretch); brightness 10230 Hz (spectral centroid); loudness -26.2 dB, peak -13.1 dB, turned up 1.7 dB; cut 0.070 to 1.010 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/spray.burst.3.ogg` (14871 bytes, decodes to 0.94 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/spray.burst.3.mp3` (24212 bytes, decodes to 0.94 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `spray.burst.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/spray.burst.piece3.wav` (180524 bytes, sha256 4ed8d2f2d8a51f12); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
