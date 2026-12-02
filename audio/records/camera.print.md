# camera.print

- Row: `sound/sounds.json`, `camera.print` (group shop, order 3, kind piece, 1.5 s, takes 2, keep 2)
- Source: the print. When: the print is shaken
- Sounds like (the spec, not edited in the build): a stiff photo print flapped in the air
- Must not: paper tearing

## Piece 1 (Dec 2, 2026, 10:24:27 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A stiff instant photo print flapped back and forth in the air a few times. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 9234 of 25000. The account read 91197 before and 91197 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:24:23 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/camera.print.piece1.wav` (284204 bytes, sha256 7cd03625ca57da89); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.95 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -17.9 dB; true peak -17.8 dB; loudness -37.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -19.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 5 sounding parts; the longest silence between two is 0.030 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1.5 s and one event: "a stiff photo print flapped in the air". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (flapped: several flaps; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.160 s, length 1.050 s; the call held 1 whole stretch; loudness -34.1 dB (the RMS of its loudest 0.05 s); brightness 1795 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 10:24:35 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A stiff instant photo print flapped back and forth in the air a few times. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 9251 of 25000. The account read 91197 before and 91197 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:24:32 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/camera.print.piece2.wav` (284204 bytes, sha256 184dfbb342d9ea87); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.91 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -9.6 dB; true peak -9.5 dB; loudness -31.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -10.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1.5 s and one event: "a stiff photo print flapped in the air". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (flapped: several flaps; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 0.780 s; the call held 1 whole stretch; loudness -25.8 dB (the RMS of its loudest 0.05 s); brightness 2518 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:24:37 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (flapped: several flaps; the buyer's reading (it differs from the manager's list, which does not name the row)). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -34.1 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `camera.print.1`: from `camera.print.piece1.wav`; the piece starts 0.160 s and is 1.050 s long (the call held 1 whole stretch); brightness 1795 Hz (spectral centroid); loudness -34.1 dB, peak -19.4 dB, not turned up or down; cut 0.150 to 1.240 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/camera.print.1.ogg` (18085 bytes, decodes to 1.09 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/camera.print.1.mp3` (27668 bytes, decodes to 1.09 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `camera.print.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/camera.print.piece1.wav` (209324 bytes, sha256 1b9b13e1ce62ea70); both sets are encoded from it with no filter added
- `camera.print.2`: from `camera.print.piece2.wav`; the piece starts 0.090 s and is 0.780 s long (the call held 1 whole stretch); brightness 2518 Hz (spectral centroid); loudness -25.8 dB, peak -10.2 dB, turned down 8.2 dB; cut 0.080 to 0.900 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/camera.print.2.ogg` (12647 bytes, decodes to 0.82 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/camera.print.2.mp3` (21332 bytes, decodes to 0.82 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `camera.print.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/camera.print.piece2.wav` (157484 bytes, sha256 92d1ab3468a05938); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
