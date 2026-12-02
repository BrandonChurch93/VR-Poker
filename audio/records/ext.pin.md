# ext.pin

- Row: `sound/sounds.json`, `ext.pin` (group shop, order 2, kind piece, 1.5 s, takes 2, keep 2)
- Source: the extinguisher. When: the pin is pulled
- Sounds like (the spec, not edited in the build): a steel ring pin pulled from a fire extinguisher handle
- Must not: a grenade pin in a film

## Piece 1 (Dec 2, 2026, 10:32:50 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "The steel ring safety pin pulled out of a fire extinguisher handle, small metal scrape and click. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 10079 of 25000. The account read 90429 before and 90429 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:32:46 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/ext.pin.piece1.wav` (284204 bytes, sha256 3b9365ccf4ce7dec); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.31 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -2.2 dB; true peak -2.2 dB; loudness -22.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 3 sounding parts; the longest silence between two is 0.030 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1.5 s and one event: "a steel ring pin pulled from a fire extinguisher handle". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (a scrape and a click; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.030 s, length 0.270 s; the call held 1 whole stretch; loudness -20.1 dB (the RMS of its loudest 0.05 s); brightness 8047 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 10:33:00 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "The steel ring safety pin pulled out of a fire extinguisher handle, small metal scrape and click. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 10096 of 25000. The account read 90429 before and 90429 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:32:54 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/ext.pin.piece2.wav` (284204 bytes, sha256 a226a2aaaec6a598); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.22 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -1.0 dB; loudness -25.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 3 sounding parts; the longest silence between two is 0.020 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1.5 s and one event: "a steel ring pin pulled from a fire extinguisher handle". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (a scrape and a click; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.150 s, length 0.230 s; the call held 1 whole stretch; loudness -20.9 dB (the RMS of its loudest 0.05 s); brightness 7342 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:33:01 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (a scrape and a click; the buyer's reading (it differs from the manager's list, which does not name the row)). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -21.7 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `ext.pin.1`: from `ext.pin.piece1.wav`; the piece starts 0.030 s and is 0.270 s long (the call held 1 whole stretch); brightness 8047 Hz (spectral centroid); loudness -20.1 dB, peak -2.5 dB, turned down 1.6 dB; cut 0.020 to 0.330 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/ext.pin.1.ogg` (6137 bytes, decodes to 0.31 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/ext.pin.1.mp3` (8660 bytes, decodes to 0.31 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `ext.pin.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/ext.pin.piece1.wav` (59564 bytes, sha256 9307906a24b69ad5); both sets are encoded from it with no filter added
- `ext.pin.2`: from `ext.pin.piece2.wav`; the piece starts 0.150 s and is 0.230 s long (the call held 1 whole stretch); brightness 7342 Hz (spectral centroid); loudness -20.9 dB, peak -1.2 dB, turned down 0.8 dB; cut 0.140 to 0.410 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/ext.pin.2.ogg` (5613 bytes, decodes to 0.27 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/ext.pin.2.mp3` (8084 bytes, decodes to 0.27 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `ext.pin.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/ext.pin.piece2.wav` (51884 bytes, sha256 a31380eee3faf181); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
