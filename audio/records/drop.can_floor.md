# drop.can_floor

- Row: `sound/sounds.json`, `drop.can_floor` (group shop, order 3, kind piece, 1.5 s, takes 2, keep 2)
- Source: where it lands. When: the hairspray can or the tonic bottle hits the floor
- Sounds like (the spec, not edited in the build): an aerosol can hitting a wood floor and rolling
- Must not: breaking glass

## Piece 1 (Dec 2, 2026, 10:37:10 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A half-full aerosol can dropped onto a wooden floor and rolling a short way. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 10671 of 25000. The account read 89838 before and 89838 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:37:07 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/drop.can_floor.piece1.wav` (284204 bytes, sha256 235bdb08fdb28899); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.91 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -1.0 dB; loudness -22.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1.5 s and one event: "an aerosol can hitting a wood floor and rolling". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.130 s, length 0.540 s; the call held 1 whole stretch; loudness -16.3 dB (the RMS of its loudest 0.05 s); brightness 932 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 10:37:19 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A half-full aerosol can dropped onto a wooden floor and rolling a short way. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 10688 of 25000. The account read 89838 before and 89644 after (a drop of 194). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:37:15 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/drop.can_floor.piece2.wav` (284204 bytes, sha256 343f6460f4fa07ec); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -1.0 dB; loudness -22.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1.5 s and one event: "an aerosol can hitting a wood floor and rolling". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 0.550 s; the call held 1 whole stretch; loudness -16.0 dB (the RMS of its loudest 0.05 s); brightness 827 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:37:20 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -17.3 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `drop.can_floor.1`: from `drop.can_floor.piece1.wav`; the piece starts 0.130 s and is 0.540 s long (the call held 1 whole stretch); brightness 932 Hz (spectral centroid); loudness -16.3 dB, peak -1.0 dB, turned down 1 dB; cut 0.120 to 0.700 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/drop.can_floor.1.ogg` (12546 bytes, decodes to 0.58 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/drop.can_floor.1.mp3` (15572 bytes, decodes to 0.58 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `drop.can_floor.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/drop.can_floor.piece1.wav` (111404 bytes, sha256 02f3d4480529c039); both sets are encoded from it with no filter added
- `drop.can_floor.2`: from `drop.can_floor.piece2.wav`; the piece starts 0.090 s and is 0.550 s long (the call held 1 whole stretch); brightness 827 Hz (spectral centroid); loudness -16.0 dB, peak -1.5 dB, turned down 1.3 dB; cut 0.080 to 0.670 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/drop.can_floor.2.ogg` (13270 bytes, decodes to 0.59 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/drop.can_floor.2.mp3` (15572 bytes, decodes to 0.59 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `drop.can_floor.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/drop.can_floor.piece2.wav` (113324 bytes, sha256 8b96a8919cc024fd); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
