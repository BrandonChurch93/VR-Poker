# hit.slap

- Row: `sound/sounds.json`, `hit.slap` (group hands, order 2, kind piece, 1 s, takes 3, keep 3)
- Source: the man's cheek. When: the player slaps a man
- Sounds like (the spec, not edited in the build): a light open-hand slap on a cheek: quick and flat, more insult than injury
- Must not: a punch, a whip crack, a film fight sound

## Piece 1 (Dec 2, 2026, 2:07:28 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A light open-hand slap on a cheek, quick and flat. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5300 of 25000. The account read 95092 before and 95092 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:07:24 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/hit.slap.piece1.wav` (192044 bytes, sha256 88607b1ebf881139); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.35 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.3 dB; true peak -1.3 dB; loudness -27.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.090 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a light open-hand slap on a cheek: quick and flat, more insult than injury". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.090 s; the call held 1 whole stretch; loudness -23.7 dB (the RMS of its loudest 0.05 s); brightness 2366 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:07:41 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A light open-hand slap on a cheek, quick and flat. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5311 of 25000. The account read 95092 before and 95092 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:07:37 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/hit.slap.piece2.wav` (192044 bytes, sha256 560a5f4f652d3545); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.26 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -0.0 dB; true peak 0.0 dB; loudness -23.6 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -0.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.120 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a light open-hand slap on a cheek: quick and flat, more insult than injury". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.120 s; the call held 1 whole stretch; loudness -20.1 dB (the RMS of its loudest 0.05 s); brightness 3205 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:07:46 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A light open-hand slap on a cheek, quick and flat. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5322 of 25000. The account read 95092 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:07:44 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/hit.slap.piece3.wav` (192044 bytes, sha256 44b657ee71ff57fd); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.31 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -0.1 dB; true peak -0.1 dB; loudness -26.1 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -0.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.110 s for 0.120 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a light open-hand slap on a cheek: quick and flat, more insult than injury". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.110 s, length 0.120 s; the call held 1 whole stretch; loudness -22.5 dB (the RMS of its loudest 0.05 s); brightness 2833 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `hit.slap.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A clapperboard snapping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A clapperboard." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A clapper board shutting." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: a light open-hand slap on a cheek: quick and flat, more insult than injury. It must not be: a punch, a whip crack, a film fight sound.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `hit.slap.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A mechanical click." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A light switch clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A zipper being zipped." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: a light open-hand slap on a cheek: quick and flat, more insult than injury. It must not be: a punch, a whip crack, a film fight sound.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `hit.slap.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Keyboard typing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("Nothing, as no audio file was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:30 AM MT
  - 4: no description came back ("No audio file was provided. Please attach or upload the recording so I can tell you what is heard."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:30 AM MT
  - 5: "A person speaking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:31 AM MT
  - 6: "A camera shutter clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: a light open-hand slap on a cheek: quick and flat, more insult than injury. It must not be: a punch, a whip crack, a film fight sound.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 5 and 6 name another thing and miss what the row asks for; asks 2, 3, 4 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:13:33 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -24.4 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `hit.slap.1`: from `hit.slap.piece1.wav`; the piece starts 0.000 s and is 0.090 s long (the call held 1 whole stretch); brightness 2366 Hz (spectral centroid); loudness -23.7 dB, peak -1.3 dB, turned down 0.7 dB; cut 0.000 to 0.120 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/hit.slap.1.ogg` (2860 bytes, decodes to 0.12 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/hit.slap.1.mp3` (4052 bytes, decodes to 0.12 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `hit.slap.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/hit.slap.piece1.wav` (23084 bytes, sha256 0b05c87ece90fd72); both sets are encoded from it with no filter added
- `hit.slap.2`: from `hit.slap.piece2.wav`; the piece starts 0.000 s and is 0.120 s long (the call held 1 whole stretch); brightness 3205 Hz (spectral centroid); loudness -20.1 dB, peak -0.0 dB, turned down 4.2 dB; cut 0.000 to 0.150 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/hit.slap.2.ogg` (3179 bytes, decodes to 0.15 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/hit.slap.2.mp3` (5204 bytes, decodes to 0.15 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `hit.slap.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/hit.slap.piece2.wav` (28844 bytes, sha256 de56248d96a73282); both sets are encoded from it with no filter added
- `hit.slap.3`: from `hit.slap.piece3.wav`; the piece starts 0.110 s and is 0.120 s long (the call held 1 whole stretch); brightness 2833 Hz (spectral centroid); loudness -22.5 dB, peak -0.2 dB, turned down 1.9 dB; cut 0.100 to 0.260 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/hit.slap.3.ogg` (3804 bytes, decodes to 0.16 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/hit.slap.3.mp3` (5204 bytes, decodes to 0.16 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `hit.slap.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/hit.slap.piece3.wav` (30764 bytes, sha256 5d5e4a6e555141a9); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
