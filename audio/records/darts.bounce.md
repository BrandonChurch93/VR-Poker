# darts.bounce

- Row: `sound/sounds.json`, `darts.bounce` (group shop, order 3, kind piece, 1.5 s, takes 2, keep 2)
- Source: where it lands. When: a dart bounces out and lands on the floor
- Sounds like (the spec, not edited in the build): a dart glancing off and clattering on a wood floor
- Must not: a sword

## Piece 1 (Dec 2, 2026, 10:20:14 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A steel-tip dart bouncing off a hard surface and clattering onto a wooden floor. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 8815 of 25000. The account read 91539 before and 91539 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:20:11 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/darts.bounce.piece1.wav` (284204 bytes, sha256 42d5720f3f1b8eea); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.70 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -1.2 dB; true peak -1.0 dB; loudness -13.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1.5 s and one event: "a dart glancing off and clattering on a wood floor". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 0.740 s; the call held 1 whole stretch; loudness -13.3 dB (the RMS of its loudest 0.05 s); brightness 3095 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 10:20:23 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A steel-tip dart bouncing off a hard surface and clattering onto a wooden floor. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 8832 of 25000. The account read 91539 before and 91483 after (a drop of 56). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:20:20 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/darts.bounce.piece2.wav` (284204 bytes, sha256 7767d0c4b8b26424); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.56 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -6.0 dB; true peak -5.9 dB; loudness -18.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -6.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1.5 s and one event: "a dart glancing off and clattering on a wood floor". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 0.780 s; the call held 1 whole stretch; loudness -17.1 dB (the RMS of its loudest 0.05 s); brightness 3411 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:20:24 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -17.1 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `darts.bounce.1`: from `darts.bounce.piece1.wav`; the piece starts 0.090 s and is 0.740 s long (the call held 1 whole stretch); brightness 3095 Hz (spectral centroid); loudness -13.3 dB, peak -1.7 dB, turned down 3.8 dB; cut 0.080 to 0.860 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/darts.bounce.1.ogg` (13943 bytes, decodes to 0.78 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/darts.bounce.1.mp3` (20180 bytes, decodes to 0.78 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `darts.bounce.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/darts.bounce.piece1.wav` (149804 bytes, sha256 b05bfa3483007bb6); both sets are encoded from it with no filter added
- `darts.bounce.2`: from `darts.bounce.piece2.wav`; the piece starts 0.090 s and is 0.780 s long (the call held 1 whole stretch); brightness 3411 Hz (spectral centroid); loudness -17.1 dB, peak -6.9 dB, not turned up or down; cut 0.080 to 0.900 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/darts.bounce.2.ogg` (13625 bytes, decodes to 0.82 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/darts.bounce.2.mp3` (21332 bytes, decodes to 0.82 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `darts.bounce.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/darts.bounce.piece2.wav` (157484 bytes, sha256 42b9cfb30988adb3); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
