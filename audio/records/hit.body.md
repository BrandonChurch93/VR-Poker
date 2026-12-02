# hit.body

- Row: `sound/sounds.json`, `hit.body` (group hands, order 2, kind piece, 1 s, takes 3, keep 3)
- Source: the man it hits. When: a thrown glass, lighter or set of keys bounces off a man
- Sounds like (the spec, not edited in the build): a hard object thumping off a clothed chest
- Must not: a punch, a crunch

## Piece 1 (Dec 2, 2026, 2:08:44 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small hard object thrown against a person's clothed chest, soft thump. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5399 of 25000. The account read 94993 before and 94927 after (a drop of 66). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:08:39 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/hit.body.piece1.wav` (192044 bytes, sha256 2efb97d1bac59e48); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.53 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.7 dB; true peak -1.6 dB; loudness -24.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.310 s for 0.170 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a hard object thumping off a clothed chest". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.310 s, length 0.170 s; the call held 1 whole stretch; loudness -17.7 dB (the RMS of its loudest 0.05 s); brightness 422 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:08:58 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small hard object thrown against a person's clothed chest, soft thump. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5410 of 25000. The account read 94927 before and 94927 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:08:55 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/hit.body.piece2.wav` (192044 bytes, sha256 94519595f0854232); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.35 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -0.0 dB; true peak 0.0 dB; loudness -22.4 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -0.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.220 s for 0.130 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a hard object thumping off a clothed chest". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.220 s, length 0.130 s; the call held 1 whole stretch; loudness -15.7 dB (the RMS of its loudest 0.05 s); brightness 455 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:09:03 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small hard object thrown against a person's clothed chest, soft thump. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5421 of 25000. The account read 94927 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:09:02 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/hit.body.piece3.wav` (192044 bytes, sha256 f90f97821072e4fd); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.47 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -3.5 dB; true peak -3.4 dB; loudness -23.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.160 s for 0.200 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a hard object thumping off a clothed chest". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.160 s, length 0.200 s; the call held 1 whole stretch; loudness -16.9 dB (the RMS of its loudest 0.05 s); brightness 469 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `hit.body.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A zipper being zipped." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A rapid mechanical ticking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A zipper." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: a hard object thumping off a clothed chest. It must not be: a punch, a crunch.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `hit.body.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Water dripping" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A seatbelt clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("No audio was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:30 AM MT
  - 4: "A person hitting a snare drum." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:31 AM MT
- The row asks for: a hard object thumping off a clothed chest. It must not be: a punch, a crunch.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 4 name another thing and miss what the row asks for; ask 3 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `hit.body.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A zipper zipping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("No audio provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A mouse clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:30 AM MT
  - 4: "A book dropping on a table." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: a hard object thumping off a clothed chest. It must not be: a punch, a crunch.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 3 and 4 name another thing and miss what the row asks for; ask 2 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 5:16:24 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -17.7 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `hit.body.1`: from `hit.body.piece1.wav`; the piece starts 0.310 s and is 0.170 s long (the call held 1 whole stretch); brightness 422 Hz (spectral centroid); loudness -17.7 dB, peak -2.0 dB, not turned up or down; cut 0.300 to 0.510 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/hit.body.1.ogg` (3562 bytes, decodes to 0.21 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/hit.body.1.mp3` (6356 bytes, decodes to 0.21 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `hit.body.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/hit.body.piece1.wav` (40364 bytes, sha256 33b1d326536c6178); both sets are encoded from it with no filter added
- `hit.body.2`: from `hit.body.piece2.wav`; the piece starts 0.220 s and is 0.130 s long (the call held 1 whole stretch); brightness 455 Hz (spectral centroid); loudness -15.7 dB, peak -0.0 dB, turned down 2 dB; cut 0.210 to 0.380 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/hit.body.2.ogg` (2960 bytes, decodes to 0.17 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/hit.body.2.mp3` (5780 bytes, decodes to 0.17 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `hit.body.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/hit.body.piece2.wav` (32684 bytes, sha256 d9c410b9ee861760); both sets are encoded from it with no filter added
- `hit.body.3`: from `hit.body.piece3.wav`; the piece starts 0.160 s and is 0.200 s long (the call held 1 whole stretch); brightness 469 Hz (spectral centroid); loudness -16.9 dB, peak -3.5 dB, turned down 0.9 dB; cut 0.150 to 0.390 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/hit.body.3.ogg` (3963 bytes, decodes to 0.24 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/hit.body.3.mp3` (6932 bytes, decodes to 0.24 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `hit.body.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/hit.body.piece3.wav` (46124 bytes, sha256 fe33acb857510aef); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
