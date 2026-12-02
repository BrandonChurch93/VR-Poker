# peanut.land

- Row: `sound/sounds.json`, `peanut.land` (group small, order 3, kind piece, 1 s, takes 3, keep 3)
- Source: where it lands. When: a peanut lands on the felt or the floor
- Sounds like (the spec, not edited in the build): a peanut landing on felt, and one skittering across a wood floor
- Must not: hail

## Piece 1 (Dec 2, 2026, 2:24:37 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single unshelled peanut dropped onto a felt table, one tiny soft tap. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6060 of 25000. The account read 94266 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:24:34 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.land.piece1.wav` (192044 bytes, sha256 179c9624e6f0deb3); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.96 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.3 dB; true peak -0.8 dB; loudness -26.1 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.070 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a peanut landing on felt". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: two events (`sounds_like` names two different events: a peanut landing on felt; a peanut skittering across a wood floor; the manager (M15)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.110 s, length 0.660 s; the call held 1 whole stretch; loudness -23.6 dB (the RMS of its loudest 0.05 s); brightness 4360 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:24:42 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single unshelled peanut dropped onto a felt table, one tiny soft tap. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6071 of 25000. The account read 94266 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:24:40 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.land.piece2.wav` (192044 bytes, sha256 d4cdc589e205e7e1); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -5.5 dB; true peak -5.0 dB; loudness -31.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -8.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.100 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a peanut landing on felt". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: two events (`sounds_like` names two different events: a peanut landing on felt; a peanut skittering across a wood floor; the manager (M15)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.110 s, length 0.590 s; the call held 1 whole stretch; loudness -29.0 dB (the RMS of its loudest 0.05 s); brightness 3877 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:24:49 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single unshelled peanut skittering a short way across a wooden floor and stopping. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6082 of 25000. The account read 94266 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:24:47 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.land.piece3.wav` (192044 bytes, sha256 057608cf90437fa6); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.93 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -15.0 dB; true peak -14.6 dB; loudness -29.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -18.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a peanut skittering across a wood floor". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: two events (`sounds_like` names two different events: a peanut landing on felt; a peanut skittering across a wood floor; the manager (M15)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.080 s, length 0.850 s; the call held 1 whole stretch; loudness -32.9 dB (the RMS of its loudest 0.05 s); brightness 7006 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `peanut.land.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A die rolling" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A coin dropping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:32 AM MT
- The row asks for: a peanut landing on felt, and one skittering across a wood floor. It must not be: hail.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `peanut.land.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Scissors snipping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A zipper zipping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A maraca being shaken." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:32 AM MT
- The row asks for: a peanut landing on felt, and one skittering across a wood floor. It must not be: hail.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `peanut.land.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A coin spinning." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A coin dropping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 4: "A coin flipping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:32 AM MT
- The row asks for: a peanut landing on felt, and one skittering across a wood floor. It must not be: hail.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 2, 3 and 4 name another thing and miss what the row asks for; ask 1 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 5:15:47 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: two events (`sounds_like` names two different events: a peanut landing on felt; a peanut skittering across a wood floor; the manager (M15)). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -29.0 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `peanut.land.1`: from `peanut.land.piece1.wav`; the piece starts 0.110 s and is 0.660 s long (the call held 1 whole stretch); brightness 4360 Hz (spectral centroid); loudness -23.6 dB, peak -4.4 dB, turned down 5.4 dB; cut 0.100 to 0.800 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.land.1.ogg` (15108 bytes, decodes to 0.7 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.land.1.mp3` (18452 bytes, decodes to 0.7 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `peanut.land.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.land.piece1.wav` (134444 bytes, sha256 3d47cc9a994555b8); both sets are encoded from it with no filter added
- `peanut.land.2`: from `peanut.land.piece2.wav`; the piece starts 0.110 s and is 0.590 s long (the call held 1 whole stretch); brightness 3877 Hz (spectral centroid); loudness -29.0 dB, peak -8.6 dB, not turned up or down; cut 0.100 to 0.730 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.land.2.ogg` (13729 bytes, decodes to 0.63 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.land.2.mp3` (16724 bytes, decodes to 0.63 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `peanut.land.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.land.piece2.wav` (121004 bytes, sha256 9f50578aaf9c7cc7); both sets are encoded from it with no filter added
- `peanut.land.3`: from `peanut.land.piece3.wav`; the piece starts 0.080 s and is 0.850 s long (the call held 1 whole stretch); brightness 7006 Hz (spectral centroid); loudness -32.9 dB, peak -18.7 dB, turned up 3.9 dB; cut 0.070 to 0.960 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.land.3.ogg` (15408 bytes, decodes to 0.89 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.land.3.mp3` (23060 bytes, decodes to 0.89 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `peanut.land.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.land.piece3.wav` (170924 bytes, sha256 93e617674482e055); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
