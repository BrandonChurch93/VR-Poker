# dice.roll

- Row: `sound/sounds.json`, `dice.roll` (group small, order 2, kind piece, 1.5 s, takes 3, keep 3)
- Source: the dice. When: two dice rolled on the felt
- Sounds like (the spec, not edited in the build): two small plastic dice tumbling a short way on felt and stopping
- Must not: a craps table crowd, dice in a cup

## Piece 1 (Dec 2, 2026, 2:05:06 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Two small dice rolled across a felt table, tumbling and stopping. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5076 of 25000. The account read 95290 before and 95290 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:04:58 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/dice.roll.piece1.wav` (284204 bytes, sha256 24f474630c370405); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.51 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -4.4 dB; true peak -4.0 dB; loudness -28.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 19 sounding parts; the longest silence between two is 0.070 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 6 s; this call asks for 1.5 s and one event: "two small plastic dice tumbling a short way on felt and stopping". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 1.060 s; the call held 1 whole stretch; loudness -25.0 dB (the RMS of its loudest 0.05 s); brightness 6061 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:05:12 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Two small dice rolled across a felt table, tumbling and stopping. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5093 of 25000. The account read 95290 before and 95290 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:05:09 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/dice.roll.piece2.wav` (284204 bytes, sha256 a2a01627d1f6416d); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.26 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -8.1 dB; true peak -7.8 dB; loudness -27.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -8.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 6 sounding parts; the longest silence between two is 0.190 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 6 s; this call asks for 1.5 s and one event: "two small plastic dice tumbling a short way on felt and stopping". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 1.020 s; the call held 1 whole stretch; loudness -25.1 dB (the RMS of its loudest 0.05 s); brightness 5836 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:05:21 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Two small dice rolled across a felt table, tumbling and stopping. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5110 of 25000. The account read 95290 before and 95290 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:05:17 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/dice.roll.piece3.wav` (284204 bytes, sha256 8e094b78bdddea4c); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.23 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -4.5 dB; true peak -3.6 dB; loudness -26.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 11 sounding parts; the longest silence between two is 0.060 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 6 s; this call asks for 1.5 s and one event: "two small plastic dice tumbling a short way on felt and stopping". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.110 s, length 0.740 s; the call held 1 whole stretch; loudness -21.9 dB (the RMS of its loudest 0.05 s); brightness 6262 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `dice.roll.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Rolling dice" (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Dice rolling." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Dice rolling" (does not fail); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: two small plastic dice tumbling a short way on felt and stopping. It must not be: a craps table crowd, dice in a cup.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `dice.roll.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A coin dropping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A coin spinning." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Dice rolling." (does not fail); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: two small plastic dice tumbling a short way on felt and stopping. It must not be: a craps table crowd, dice in a cup.
- The buyer's reading of the texts side by side: FAILED, two of three: description 3 names the row's thing or its kind of sound and nothing the row must not be; descriptions 1 and 2 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `dice.roll.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Rolling dice." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Dice rolling." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Dice rolling." (does not fail); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: two small plastic dice tumbling a short way on felt and stopping. It must not be: a craps table crowd, dice in a cup.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 5:35:33 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -25.0 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `dice.roll.1`: from `dice.roll.piece1.wav`; the piece starts 0.090 s and is 1.060 s long (the call held 1 whole stretch); brightness 6061 Hz (spectral centroid); loudness -25.0 dB, peak -4.5 dB, not turned up or down; cut 0.080 to 1.180 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/dice.roll.1.ogg` (26867 bytes, decodes to 1.1 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/dice.roll.1.mp3` (27668 bytes, decodes to 1.1 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `dice.roll.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/dice.roll.piece1.wav` (211244 bytes, sha256 d9b6ceee20268127); both sets are encoded from it with no filter added
- `dice.roll.2`: from `dice.roll.piece2.wav`; the piece starts 0.090 s and is 1.020 s long (the call held 1 whole stretch); brightness 5836 Hz (spectral centroid); loudness -25.1 dB, peak -8.1 dB, turned up 0.1 dB; cut 0.080 to 1.140 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/dice.roll.2.ogg` (22475 bytes, decodes to 1.06 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/dice.roll.2.mp3` (27092 bytes, decodes to 1.06 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `dice.roll.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/dice.roll.piece2.wav` (203564 bytes, sha256 18f9ea0a9feeac2c); both sets are encoded from it with no filter added
- `dice.roll.3`: from `dice.roll.piece3.wav`; the piece starts 0.110 s and is 0.740 s long (the call held 1 whole stretch); brightness 6262 Hz (spectral centroid); loudness -21.9 dB, peak -4.8 dB, turned down 3.1 dB; cut 0.100 to 0.880 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/dice.roll.3.ogg` (16984 bytes, decodes to 0.78 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/dice.roll.3.mp3` (20180 bytes, decodes to 0.78 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `dice.roll.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/dice.roll.piece3.wav` (149804 bytes, sha256 54a21a7530ef789e); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
