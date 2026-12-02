# lighter.open

- Row: `sound/sounds.json`, `lighter.open` (group fire, order 2, kind piece, 1 s, takes 3, keep 3)
- Source: the lighter. When: the lid flips open
- Sounds like (the spec, not edited in the build): the lid of a brass flip-top petrol lighter springing open: one clean metal clink
- Must not: a plastic disposable lighter

## Piece 1 (Dec 2, 2026, 1:54:23 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "The lid of a brass flip-top petrol lighter flicked open, one clean metal clink. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4809 of 25000. The account read 95572 before and 95572 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:54:19 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/lighter.open.piece1.wav` (192044 bytes, sha256 94c7a76ac3edc7dc); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.25 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.6 dB; true peak -1.5 dB; loudness -28.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.040 s for 0.120 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "the lid of a brass flip-top petrol lighter springing open: one clean metal clink". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.040 s, length 0.120 s; the call held 1 whole stretch; loudness -22.1 dB (the RMS of its loudest 0.05 s); brightness 6548 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 1:54:29 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "The lid of a brass flip-top petrol lighter flicked open, one clean metal clink. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4820 of 25000. The account read 95572 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:54:27 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/lighter.open.piece2.wav` (192044 bytes, sha256 e2453412fce1885e); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.27 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -3.2 dB; true peak -2.2 dB; loudness -23.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.040 s for 0.110 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "the lid of a brass flip-top petrol lighter springing open: one clean metal clink". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.040 s, length 0.110 s; the call held 1 whole stretch; loudness -21.0 dB (the RMS of its loudest 0.05 s); brightness 7254 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 1:54:35 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "The lid of a brass flip-top petrol lighter flicked open, one clean metal clink. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4831 of 25000. The account read 95572 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:54:34 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/lighter.open.piece3.wav` (192044 bytes, sha256 da154cfd211517a6); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.17 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -7.6 dB; true peak -6.9 dB; loudness -26.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -8.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 2 whole stretches at silences of 0.3 s or longer; the loudest is kept (Decision B19): 0.020 s for 0.120 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "the lid of a brass flip-top petrol lighter springing open: one clean metal clink". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.020 s, length 0.120 s; the call held 2 whole stretches; loudness -23.6 dB (the RMS of its loudest 0.05 s); brightness 7274 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `lighter.open.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A lighter being struck and ignited." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Striking a match." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Striking a match." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: the lid of a brass flip-top petrol lighter springing open: one clean metal clink. It must not be: a plastic disposable lighter.
- The buyer's reading of the texts side by side: not failed: description 1 names the row's thing or its kind of sound and nothing the row must not be; descriptions 2 and 3 name another thing and miss what the row asks for; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `lighter.open.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A lighter being struck." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A match being struck." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A lighter being struck." (does not fail); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: the lid of a brass flip-top petrol lighter springing open: one clean metal clink. It must not be: a plastic disposable lighter.
- The buyer's reading of the texts side by side: not failed: descriptions 1 and 3 name the row's thing or its kind of sound and nothing the row must not be; description 2 names another thing and misses what the row asks for; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `lighter.open.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A lighter striking." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("Nothing. No audio was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A soda can opening." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
  - 4: "A lighter striking." (does not fail); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: the lid of a brass flip-top petrol lighter springing open: one clean metal clink. It must not be: a plastic disposable lighter.
- The buyer's reading of the texts side by side: not failed: descriptions 1 and 4 name the row's thing or its kind of sound and nothing the row must not be; description 3 names another thing and misses what the row asks for; ask 2 came back with no description and is written not run; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 5:35:06 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -22.1 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `lighter.open.1`: from `lighter.open.piece1.wav`; the piece starts 0.040 s and is 0.120 s long (the call held 1 whole stretch); brightness 6548 Hz (spectral centroid); loudness -22.1 dB, peak -2.1 dB, not turned up or down; cut 0.030 to 0.190 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/lighter.open.1.ogg` (3584 bytes, decodes to 0.16 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/lighter.open.1.mp3` (5204 bytes, decodes to 0.16 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `lighter.open.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/lighter.open.piece1.wav` (30764 bytes, sha256 6987d4e999de8fe5); both sets are encoded from it with no filter added
- `lighter.open.2`: from `lighter.open.piece2.wav`; the piece starts 0.040 s and is 0.110 s long (the call held 1 whole stretch); brightness 7254 Hz (spectral centroid); loudness -21.0 dB, peak -3.4 dB, turned down 1.1 dB; cut 0.030 to 0.180 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/lighter.open.2.ogg` (3244 bytes, decodes to 0.15 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/lighter.open.2.mp3` (5204 bytes, decodes to 0.15 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `lighter.open.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/lighter.open.piece2.wav` (28844 bytes, sha256 ac50018614233214); both sets are encoded from it with no filter added
- `lighter.open.3`: from `lighter.open.piece3.wav`; the piece starts 0.020 s and is 0.120 s long (the call held 2 whole stretches; the loudest is kept); brightness 7274 Hz (spectral centroid); loudness -23.6 dB, peak -8.0 dB, turned up 1.5 dB; cut 0.010 to 0.170 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/lighter.open.3.ogg` (3812 bytes, decodes to 0.16 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/lighter.open.3.mp3` (5204 bytes, decodes to 0.16 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `lighter.open.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/lighter.open.piece3.wav` (30764 bytes, sha256 12c398679e9c1993); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
