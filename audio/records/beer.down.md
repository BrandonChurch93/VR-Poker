# beer.down

- Row: `sound/sounds.json`, `beer.down` (group drinks, order 3, kind piece, 1 s, takes 3, keep 3)
- Source: the beer bottle. When: a beer bottle set down
- Sounds like (the spec, not edited in the build): a glass beer bottle set down on wood and on felt
- Must not: a can

## Piece 1 (Dec 2, 2026, 2:21:13 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A glass beer bottle set down on a wooden surface. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5795 of 25000. The account read 94582 before and 94582 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:21:08 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/beer.down.piece1.wav` (192044 bytes, sha256 9bfa47a65fed80f6); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.83 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -2.1 dB; true peak -2.1 dB; loudness -24.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a glass beer bottle set down on wood". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: two events (`sounds_like` names two different events: a glass beer bottle set down on wood; a glass beer bottle set down on felt; the manager (M15)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 0.310 s; the call held 1 whole stretch; loudness -13.7 dB (the RMS of its loudest 0.05 s); brightness 351 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:21:20 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A glass beer bottle set down on a wooden surface. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5806 of 25000. The account read 94520 before and 94520 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:21:17 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/beer.down.piece2.wav` (192044 bytes, sha256 460b99d9805381e9); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.56 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -4.0 dB; true peak -4.0 dB; loudness -26.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a glass beer bottle set down on wood". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: two events (`sounds_like` names two different events: a glass beer bottle set down on wood; a glass beer bottle set down on felt; the manager (M15)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 0.310 s; the call held 1 whole stretch; loudness -16.2 dB (the RMS of its loudest 0.05 s); brightness 325 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:21:30 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A glass beer bottle set down on a felt table, soft low thud. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5817 of 25000. The account read 94520 before and 94520 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:21:26 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/beer.down.piece3.wav` (192044 bytes, sha256 3673b46ee90c79ec); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.72 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -6.6 dB; true peak -6.6 dB; loudness -28.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -6.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.020 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a glass beer bottle set down on felt". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: two events (`sounds_like` names two different events: a glass beer bottle set down on wood; a glass beer bottle set down on felt; the manager (M15)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 0.360 s; the call held 1 whole stretch; loudness -17.4 dB (the RMS of its loudest 0.05 s); brightness 412 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `beer.down.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A glass jar being set down." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A pen clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A glass being set down." (does not fail); asked Dec 2, 2026, 3:31 AM MT
- The row asks for: a glass beer bottle set down on wood and on felt. It must not be: a can.
- The buyer's reading of the texts side by side: not failed: descriptions 1 and 3 name the row's thing or its kind of sound and nothing the row must not be; description 2 names another thing and misses what the row asks for; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `beer.down.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A water drop." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A short squeak." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A glass being set down." (does not fail); asked Dec 2, 2026, 3:31 AM MT
- The row asks for: a glass beer bottle set down on wood and on felt. It must not be: a can.
- The buyer's reading of the texts side by side: FAILED, two of three: description 3 names the row's thing or its kind of sound and nothing the row must not be; descriptions 1 and 2 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `beer.down.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A single thud or knock." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A tap." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A small object dropped on a hard surface." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:31 AM MT
- The row asks for: a glass beer bottle set down on wood and on felt. It must not be: a can.
- The buyer's reading of the texts side by side: not failed: descriptions 1 and 2 name the row's thing or its kind of sound and nothing the row must not be; description 3 names another thing and misses what the row asks for; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 4:03:55 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: two events (`sounds_like` names two different events: a glass beer bottle set down on wood; a glass beer bottle set down on felt; the manager (M15)). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -16.2 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `beer.down.1`: from `beer.down.piece1.wav`; the piece starts 0.000 s and is 0.310 s long (the call held 1 whole stretch); brightness 351 Hz (spectral centroid); loudness -13.7 dB, peak -2.3 dB, turned down 2.5 dB; cut 0.000 to 0.340 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/beer.down.1.ogg` (5730 bytes, decodes to 0.34 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/beer.down.1.mp3` (9812 bytes, decodes to 0.34 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `beer.down.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/beer.down.piece1.wav` (65324 bytes, sha256 4a2d2f61da0bc302); both sets are encoded from it with no filter added
- `beer.down.2`: from `beer.down.piece2.wav`; the piece starts 0.000 s and is 0.310 s long (the call held 1 whole stretch); brightness 325 Hz (spectral centroid); loudness -16.2 dB, peak -4.1 dB, not turned up or down; cut 0.000 to 0.340 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/beer.down.2.ogg` (4561 bytes, decodes to 0.34 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/beer.down.2.mp3` (9812 bytes, decodes to 0.34 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)). LISTEN TO FIRST at Review stop 2 (a number of the piece stands out; that buys no remake): its loudest sample is in its first 0.005 s, inside the fade in: the sound may begin with the call's file
- `beer.down.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/beer.down.piece2.wav` (65324 bytes, sha256 1ba575d551ea5765); both sets are encoded from it with no filter added
- `beer.down.3`: from `beer.down.piece3.wav`; the piece starts 0.000 s and is 0.360 s long (the call held 1 whole stretch); brightness 412 Hz (spectral centroid); loudness -17.4 dB, peak -6.9 dB, turned up 1.3 dB; cut 0.000 to 0.390 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/beer.down.3.ogg` (6881 bytes, decodes to 0.39 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/beer.down.3.mp3` (10964 bytes, decodes to 0.39 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `beer.down.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/beer.down.piece3.wav` (74924 bytes, sha256 6d34d7185b6b6641); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
