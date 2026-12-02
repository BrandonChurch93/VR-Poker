# tape.buttons

- Row: `sound/sounds.json`, `tape.buttons` (group shop, order 2, kind piece, 1 s, takes 4, keep 4)
- Source: the tape player. When: play, stop and eject are pressed
- Sounds like (the spec, not edited in the build): the heavy piano-key buttons of a 1980s cassette player: a deep mechanical clunk
- Must not: a mouse click, a beep

## Piece 1 (Dec 2, 2026, 10:24:46 AM MT)

- Why this call: piece 1 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One heavy mechanical piano-key button of a 1980s portable cassette player pressed, one deep clunk. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 9262 of 25000. The account read 91197 before and 91197 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:24:42 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/tape.buttons.piece1.wav` (192044 bytes, sha256 ea3cd2eade9f3657); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.87 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -2.9 dB; true peak -2.9 dB; loudness -26.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.030 s for 0.260 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "the heavy piano-key buttons of a 1980s cassette player: a deep mechanical clunk". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.030 s, length 0.260 s; the call held 1 whole stretch; loudness -20.6 dB (the RMS of its loudest 0.05 s); brightness 3810 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 10:24:55 AM MT)

- Why this call: piece 2 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One heavy mechanical piano-key button of a 1980s portable cassette player pressed, one deep clunk. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 9273 of 25000. The account read 91197 before and 91197 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:24:51 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/tape.buttons.piece2.wav` (192044 bytes, sha256 d352f7aa67f507f1); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -2.1 dB; true peak -1.7 dB; loudness -25.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -6.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.340 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "the heavy piano-key buttons of a 1980s cassette player: a deep mechanical clunk". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.340 s; the call held 1 whole stretch; loudness -21.2 dB (the RMS of its loudest 0.05 s); brightness 3860 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 10:25:03 AM MT)

- Why this call: piece 3 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One heavy mechanical piano-key button of a 1980s portable cassette player pressed, one deep clunk. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 9284 of 25000. The account read 91042 before and 91042 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:25:00 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/tape.buttons.piece3.wav` (192044 bytes, sha256 21f6d8be78902ee3); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.63 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -3.3 dB; true peak -3.2 dB; loudness -24.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.100 s for 0.250 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "the heavy piano-key buttons of a 1980s cassette player: a deep mechanical clunk". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.100 s, length 0.250 s; the call held 1 whole stretch; loudness -20.8 dB (the RMS of its loudest 0.05 s); brightness 3791 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 4 (Dec 2, 2026, 10:28:03 AM MT)

- Why this call: piece 4 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One heavy mechanical piano-key button of a 1980s portable cassette player pressed, one deep clunk. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 9328 of 25000. The account read 91031 before and 91031 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:28:01 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/tape.buttons.piece4.wav` (192044 bytes, sha256 990bba327ec3d0f4); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.68 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.8 dB; true peak -1.3 dB; loudness -23.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.310 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "the heavy piano-key buttons of a 1980s cassette player: a deep mechanical clunk". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.310 s; the call held 1 whole stretch; loudness -19.4 dB (the RMS of its loudest 0.05 s); brightness 4610 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:28:06 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -20.8 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `tape.buttons.1`: from `tape.buttons.piece1.wav`; the piece starts 0.030 s and is 0.260 s long (the call held 1 whole stretch); brightness 3810 Hz (spectral centroid); loudness -20.6 dB, peak -3.2 dB, turned down 0.2 dB; cut 0.020 to 0.320 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/tape.buttons.1.ogg` (6680 bytes, decodes to 0.3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/tape.buttons.1.mp3` (8660 bytes, decodes to 0.3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `tape.buttons.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/tape.buttons.piece1.wav` (57644 bytes, sha256 0d2ca68fc49b6ee1); both sets are encoded from it with no filter added
- `tape.buttons.2`: from `tape.buttons.piece2.wav`; the piece starts 0.000 s and is 0.340 s long (the call held 1 whole stretch); brightness 3860 Hz (spectral centroid); loudness -21.2 dB, peak -6.7 dB, turned up 0.5 dB; cut 0.000 to 0.370 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/tape.buttons.2.ogg` (7216 bytes, decodes to 0.37 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/tape.buttons.2.mp3` (10388 bytes, decodes to 0.37 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `tape.buttons.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/tape.buttons.piece2.wav` (71084 bytes, sha256 e97cbf33cc2d7c36); both sets are encoded from it with no filter added
- `tape.buttons.3`: from `tape.buttons.piece3.wav`; the piece starts 0.100 s and is 0.250 s long (the call held 1 whole stretch); brightness 3791 Hz (spectral centroid); loudness -20.8 dB, peak -3.8 dB, not turned up or down; cut 0.090 to 0.380 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/tape.buttons.3.ogg` (5434 bytes, decodes to 0.29 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/tape.buttons.3.mp3` (8660 bytes, decodes to 0.29 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `tape.buttons.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/tape.buttons.piece3.wav` (55724 bytes, sha256 07908915d00f24f8); both sets are encoded from it with no filter added
- `tape.buttons.4`: from `tape.buttons.piece4.wav`; the piece starts 0.000 s and is 0.310 s long (the call held 1 whole stretch); brightness 4610 Hz (spectral centroid); loudness -19.4 dB, peak -1.8 dB, turned down 1.3 dB; cut 0.000 to 0.340 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/tape.buttons.4.ogg` (6489 bytes, decodes to 0.34 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/tape.buttons.4.mp3` (9812 bytes, decodes to 0.34 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `tape.buttons.4`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/tape.buttons.piece4.wav` (65324 bytes, sha256 cf6bed7cf80dddef); both sets are encoded from it with no filter added
- `tape.buttons.1`: its loudness after its band (M39; the mixer's own `lufsAfterBand` of tools/lib/mixer.mjs on the whole shipped file, one channel; the band is 90 to 9000 Hz, by `speakerBand` of tools/mix.mjs): opus -26.11 LUFS after, -26.34 before (the band changes it by 0.23 dB); mp3 -26.29 LUFS after, -26.55 before (the band changes it by 0.25 dB). MEASURED; the list carries `lufsAfterBand`. No file was changed.
- `tape.buttons.2`: its loudness after its band (M39; the mixer's own `lufsAfterBand` of tools/lib/mixer.mjs on the whole shipped file, one channel; the band is 90 to 9000 Hz, by `speakerBand` of tools/mix.mjs): opus -26.88 LUFS after, -27.09 before (the band changes it by 0.21 dB); mp3 -27.1 LUFS after, -27.36 before (the band changes it by 0.25 dB). MEASURED; the list carries `lufsAfterBand`. No file was changed.
- `tape.buttons.3`: its loudness after its band (M39; the mixer's own `lufsAfterBand` of tools/lib/mixer.mjs on the whole shipped file, one channel; the band is 90 to 9000 Hz, by `speakerBand` of tools/mix.mjs): opus -26.49 LUFS after, -26.43 before (the band changes it by -0.06 dB); mp3 -26.83 LUFS after, -26.75 before (the band changes it by -0.08 dB). MEASURED; the list carries `lufsAfterBand`. No file was changed.
- `tape.buttons.4`: its loudness after its band (M39; the mixer's own `lufsAfterBand` of tools/lib/mixer.mjs on the whole shipped file, one channel; the band is 90 to 9000 Hz, by `speakerBand` of tools/mix.mjs): opus -26.53 LUFS after, -26.81 before (the band changes it by 0.27 dB); mp3 -26.78 LUFS after, -27.07 before (the band changes it by 0.28 dB). MEASURED; the list carries `lufsAfterBand`. No file was changed.
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
