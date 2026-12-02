# darts.wall

- Row: `sound/sounds.json`, `darts.wall` (group shop, order 2, kind piece, 1 s, takes 3, keep 3)
- Source: the wall or the wood it sticks in. When: a dart sticks in the wall, a crate or the table rail
- Sounds like (the spec, not edited in the build): a dart sticking into old plaster or soft wood
- Must not: a nail gun

## Piece 1 (Dec 2, 2026, 10:19:01 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A steel-tip dart sticking into a soft wooden board, short dry thock. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 8776 of 25000. The account read 91572 before and 91572 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:18:57 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/darts.wall.piece1.wav` (192044 bytes, sha256 1cef444227e9d0e0); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.76 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -2.6 dB; true peak -2.6 dB; loudness -23.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.180 s for 0.260 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a dart sticking into old plaster or soft wood". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.180 s, length 0.260 s; the call held 1 whole stretch; loudness -17.4 dB (the RMS of its loudest 0.05 s); brightness 752 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 10:19:55 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A steel-tip dart sticking into a soft wooden board, short dry thock. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 8787 of 25000. The account read 91539 before and 91539 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:19:52 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/darts.wall.piece2.wav` (192044 bytes, sha256 467fb5ce1e3f97d2); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.92 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -4.2 dB; true peak -4.2 dB; loudness -26.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -5.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.170 s for 0.240 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a dart sticking into old plaster or soft wood". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.170 s, length 0.240 s; the call held 1 whole stretch; loudness -19.0 dB (the RMS of its loudest 0.05 s); brightness 735 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 10:20:04 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A steel-tip dart sticking into a soft wooden board, short dry thock. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 8798 of 25000. The account read 91539 before and 91539 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:20:01 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/darts.wall.piece3.wav` (192044 bytes, sha256 9df403a814c2fc57); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -0.5 dB; true peak -0.5 dB; loudness -24.9 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.260 s for 0.370 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a dart sticking into old plaster or soft wood". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.260 s, length 0.370 s; the call held 1 whole stretch; loudness -20.3 dB (the RMS of its loudest 0.05 s); brightness 691 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:20:06 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -19.0 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `darts.wall.1`: from `darts.wall.piece1.wav`; the piece starts 0.180 s and is 0.260 s long (the call held 1 whole stretch); brightness 752 Hz (spectral centroid); loudness -17.4 dB, peak -2.9 dB, turned down 1.6 dB; cut 0.170 to 0.470 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/darts.wall.1.ogg` (5592 bytes, decodes to 0.3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/darts.wall.1.mp3` (8660 bytes, decodes to 0.3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `darts.wall.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/darts.wall.piece1.wav` (57644 bytes, sha256 e5079611e3f36484); both sets are encoded from it with no filter added
- `darts.wall.2`: from `darts.wall.piece2.wav`; the piece starts 0.170 s and is 0.240 s long (the call held 1 whole stretch); brightness 735 Hz (spectral centroid); loudness -19.0 dB, peak -5.4 dB, not turned up or down; cut 0.160 to 0.440 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/darts.wall.2.ogg` (5734 bytes, decodes to 0.28 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/darts.wall.2.mp3` (8084 bytes, decodes to 0.28 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `darts.wall.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/darts.wall.piece2.wav` (53804 bytes, sha256 0338d7ae188e2164); both sets are encoded from it with no filter added
- `darts.wall.3`: from `darts.wall.piece3.wav`; the piece starts 0.260 s and is 0.370 s long (the call held 1 whole stretch); brightness 691 Hz (spectral centroid); loudness -20.3 dB, peak -4.7 dB, turned up 1.3 dB; cut 0.250 to 0.660 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/darts.wall.3.ogg` (7743 bytes, decodes to 0.41 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/darts.wall.3.mp3` (11540 bytes, decodes to 0.41 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `darts.wall.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/darts.wall.piece3.wav` (78764 bytes, sha256 ba8e07ff9fbec0ad); both sets are encoded from it with no filter added
- `darts.wall.3`: held to the peak on the file that ships (Decision B59), at no cost: the shipped files' loudest decoded samples were opus -0.1 dB, mp3 -0.2 dB against the limit -1 dB; the lossless cut was turned down 1.7 dB in 2 steps (each step: the overshoot then measured and 0.1 dB) and both sets encoded again; now opus -1.1 dB, mp3 -1.1 dB.
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
