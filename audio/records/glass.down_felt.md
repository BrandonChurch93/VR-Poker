# glass.down_felt

- Row: `sound/sounds.json`, `glass.down_felt` (group drinks, order 2, kind piece, 1 s, takes 4, keep 4)
- Source: the glass. When: a tumbler set down on the felt
- Sounds like (the spec, not edited in the build): a heavy-bottomed whiskey tumbler set on felt: a soft low thud
- Must not: a clink on stone, ice

## Piece 1 (Dec 2, 2026, 1:53:01 AM MT)

- Why this call: piece 1 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A heavy-bottomed whiskey tumbler set down on a felt table, soft low thud. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4688 of 25000. The account read 95672 before and 95672 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:52:56 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/glass.down_felt.piece1.wav` (192044 bytes, sha256 b817174e5418239a); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.84 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -3.0 dB; true peak -3.0 dB; loudness -25.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.420 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a heavy-bottomed whiskey tumbler set on felt: a soft low thud". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.420 s; the call held 1 whole stretch; loudness -15.1 dB (the RMS of its loudest 0.05 s); brightness 187 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 1:53:09 AM MT)

- Why this call: piece 2 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A heavy-bottomed whiskey tumbler set down on a felt table, soft low thud. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4699 of 25000. The account read 95672 before and 95672 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:53:04 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/glass.down_felt.piece2.wav` (192044 bytes, sha256 75a0836c30ce0b89); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.79 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -1.0 dB; loudness -21.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.020 s for 0.370 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a heavy-bottomed whiskey tumbler set on felt: a soft low thud". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.020 s, length 0.370 s; the call held 1 whole stretch; loudness -11.6 dB (the RMS of its loudest 0.05 s); brightness 177 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 1:53:16 AM MT)

- Why this call: piece 3 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A heavy-bottomed whiskey tumbler set down on a felt table, soft low thud. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4710 of 25000. The account read 95672 before and 95672 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:53:13 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/glass.down_felt.piece3.wav` (192044 bytes, sha256 e5143727a642b9c4); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.74 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.9 dB; true peak -1.9 dB; loudness -23.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.430 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a heavy-bottomed whiskey tumbler set on felt: a soft low thud". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.430 s; the call held 1 whole stretch; loudness -14.9 dB (the RMS of its loudest 0.05 s); brightness 181 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 4 (Dec 2, 2026, 1:53:23 AM MT)

- Why this call: piece 4 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A heavy-bottomed whiskey tumbler set down on a felt table, soft low thud. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4721 of 25000. The account read 95672 before and 95672 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:53:19 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/glass.down_felt.piece4.wav` (192044 bytes, sha256 dccaad39fe3e0acb); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.93 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -2.3 dB; true peak -2.3 dB; loudness -23.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.410 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a heavy-bottomed whiskey tumbler set on felt: a soft low thud". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.410 s; the call held 1 whole stretch; loudness -13.9 dB (the RMS of its loudest 0.05 s); brightness 183 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `glass.down_felt.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A knocking sound." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a heavy-bottomed whiskey tumbler set on felt: a soft low thud. It must not be: a clink on stone, ice.
- The buyer's reading of the texts side by side: not failed: description 1 names the row's thing or its kind of sound and nothing the row must not be; descriptions 2 and 3 name another thing and miss what the row asks for; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `glass.down_felt.piece4.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Knocking on a door" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Knocking on a door" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a heavy-bottomed whiskey tumbler set on felt: a soft low thud. It must not be: a clink on stone, ice.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `glass.down_felt.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a heavy-bottomed whiskey tumbler set on felt: a soft low thud. It must not be: a clink on stone, ice.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `glass.down_felt.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A knocking sound." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a heavy-bottomed whiskey tumbler set on felt: a soft low thud. It must not be: a clink on stone, ice.
- The buyer's reading of the texts side by side: not failed: description 1 names the row's thing or its kind of sound and nothing the row must not be; descriptions 2 and 3 name another thing and miss what the row asks for; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 3:30:43 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -14.9 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `glass.down_felt.1`: from `glass.down_felt.piece1.wav`; the piece starts 0.000 s and is 0.420 s long (the call held 1 whole stretch); brightness 187 Hz (spectral centroid); loudness -15.1 dB, peak -3.0 dB, turned up 0.3 dB; cut 0.000 to 0.450 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/glass.down_felt.1.ogg` (7221 bytes, decodes to 0.45 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/glass.down_felt.1.mp3` (12116 bytes, decodes to 0.45 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `glass.down_felt.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/glass.down_felt.piece1.wav` (86444 bytes, sha256 75db9ffae7b11802); both sets are encoded from it with no filter added
- `glass.down_felt.2`: from `glass.down_felt.piece2.wav`; the piece starts 0.020 s and is 0.370 s long (the call held 1 whole stretch); brightness 177 Hz (spectral centroid); loudness -11.6 dB, peak -1.1 dB, turned down 3.3 dB; cut 0.010 to 0.420 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/glass.down_felt.2.ogg` (5980 bytes, decodes to 0.41 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/glass.down_felt.2.mp3` (11540 bytes, decodes to 0.41 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `glass.down_felt.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/glass.down_felt.piece2.wav` (78764 bytes, sha256 fed389991c1c5bff); both sets are encoded from it with no filter added
- `glass.down_felt.3`: from `glass.down_felt.piece3.wav`; the piece starts 0.000 s and is 0.430 s long (the call held 1 whole stretch); brightness 181 Hz (spectral centroid); loudness -14.9 dB, peak -2.0 dB, not turned up or down; cut 0.000 to 0.460 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/glass.down_felt.3.ogg` (6192 bytes, decodes to 0.46 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/glass.down_felt.3.mp3` (12692 bytes, decodes to 0.46 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `glass.down_felt.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/glass.down_felt.piece3.wav` (88364 bytes, sha256 62b3fd8c8435a830); both sets are encoded from it with no filter added
- `glass.down_felt.4`: from `glass.down_felt.piece4.wav`; the piece starts 0.000 s and is 0.410 s long (the call held 1 whole stretch); brightness 183 Hz (spectral centroid); loudness -13.9 dB, peak -2.5 dB, turned down 1 dB; cut 0.000 to 0.440 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/glass.down_felt.4.ogg` (6732 bytes, decodes to 0.44 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/glass.down_felt.4.mp3` (12116 bytes, decodes to 0.44 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `glass.down_felt.4`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/glass.down_felt.piece4.wav` (84524 bytes, sha256 3391b3b02a6e2e3c); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
