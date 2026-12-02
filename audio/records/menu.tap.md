# menu.tap

- Row: `sound/sounds.json`, `menu.tap` (group shop, order 2, kind piece, 0.5 s, takes 4, keep 4)
- Source: the menu board under the fingertip. When: a square, a tag or Buy is tapped
- Sounds like (the spec, not edited in the build): a fingertip tapping stiff laminated card: a small dull tap
- Must not: a click, a beep, a tick with pitch

## Piece 1 (Dec 2, 2026, 10:17:01 AM MT)

- Why this call: piece 1 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A fingertip tapping a stiff laminated card once, one small dull tap. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 0.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 6, charged 6 by the API's character-cost header; running total 8596 of 25000. The account read 91742 before and 91742 after (a drop of 0). That is 12.00 credits a second asked for, 12.50 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:16:57 GMT; character-cost: 6; content-type: audio/pcm; content-length: 92160
- File kept: `audio/sfx/source/menu.tap.piece1.wav` (92204 bytes, sha256 c25056a0947e37c1); raw 16-bit PCM at 48000 Hz, read as 2 channels (0.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.66 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 0.480 s, 48000 Hz, 2 channels; loudest sample -10.1 dB; true peak -10.1 dB; loudness -30.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 0.480 s against the row's 0.5 s (off by 0.020 s; allowed 0.050 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -10.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.110 s for 0.080 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 0.5 s and one event: "a fingertip tapping stiff laminated card: a small dull tap". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.110 s, length 0.080 s; the call held 1 whole stretch; loudness -23.6 dB (the RMS of its loudest 0.05 s); brightness 348 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 10:17:09 AM MT)

- Why this call: piece 2 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A fingertip tapping a stiff laminated card once, one small dull tap. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 0.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 6, charged 6 by the API's character-cost header; running total 8602 of 25000. The account read 91742 before and 91742 after (a drop of 0). That is 12.00 credits a second asked for, 12.50 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:17:06 GMT; character-cost: 6; content-type: audio/pcm; content-length: 92160
- File kept: `audio/sfx/source/menu.tap.piece2.wav` (92204 bytes, sha256 92527de111d20ca8); raw 16-bit PCM at 48000 Hz, read as 2 channels (0.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 0.480 s, 48000 Hz, 2 channels; loudest sample -1.5 dB; true peak -1.4 dB; loudness -23.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 0.480 s against the row's 0.5 s (off by 0.020 s; allowed 0.050 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.080 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 0.5 s and one event: "a fingertip tapping stiff laminated card: a small dull tap". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.080 s; the call held 1 whole stretch; loudness -16.3 dB (the RMS of its loudest 0.05 s); brightness 259 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 10:17:16 AM MT)

- Why this call: piece 3 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A fingertip tapping a stiff laminated card once, one small dull tap. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 0.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 6, charged 6 by the API's character-cost header; running total 8608 of 25000. The account read 91742 before and 91742 after (a drop of 0). That is 12.00 credits a second asked for, 12.50 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:17:14 GMT; character-cost: 6; content-type: audio/pcm; content-length: 92160
- File kept: `audio/sfx/source/menu.tap.piece3.wav` (92204 bytes, sha256 24b3cfca5c319fff); raw 16-bit PCM at 48000 Hz, read as 2 channels (0.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.83 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 0.480 s, 48000 Hz, 2 channels; loudest sample -6.0 dB; true peak -6.0 dB; loudness -27.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 0.480 s against the row's 0.5 s (off by 0.020 s; allowed 0.050 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -6.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.050 s for 0.080 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 0.5 s and one event: "a fingertip tapping stiff laminated card: a small dull tap". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.050 s, length 0.080 s; the call held 1 whole stretch; loudness -20.2 dB (the RMS of its loudest 0.05 s); brightness 265 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 4 (Dec 2, 2026, 10:17:24 AM MT)

- Why this call: piece 4 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A fingertip tapping a stiff laminated card once, one small dull tap. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 0.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 6, charged 6 by the API's character-cost header; running total 8614 of 25000. The account read 91742 before and 91742 after (a drop of 0). That is 12.00 credits a second asked for, 12.50 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:17:21 GMT; character-cost: 6; content-type: audio/pcm; content-length: 92160
- File kept: `audio/sfx/source/menu.tap.piece4.wav` (92204 bytes, sha256 ab37d1a42912eb0c); raw 16-bit PCM at 48000 Hz, read as 2 channels (0.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.93 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 0.480 s, 48000 Hz, 2 channels; loudest sample -6.0 dB; true peak -6.0 dB; loudness -26.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 0.480 s against the row's 0.5 s (off by 0.020 s; allowed 0.050 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -6.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.080 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 0.5 s and one event: "a fingertip tapping stiff laminated card: a small dull tap". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.080 s; the call held 1 whole stretch; loudness -19.7 dB (the RMS of its loudest 0.05 s); brightness 301 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:17:26 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -20.2 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `menu.tap.1`: from `menu.tap.piece1.wav`; the piece starts 0.110 s and is 0.080 s long (the call held 1 whole stretch); brightness 348 Hz (spectral centroid); loudness -23.6 dB, peak -10.2 dB, turned up 3.5 dB; cut 0.100 to 0.220 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/menu.tap.1.ogg` (3097 bytes, decodes to 0.12 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/menu.tap.1.mp3` (4052 bytes, decodes to 0.12 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `menu.tap.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/menu.tap.piece1.wav` (23084 bytes, sha256 c3a17baf02f9b93f); both sets are encoded from it with no filter added
- `menu.tap.2`: from `menu.tap.piece2.wav`; the piece starts 0.000 s and is 0.080 s long (the call held 1 whole stretch); brightness 259 Hz (spectral centroid); loudness -16.3 dB, peak -1.9 dB, turned down 3.9 dB; cut 0.000 to 0.110 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/menu.tap.2.ogg` (2784 bytes, decodes to 0.11 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/menu.tap.2.mp3` (4052 bytes, decodes to 0.11 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `menu.tap.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/menu.tap.piece2.wav` (21164 bytes, sha256 731d4b29edb809da); both sets are encoded from it with no filter added
- `menu.tap.3`: from `menu.tap.piece3.wav`; the piece starts 0.050 s and is 0.080 s long (the call held 1 whole stretch); brightness 265 Hz (spectral centroid); loudness -20.2 dB, peak -6.3 dB, not turned up or down; cut 0.040 to 0.160 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/menu.tap.3.ogg` (3227 bytes, decodes to 0.12 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/menu.tap.3.mp3` (4052 bytes, decodes to 0.12 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `menu.tap.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/menu.tap.piece3.wav` (23084 bytes, sha256 251585ca5bebf4e0); both sets are encoded from it with no filter added
- `menu.tap.4`: from `menu.tap.piece4.wav`; the piece starts 0.000 s and is 0.080 s long (the call held 1 whole stretch); brightness 301 Hz (spectral centroid); loudness -19.7 dB, peak -6.3 dB, turned down 0.4 dB; cut 0.000 to 0.110 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/menu.tap.4.ogg` (2509 bytes, decodes to 0.11 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/menu.tap.4.mp3` (4052 bytes, decodes to 0.11 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `menu.tap.4`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/menu.tap.piece4.wav` (21164 bytes, sha256 37ff950f715a1f87); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
