# peanut.head

- Row: `sound/sounds.json`, `peanut.head` (group small, order 2, kind piece, 1 s, takes 3, keep 3)
- Source: the man's head. When: a peanut hits a bald head
- Sounds like (the spec, not edited in the build): an unshelled peanut bouncing off a bald head: one tiny dull tock
- Must not: a bonk, a coconut, anything comic

## Piece 1 (Dec 2, 2026, 2:04:24 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single unshelled peanut flicked against a smooth hard surface covered in skin, tiny dull tock. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5003 of 25000. The account read 95367 before and 95367 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:04:19 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.head.piece1.wav` (192044 bytes, sha256 646fd8e14355fe75); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.21 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -10.9 dB; true peak -10.9 dB; loudness -31.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -11.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.820 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "an unshelled peanut bouncing off a bald head: one tiny dull tock". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.820 s; the call held 1 whole stretch; loudness -29.9 dB (the RMS of its loudest 0.05 s); brightness 6886 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:04:31 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single unshelled peanut flicked against a smooth hard surface covered in skin, tiny dull tock. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5014 of 25000. The account read 95367 before and 95367 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:04:28 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.head.piece2.wav` (192044 bytes, sha256 d253cc47458a50ed); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.23 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -7.1 dB; true peak -6.3 dB; loudness -30.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -7.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.810 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "an unshelled peanut bouncing off a bald head: one tiny dull tock". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.810 s; the call held 1 whole stretch; loudness -27.1 dB (the RMS of its loudest 0.05 s); brightness 7219 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:04:38 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single unshelled peanut flicked against a smooth hard surface covered in skin, tiny dull tock. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5025 of 25000. The account read 95367 before and 95367 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:04:35 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.head.piece3.wav` (192044 bytes, sha256 20a46ad5d04b371d); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.27 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -6.6 dB; true peak -5.9 dB; loudness -30.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -6.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.070 s for 0.850 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "an unshelled peanut bouncing off a bald head: one tiny dull tock". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.070 s, length 0.850 s; the call held 1 whole stretch; loudness -28.2 dB (the RMS of its loudest 0.05 s); brightness 7019 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `peanut.head.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Clock ticking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A clock ticking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("` or similar tags. There are none. * Wait, if there are no audio tags, the user didn't attach an audio file. The user just typed "00:00\nIn a few words, what is heard in this recording? Say only what is heard." * If the user just typed that"): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:29 AM MT
  - 4: "Clock ticking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:37 AM MT
- The row asks for: an unshelled peanut bouncing off a bald head: one tiny dull tock. It must not be: a bonk, a coconut, anything comic.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 4 name another thing and miss what the row asks for; ask 3 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `peanut.head.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Sniffing and kissing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("No audio was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A lighter clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
  - 4: "A computer mouse clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: an unshelled peanut bouncing off a bald head: one tiny dull tock. It must not be: a bonk, a coconut, anything comic.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 3 and 4 name another thing and miss what the row asks for; ask 2 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `peanut.head.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A metallic clicking sound." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A clicking sound." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Nail clippers." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: an unshelled peanut bouncing off a bald head: one tiny dull tock. It must not be: a bonk, a coconut, anything comic.
- The buyer's reading of the texts side by side: FAILED, two of three: description 2 names the row's thing or its kind of sound and nothing the row must not be; descriptions 1 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:31:43 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -28.2 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `peanut.head.1`: from `peanut.head.piece1.wav`; the piece starts 0.000 s and is 0.820 s long (the call held 1 whole stretch); brightness 6886 Hz (spectral centroid); loudness -29.9 dB, peak -11.0 dB, turned up 1.6 dB; cut 0.000 to 0.850 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.head.1.ogg` (11131 bytes, decodes to 0.85 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.head.1.mp3` (21908 bytes, decodes to 0.85 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `peanut.head.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.head.piece1.wav` (163244 bytes, sha256 138ea85d8abb82a7); both sets are encoded from it with no filter added
- `peanut.head.2`: from `peanut.head.piece2.wav`; the piece starts 0.000 s and is 0.810 s long (the call held 1 whole stretch); brightness 7219 Hz (spectral centroid); loudness -27.1 dB, peak -7.1 dB, turned down 1.1 dB; cut 0.000 to 0.840 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.head.2.ogg` (13729 bytes, decodes to 0.84 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.head.2.mp3` (21332 bytes, decodes to 0.84 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `peanut.head.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.head.piece2.wav` (161324 bytes, sha256 bd9f1a1af09b7595); both sets are encoded from it with no filter added
- `peanut.head.3`: from `peanut.head.piece3.wav`; the piece starts 0.070 s and is 0.850 s long (the call held 1 whole stretch); brightness 7019 Hz (spectral centroid); loudness -28.2 dB, peak -6.6 dB, not turned up or down; cut 0.060 to 0.950 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.head.3.ogg` (14178 bytes, decodes to 0.89 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.head.3.mp3` (23060 bytes, decodes to 0.89 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `peanut.head.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.head.piece3.wav` (170924 bytes, sha256 801106e2280cfe1b); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
