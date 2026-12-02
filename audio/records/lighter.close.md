# lighter.close

- Row: `sound/sounds.json`, `lighter.close` (group fire, order 2, kind piece, 1 s, takes 3, keep 3)
- Source: the lighter. When: the lid snaps shut
- Sounds like (the spec, not edited in the build): the lid snapping shut: a short heavy metal clack
- Must not: a plastic click

## Piece 1 (Dec 2, 2026, 1:55:04 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "The lid of a brass flip-top petrol lighter snapped shut, short heavy metal clack. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4875 of 25000. The account read 95473 before and 95473 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:54:59 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/lighter.close.piece1.wav` (192044 bytes, sha256 48ce9086ae49aaa5); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.60 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.1 dB; true peak -0.7 dB; loudness -26.0 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.170 s for 0.100 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "the lid snapping shut: a short heavy metal clack". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.170 s, length 0.100 s; the call held 1 whole stretch; loudness -21.8 dB (the RMS of its loudest 0.05 s); brightness 7505 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 1:55:17 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "The lid of a brass flip-top petrol lighter snapped shut, short heavy metal clack. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4886 of 25000. The account read 95473 before and 95473 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:55:14 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/lighter.close.piece2.wav` (192044 bytes, sha256 69ece7eee5dda82e); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.70 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.9 dB; true peak -1.1 dB; loudness -23.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.080 s for 0.170 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "the lid snapping shut: a short heavy metal clack". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.080 s, length 0.170 s; the call held 1 whole stretch; loudness -20.7 dB (the RMS of its loudest 0.05 s); brightness 7883 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 1:55:24 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "The lid of a brass flip-top petrol lighter snapped shut, short heavy metal clack. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4897 of 25000. The account read 95473 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:55:22 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/lighter.close.piece3.wav` (192044 bytes, sha256 470d9aab55a5b471); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.89 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.5 dB; true peak -1.4 dB; loudness -24.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.070 s for 0.120 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "the lid snapping shut: a short heavy metal clack". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.070 s, length 0.120 s; the call held 1 whole stretch; loudness -22.7 dB (the RMS of its loudest 0.05 s); brightness 7105 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `lighter.close.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A lighter being struck." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Striking a lighter." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A lighter striking." (does not fail); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: the lid snapping shut: a short heavy metal clack. It must not be: a plastic click.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `lighter.close.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A clicking sound." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A clicking sound." (does not fail); asked Dec 2, 2026, 3:28 AM MT
  - 4: "A zipper." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: the lid snapping shut: a short heavy metal clack. It must not be: a plastic click.
- The buyer's reading of the texts side by side: not failed: descriptions 1 and 3 name the row's thing or its kind of sound and nothing the row must not be; description 4 names another thing and misses what the row asks for; ask 2 came back with no description and is written not run; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `lighter.close.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Lighting a lighter." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A lighter being lit." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A lighter being struck." (does not fail); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: the lid snapping shut: a short heavy metal clack. It must not be: a plastic click.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 4:04:09 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -22.0 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `lighter.close.1`: from `lighter.close.piece1.wav`; the piece starts 0.170 s and is 0.100 s long (the call held 1 whole stretch); brightness 7505 Hz (spectral centroid); loudness -21.8 dB, peak -1.7 dB, turned down 0.3 dB; cut 0.160 to 0.300 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/lighter.close.1.ogg` (3857 bytes, decodes to 0.14 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/lighter.close.1.mp3` (4628 bytes, decodes to 0.14 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `lighter.close.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/lighter.close.piece1.wav` (26924 bytes, sha256 bfb187b66048fd70); both sets are encoded from it with no filter added
- `lighter.close.2`: from `lighter.close.piece2.wav`; the piece starts 0.080 s and is 0.170 s long (the call held 1 whole stretch); brightness 7883 Hz (spectral centroid); loudness -20.7 dB, peak -3.2 dB, turned down 1.3 dB; cut 0.070 to 0.280 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/lighter.close.2.ogg` (4722 bytes, decodes to 0.21 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/lighter.close.2.mp3` (6356 bytes, decodes to 0.21 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `lighter.close.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/lighter.close.piece2.wav` (40364 bytes, sha256 66423dc6968e4cab); both sets are encoded from it with no filter added
- `lighter.close.3`: from `lighter.close.piece3.wav`; the piece starts 0.070 s and is 0.120 s long (the call held 1 whole stretch); brightness 7105 Hz (spectral centroid); loudness -22.7 dB, peak -2.8 dB, turned up 0.6 dB; cut 0.060 to 0.220 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/lighter.close.3.ogg` (4556 bytes, decodes to 0.16 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/lighter.close.3.mp3` (5204 bytes, decodes to 0.16 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `lighter.close.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/lighter.close.piece3.wav` (30764 bytes, sha256 2dbf01676046b17b); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
