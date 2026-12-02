# shop.slide

- Row: `sound/sounds.json`, `shop.slide` (group shop, order 2, kind piece, 1.5 s, takes 3, keep 3)
- Source: the thing as it crosses the felt. When: Sal slides the thing across to the player
- Sounds like (the spec, not edited in the build): an object pushed across felt and let go: a soft drag and stop
- Must not: a whoosh

## Piece 1 (Dec 2, 2026, 10:17:58 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A solid object slid across a felt table and stopping, soft drag. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 8687 of 25000. The account read 91701 before and 91701 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:17:54 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/shop.slide.piece1.wav` (284204 bytes, sha256 e087af377b4bf1cb); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -19.8 dB; true peak -19.8 dB; loudness -33.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -23.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.020 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "an object pushed across felt and let go: a soft drag and stop". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 1.200 s; the call held 1 whole stretch; loudness -34.4 dB (the RMS of its loudest 0.05 s); brightness 674 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 10:18:06 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A solid object slid across a felt table and stopping, soft drag. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 8704 of 25000. The account read 91701 before and 91701 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:18:03 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/shop.slide.piece2.wav` (284204 bytes, sha256 d2ac70392ad5f9d4); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -22.5 dB; true peak -22.5 dB; loudness -35.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -25.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.010 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "an object pushed across felt and let go: a soft drag and stop". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.070 s, length 1.140 s; the call held 1 whole stretch; loudness -35.0 dB (the RMS of its loudest 0.05 s); brightness 540 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 10:18:14 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A solid object slid across a felt table and stopping, soft drag. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 8721 of 25000. The account read 91701 before and 91701 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:18:11 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/shop.slide.piece3.wav` (284204 bytes, sha256 c4d1515609e0c118); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -21.4 dB; true peak -21.3 dB; loudness -34.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -24.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.010 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "an object pushed across felt and let go: a soft drag and stop". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.100 s, length 1.270 s; the call held 1 whole stretch; loudness -33.2 dB (the RMS of its loudest 0.05 s); brightness 474 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:18:16 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -34.4 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `shop.slide.1`: from `shop.slide.piece1.wav`; the piece starts 0.090 s and is 1.200 s long (the call held 1 whole stretch); brightness 674 Hz (spectral centroid); loudness -34.4 dB, peak -23.2 dB, not turned up or down; cut 0.080 to 1.320 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/shop.slide.1.ogg` (18988 bytes, decodes to 1.24 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/shop.slide.1.mp3` (31124 bytes, decodes to 1.24 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `shop.slide.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/shop.slide.piece1.wav` (238124 bytes, sha256 5f3aeac72be86451); both sets are encoded from it with no filter added
- `shop.slide.2`: from `shop.slide.piece2.wav`; the piece starts 0.070 s and is 1.140 s long (the call held 1 whole stretch); brightness 540 Hz (spectral centroid); loudness -35.0 dB, peak -25.2 dB, turned up 0.6 dB; cut 0.060 to 1.240 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/shop.slide.2.ogg` (17976 bytes, decodes to 1.18 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/shop.slide.2.mp3` (29972 bytes, decodes to 1.18 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `shop.slide.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/shop.slide.piece2.wav` (226604 bytes, sha256 869f64be14079ba8); both sets are encoded from it with no filter added
- `shop.slide.3`: from `shop.slide.piece3.wav`; the piece starts 0.100 s and is 1.270 s long (the call held 1 whole stretch); brightness 474 Hz (spectral centroid); loudness -33.2 dB, peak -24.1 dB, turned down 1.2 dB; cut 0.090 to 1.400 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/shop.slide.3.ogg` (19617 bytes, decodes to 1.31 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/shop.slide.3.mp3` (32852 bytes, decodes to 1.31 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `shop.slide.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/shop.slide.piece3.wav` (251564 bytes, sha256 189a72ed074445a3); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
