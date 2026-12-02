# menu.pick

- Row: `sound/sounds.json`, `menu.pick` (group shop, order 2, kind piece, 1.5 s, takes 2, keep 2)
- Source: the menu board. When: the menu board comes into the hand or is put away
- Sounds like (the spec, not edited in the build): a stiff laminated card board picked up and laid down
- Must not: a page turn, any interface sound

## Piece 1 (Dec 2, 2026, 10:13:39 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A stiff laminated menu board picked up from a table and laid back down. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 8573 of 25000. The account read 91759 before and 91759 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:13:35 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/menu.pick.piece1.wav` (284204 bytes, sha256 c4bf40d46543046a); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.30 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -2.8 dB; true peak -2.8 dB; loudness -19.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1.5 s and one event: "a stiff laminated card board picked up and laid down". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.020 s, length 0.530 s; the call held 1 whole stretch; loudness -15.7 dB (the RMS of its loudest 0.05 s); brightness 2014 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 10:16:51 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A stiff laminated menu board picked up from a table and laid back down. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 8590 of 25000. The account read 91742 before and 91742 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:16:48 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/menu.pick.piece2.wav` (284204 bytes, sha256 c026b25bc1768d5f); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.29 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -5.4 dB; true peak -5.4 dB; loudness -19.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -5.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1.5 s and one event: "a stiff laminated card board picked up and laid down". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.060 s, length 0.330 s; the call held 1 whole stretch; loudness -15.6 dB (the RMS of its loudest 0.05 s); brightness 2505 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:16:52 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -15.7 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `menu.pick.1`: from `menu.pick.piece1.wav`; the piece starts 0.020 s and is 0.530 s long (the call held 1 whole stretch); brightness 2014 Hz (spectral centroid); loudness -15.7 dB, peak -3.0 dB, not turned up or down; cut 0.010 to 0.580 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/menu.pick.1.ogg` (8423 bytes, decodes to 0.57 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/menu.pick.1.mp3` (14996 bytes, decodes to 0.57 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `menu.pick.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/menu.pick.piece1.wav` (109484 bytes, sha256 1bdba2cf9007e0dd); both sets are encoded from it with no filter added
- `menu.pick.2`: from `menu.pick.piece2.wav`; the piece starts 0.060 s and is 0.330 s long (the call held 1 whole stretch); brightness 2505 Hz (spectral centroid); loudness -15.6 dB, peak -5.4 dB, turned down 0.1 dB; cut 0.050 to 0.420 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/menu.pick.2.ogg` (5559 bytes, decodes to 0.37 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/menu.pick.2.mp3` (10388 bytes, decodes to 0.37 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `menu.pick.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/menu.pick.piece2.wav` (71084 bytes, sha256 cd8d6096cf025121); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
