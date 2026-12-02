# lighter.strike

- Row: `sound/sounds.json`, `lighter.strike` (group fire, order 2, kind piece, 1 s, takes 3, keep 3)
- Source: the lighter. When: the wheel is struck and the flame catches
- Sounds like (the spec, not edited in the build): a flint wheel rasping once and a small flame catching
- Must not: a gas stove igniter, a match

## Piece 1 (Dec 2, 2026, 1:54:43 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A flint wheel on a brass petrol lighter struck once and the flame catching with a soft puff. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4842 of 25000. The account read 95572 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:54:40 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/lighter.strike.piece1.wav` (192044 bytes, sha256 006e919d4495119f); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.82 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -2.5 dB; true peak -2.4 dB; loudness -27.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.620 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a flint wheel rasping once and a small flame catching". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.030 s, length 0.780 s; the call held 2 whole stretches; loudness -22.6 dB (the RMS of its loudest 0.05 s); brightness 6179 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 1:54:48 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A flint wheel on a brass petrol lighter struck once and the flame catching with a soft puff. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4853 of 25000. The account read 95473 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:54:46 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/lighter.strike.piece2.wav` (192044 bytes, sha256 8009542c29c39915); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.32 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -5.1 dB; true peak -4.6 dB; loudness -24.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -5.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.500 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a flint wheel rasping once and a small flame catching". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.190 s, length 0.130 s; the call held 1 whole stretch; loudness -21.9 dB (the RMS of its loudest 0.05 s); brightness 7194 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 1:54:55 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A flint wheel on a brass petrol lighter struck once and the flame catching with a soft puff. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4864 of 25000. The account read 95473 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:54:53 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/lighter.strike.piece3.wav` (192044 bytes, sha256 456989ec210c6b06); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.30 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -5.3 dB; true peak -5.2 dB; loudness -26.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -5.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.390 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a flint wheel rasping once and a small flame catching". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.110 s, length 0.120 s; the call held 1 whole stretch; loudness -23.5 dB (the RMS of its loudest 0.05 s); brightness 6736 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `lighter.strike.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A match being struck." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A lighter striking." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Opening a soda can." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: a flint wheel rasping once and a small flame catching. It must not be: a gas stove igniter, a match.
- The buyer's reading of the texts side by side: FAILED, two of three: description 2 names the row's thing or its kind of sound and nothing the row must not be; description 1 names something the row must not be; description 3 names another thing and misses what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `lighter.strike.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Finger snapping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("No audio was provided for me to listen to."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A man speaking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
  - 4: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:28 AM MT
  - 5: "Rhythmic squeaking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: a flint wheel rasping once and a small flame catching. It must not be: a gas stove igniter, a match.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 3 and 5 name another thing and miss what the row asks for; asks 2, 4 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `lighter.strike.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("No audio file was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A lighter igniting." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A zipper." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 4: "Scissors snipping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: a flint wheel rasping once and a small flame catching. It must not be: a gas stove igniter, a match.
- The buyer's reading of the texts side by side: not failed: description 2 names the row's thing or its kind of sound and nothing the row must not be; descriptions 3 and 4 name another thing and miss what the row asks for; ask 1 came back with no description and is written not run; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:47:22 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -22.6 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `lighter.strike.1`: from `lighter.strike.piece1.wav`; the piece starts 0.030 s and is 0.780 s long (the call held 2 whole stretches); brightness 6179 Hz (spectral centroid); loudness -22.6 dB, peak -3.6 dB, not turned up or down; cut 0.020 to 0.840 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/lighter.strike.1.ogg` (14378 bytes, decodes to 0.82 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/lighter.strike.1.mp3` (21332 bytes, decodes to 0.82 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)). LISTEN TO FIRST at Review stop 2 (a number of the piece stands out; that buys no remake): its length 0.78 s against the row's middle 0.13 s
- `lighter.strike.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/lighter.strike.piece1.wav` (157484 bytes, sha256 1149617015a43a4c); both sets are encoded from it with no filter added
- `lighter.strike.2`: from `lighter.strike.piece2.wav`; the piece starts 0.190 s and is 0.130 s long (the call held 1 whole stretch); brightness 7194 Hz (spectral centroid); loudness -21.9 dB, peak -5.4 dB, turned down 0.7 dB; cut 0.180 to 0.350 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/lighter.strike.2.ogg` (3917 bytes, decodes to 0.17 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/lighter.strike.2.mp3` (5780 bytes, decodes to 0.17 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `lighter.strike.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/lighter.strike.piece2.wav` (32684 bytes, sha256 00c900010fc73b51); both sets are encoded from it with no filter added
- `lighter.strike.3`: from `lighter.strike.piece3.wav`; the piece starts 0.110 s and is 0.120 s long (the call held 1 whole stretch); brightness 6736 Hz (spectral centroid); loudness -23.5 dB, peak -5.6 dB, turned up 0.8 dB; cut 0.100 to 0.260 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/lighter.strike.3.ogg` (4063 bytes, decodes to 0.16 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/lighter.strike.3.mp3` (5204 bytes, decodes to 0.16 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `lighter.strike.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/lighter.strike.piece3.wav` (30764 bytes, sha256 ecbaacc074ba4913); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
