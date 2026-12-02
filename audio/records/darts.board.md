# darts.board

- Row: `sound/sounds.json`, `darts.board` (group shop, order 2, kind piece, 1 s, takes 4, keep 4)
- Source: the dartboard. When: a dart sticks in the board
- Sounds like (the spec, not edited in the build): a steel-tip dart thudding into a bristle dartboard
- Must not: an arrow, a knife throw whoosh

## Piece 1 (Dec 2, 2026, 10:18:25 AM MT)

- Why this call: piece 1 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A steel-tip dart thudding into a bristle dartboard, short dull thunk. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 8732 of 25000. The account read 91701 before and 91701 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:18:21 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/darts.board.piece1.wav` (192044 bytes, sha256 902548a4c26fcc6c); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -0.5 dB; true peak -0.2 dB; loudness -20.9 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.170 s for 0.270 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a steel-tip dart thudding into a bristle dartboard". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.170 s, length 0.270 s; the call held 1 whole stretch; loudness -15.3 dB (the RMS of its loudest 0.05 s); brightness 538 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 10:18:33 AM MT)

- Why this call: piece 2 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A steel-tip dart thudding into a bristle dartboard, short dull thunk. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 8743 of 25000. The account read 91701 before and 91701 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:18:30 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/darts.board.piece2.wav` (192044 bytes, sha256 9e7852c2b282ba3e); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.58 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -4.4 dB; true peak -4.4 dB; loudness -24.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.150 s for 0.290 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a steel-tip dart thudding into a bristle dartboard". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.150 s, length 0.290 s; the call held 1 whole stretch; loudness -17.7 dB (the RMS of its loudest 0.05 s); brightness 603 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 10:18:42 AM MT)

- Why this call: piece 3 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A steel-tip dart thudding into a bristle dartboard, short dull thunk. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 8754 of 25000. The account read 91701 before and 91572 after (a drop of 129). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:18:38 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/darts.board.piece3.wav` (192044 bytes, sha256 d1eab6f033a6eec7); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -0.6 dB; true peak -0.5 dB; loudness -23.1 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.170 s for 0.220 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a steel-tip dart thudding into a bristle dartboard". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.170 s, length 0.220 s; the call held 1 whole stretch; loudness -16.3 dB (the RMS of its loudest 0.05 s); brightness 505 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 4 (Dec 2, 2026, 10:18:50 AM MT)

- Why this call: piece 4 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A steel-tip dart thudding into a bristle dartboard, short dull thunk. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 8765 of 25000. The account read 91572 before and 91572 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:18:47 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/darts.board.piece4.wav` (192044 bytes, sha256 1ae49458a9a0a162); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.97 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -0.5 dB; true peak -0.5 dB; loudness -21.2 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.090 s for 0.240 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a steel-tip dart thudding into a bristle dartboard". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.090 s, length 0.240 s; the call held 1 whole stretch; loudness -15.5 dB (the RMS of its loudest 0.05 s); brightness 551 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:18:53 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -16.3 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `darts.board.1`: from `darts.board.piece1.wav`; the piece starts 0.170 s and is 0.270 s long (the call held 1 whole stretch); brightness 538 Hz (spectral centroid); loudness -15.3 dB, peak -2.0 dB, turned down 1 dB; cut 0.160 to 0.470 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/darts.board.1.ogg` (5522 bytes, decodes to 0.31 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/darts.board.1.mp3` (8660 bytes, decodes to 0.31 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `darts.board.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/darts.board.piece1.wav` (59564 bytes, sha256 079d7077a33960c8); both sets are encoded from it with no filter added
- `darts.board.2`: from `darts.board.piece2.wav`; the piece starts 0.150 s and is 0.290 s long (the call held 1 whole stretch); brightness 603 Hz (spectral centroid); loudness -17.7 dB, peak -4.6 dB, turned up 1.4 dB; cut 0.140 to 0.470 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/darts.board.2.ogg` (4491 bytes, decodes to 0.33 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/darts.board.2.mp3` (9236 bytes, decodes to 0.33 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `darts.board.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/darts.board.piece2.wav` (63404 bytes, sha256 e17ccf0031659e6d); both sets are encoded from it with no filter added
- `darts.board.3`: from `darts.board.piece3.wav`; the piece starts 0.170 s and is 0.220 s long (the call held 1 whole stretch); brightness 505 Hz (spectral centroid); loudness -16.3 dB, peak -2.7 dB, not turned up or down; cut 0.160 to 0.420 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/darts.board.3.ogg` (5140 bytes, decodes to 0.26 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/darts.board.3.mp3` (7508 bytes, decodes to 0.26 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `darts.board.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/darts.board.piece3.wav` (49964 bytes, sha256 687f1775dd6071d7); both sets are encoded from it with no filter added
- `darts.board.3`: held to the peak on the file that ships (Decision B59), at no cost: the shipped files' loudest decoded samples were opus -0.6 dB, mp3 -1 dB against the limit -1 dB; the lossless cut was turned down 0.5 dB in 1 step (each step: the overshoot then measured and 0.1 dB) and both sets encoded again; now opus -1.1 dB, mp3 -1.3 dB.
- `darts.board.4`: from `darts.board.piece4.wav`; the piece starts 0.090 s and is 0.240 s long (the call held 1 whole stretch); brightness 551 Hz (spectral centroid); loudness -15.5 dB, peak -1.7 dB, turned down 0.8 dB; cut 0.080 to 0.360 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/darts.board.4.ogg` (5149 bytes, decodes to 0.28 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/darts.board.4.mp3` (8084 bytes, decodes to 0.28 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `darts.board.4`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/darts.board.piece4.wav` (53804 bytes, sha256 babfc7c1446f7385); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
