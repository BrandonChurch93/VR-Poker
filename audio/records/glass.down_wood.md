# glass.down_wood

- Row: `sound/sounds.json`, `glass.down_wood` (group drinks, order 3, kind piece, 1 s, takes 3, keep 3)
- Source: the glass. When: a tumbler set down on the rail or the side table
- Sounds like (the spec, not edited in the build): the same glass on bare wood: a short knock
- Must not: a slam

## Piece 1 (Dec 2, 2026, 2:11:30 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A heavy-bottomed whiskey tumbler set down on a bare wooden table, short knock. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5677 of 25000. The account read 94705 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:11:27 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/glass.down_wood.piece1.wav` (192044 bytes, sha256 06d4cbe61dd05a29); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.87 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.4 dB; true peak -1.4 dB; loudness -18.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.350 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "the same glass on bare wood: a short knock". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.350 s; the call held 1 whole stretch; loudness -11.7 dB (the RMS of its loudest 0.05 s); brightness 203 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:11:35 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A heavy-bottomed whiskey tumbler set down on a bare wooden table, short knock. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5688 of 25000. The account read 94638 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:11:34 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/glass.down_wood.piece2.wav` (192044 bytes, sha256 a64c054cd4d6992c); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.83 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -0.9 dB; true peak -0.9 dB; loudness -18.1 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -0.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.460 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "the same glass on bare wood: a short knock". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.460 s; the call held 1 whole stretch; loudness -12.0 dB (the RMS of its loudest 0.05 s); brightness 149 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:11:41 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A heavy-bottomed whiskey tumbler set down on a bare wooden table, short knock. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5699 of 25000. The account read 94638 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:11:39 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/glass.down_wood.piece3.wav` (192044 bytes, sha256 1d37ddf94acf4a2b); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.90 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -1.0 dB; loudness -19.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.290 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "the same glass on bare wood: a short knock". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.290 s; the call held 1 whole stretch; loudness -10.8 dB (the RMS of its loudest 0.05 s); brightness 147 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `glass.down_wood.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:31 AM MT
- The row asks for: the same glass on bare wood: a short knock. It must not be: a slam.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `glass.down_wood.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A coin dropping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A glass clink." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A gavel striking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:31 AM MT
- The row asks for: the same glass on bare wood: a short knock. It must not be: a slam.
- The buyer's reading of the texts side by side: FAILED, two of three: description 2 names the row's thing or its kind of sound and nothing the row must not be; descriptions 1 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `glass.down_wood.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A knocking sound." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:31 AM MT
- The row asks for: the same glass on bare wood: a short knock. It must not be: a slam.
- The buyer's reading of the texts side by side: not failed: description 1 names the row's thing or its kind of sound and nothing the row must not be; descriptions 2 and 3 name another thing and miss what the row asks for; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 1:58:32 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -13.2 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `glass.down_wood.1`: from `glass.down_wood.piece1.wav`; the piece starts 0.000 s and is 0.350 s long (the call held 1 whole stretch); brightness 203 Hz (spectral centroid); loudness -11.7 dB, peak -1.5 dB, turned down 1.5 dB; cut 0.000 to 0.380 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/glass.down_wood.1.ogg` (5134 bytes, decodes to 0.38 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/glass.down_wood.1.mp3` (10388 bytes, decodes to 0.38 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `glass.down_wood.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/glass.down_wood.piece1.wav` (73004 bytes, sha256 ce84810cc436ce22); both sets are encoded from it with no filter added
- `glass.down_wood.2`: from `glass.down_wood.piece2.wav`; the piece starts 0.000 s and is 0.460 s long (the call held 1 whole stretch); brightness 149 Hz (spectral centroid); loudness -12.0 dB, peak -0.9 dB, turned down 1.1 dB; cut 0.000 to 0.490 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/glass.down_wood.2.ogg` (6749 bytes, decodes to 0.49 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/glass.down_wood.2.mp3` (13268 bytes, decodes to 0.49 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `glass.down_wood.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/glass.down_wood.piece2.wav` (94124 bytes, sha256 f2dfea38ce8cafca); both sets are encoded from it with no filter added
- `glass.down_wood.3`: from `glass.down_wood.piece3.wav`; the piece starts 0.000 s and is 0.290 s long (the call held 1 whole stretch); brightness 147 Hz (spectral centroid); loudness -10.8 dB, peak -1.2 dB, turned down 2.3 dB; cut 0.000 to 0.320 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/glass.down_wood.3.ogg` (4573 bytes, decodes to 0.32 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/glass.down_wood.3.mp3` (9236 bytes, decodes to 0.32 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `glass.down_wood.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/glass.down_wood.piece3.wav` (61484 bytes, sha256 c3e30009af9e2e5a); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
