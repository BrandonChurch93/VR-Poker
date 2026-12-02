# peanut.crack

- Row: `sound/sounds.json`, `peanut.crack` (group small, order 2, kind piece, 1 s, takes 4, keep 4)
- Source: the peanut in the fingers. When: a shell is cracked
- Sounds like (the spec, not edited in the build): a dry roasted peanut shell cracked between thumb and finger
- Must not: a walnut, a bone

## Piece 1 (Dec 2, 2026, 2:03:50 AM MT)

- Why this call: piece 1 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A dry roasted peanut shell cracked open between the fingers. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4959 of 25000. The account read 95367 before and 95367 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:03:41 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.crack.piece1.wav` (192044 bytes, sha256 6f7ae449f7424181); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.83 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -0.6 dB; loudness -24.6 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.020 s for 0.750 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a dry roasted peanut shell cracked between thumb and finger". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.020 s, length 0.750 s; the call held 1 whole stretch; loudness -23.9 dB (the RMS of its loudest 0.05 s); brightness 7685 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:03:58 AM MT)

- Why this call: piece 2 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A dry roasted peanut shell cracked open between the fingers. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4970 of 25000. The account read 95367 before and 95367 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:03:54 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.crack.piece2.wav` (192044 bytes, sha256 d6f739d7d7aee2df); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.2 dB; true peak -1.2 dB; loudness -25.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.070 s for 0.790 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a dry roasted peanut shell cracked between thumb and finger". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.070 s, length 0.790 s; the call held 1 whole stretch; loudness -24.1 dB (the RMS of its loudest 0.05 s); brightness 6373 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:04:05 AM MT)

- Why this call: piece 3 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A dry roasted peanut shell cracked open between the fingers. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4981 of 25000. The account read 95367 before and 95367 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:04:02 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.crack.piece3.wav` (192044 bytes, sha256 b1fbad717e6f2cb8); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -5.1 dB; true peak -4.7 dB; loudness -24.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -8.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.110 s for 0.720 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a dry roasted peanut shell cracked between thumb and finger". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.110 s, length 0.720 s; the call held 1 whole stretch; loudness -25.8 dB (the RMS of its loudest 0.05 s); brightness 6948 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 4 (Dec 2, 2026, 2:04:14 AM MT)

- Why this call: piece 4 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A dry roasted peanut shell cracked open between the fingers. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4992 of 25000. The account read 95367 before and 95367 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:04:11 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.crack.piece4.wav` (192044 bytes, sha256 7f8230a8fd671833); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.94 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -0.5 dB; loudness -24.3 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.810 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a dry roasted peanut shell cracked between thumb and finger". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.810 s; the call held 1 whole stretch; loudness -23.8 dB (the RMS of its loudest 0.05 s); brightness 6394 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `peanut.crack.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Opening a soda can" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Opening a can." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A soda can opening." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: a dry roasted peanut shell cracked between thumb and finger. It must not be: a walnut, a bone.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `peanut.crack.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Opening a can and pouring liquid." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Opening a soda can." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A can opening." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: a dry roasted peanut shell cracked between thumb and finger. It must not be: a walnut, a bone.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `peanut.crack.piece4.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Opening a soda can." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Opening a beverage can." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Opening a beverage can." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: a dry roasted peanut shell cracked between thumb and finger. It must not be: a walnut, a bone.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `peanut.crack.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Opening a can and pouring liquid." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Opening a soda can." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A lighter clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: a dry roasted peanut shell cracked between thumb and finger. It must not be: a walnut, a bone.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 4:04:16 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -24.1 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `peanut.crack.1`: from `peanut.crack.piece1.wav`; the piece starts 0.020 s and is 0.750 s long (the call held 1 whole stretch); brightness 7685 Hz (spectral centroid); loudness -23.9 dB, peak -4.0 dB, turned down 0.2 dB; cut 0.010 to 0.800 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.crack.1.ogg` (17409 bytes, decodes to 0.79 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.crack.1.mp3` (20180 bytes, decodes to 0.79 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `peanut.crack.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.crack.piece1.wav` (151724 bytes, sha256 8e16be447f20b25e); both sets are encoded from it with no filter added
- `peanut.crack.2`: from `peanut.crack.piece2.wav`; the piece starts 0.070 s and is 0.790 s long (the call held 1 whole stretch); brightness 6373 Hz (spectral centroid); loudness -24.1 dB, peak -4.4 dB, not turned up or down; cut 0.060 to 0.890 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.crack.2.ogg` (18844 bytes, decodes to 0.83 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.crack.2.mp3` (21332 bytes, decodes to 0.83 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `peanut.crack.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.crack.piece2.wav` (159404 bytes, sha256 12eebc619bbbeb1f); both sets are encoded from it with no filter added
- `peanut.crack.3`: from `peanut.crack.piece3.wav`; the piece starts 0.110 s and is 0.720 s long (the call held 1 whole stretch); brightness 6948 Hz (spectral centroid); loudness -25.8 dB, peak -8.1 dB, turned up 1.6 dB; cut 0.100 to 0.860 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.crack.3.ogg` (18414 bytes, decodes to 0.76 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.crack.3.mp3` (19604 bytes, decodes to 0.76 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `peanut.crack.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.crack.piece3.wav` (145964 bytes, sha256 b3f908033ab02242); both sets are encoded from it with no filter added
- `peanut.crack.4`: from `peanut.crack.piece4.wav`; the piece starts 0.000 s and is 0.810 s long (the call held 1 whole stretch); brightness 6394 Hz (spectral centroid); loudness -23.8 dB, peak -2.2 dB, turned down 0.3 dB; cut 0.000 to 0.840 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.crack.4.ogg` (19875 bytes, decodes to 0.84 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.crack.4.mp3` (21332 bytes, decodes to 0.84 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `peanut.crack.4`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.crack.piece4.wav` (161324 bytes, sha256 477122b7c8c29d19); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
