# peanut.bowl

- Row: `sound/sounds.json`, `peanut.bowl` (group small, order 3, kind piece, 1 s, takes 3, keep 3)
- Source: the bowl. When: fingers in the peanut bowl
- Sounds like (the spec, not edited in the build): fingers stirring unshelled peanuts in a small wooden bowl
- Must not: marbles, gravel

## Piece 1 (Dec 2, 2026, 2:22:50 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Fingers digging through unshelled roasted peanuts in a small wooden bowl, one short rustle. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5939 of 25000. The account read 94409 before and 94409 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:22:47 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.bowl.piece1.wav` (192044 bytes, sha256 1b7ec2b56f39cf61); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.47 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -18.8 dB; true peak -18.1 dB; loudness -38.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -19.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 3 sounding parts; the longest silence between two is 0.020 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "fingers stirring unshelled peanuts in a small wooden bowl". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (fingers stirring: several rustles; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 1.000 s; the call held 1 whole stretch; loudness -34.3 dB (the RMS of its loudest 0.05 s); brightness 4472 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:23:04 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Fingers digging through unshelled roasted peanuts in a small wooden bowl, one short rustle. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5950 of 25000. The account read 94409 before and 94409 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:23:00 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.bowl.piece2.wav` (192044 bytes, sha256 4a895834c0d33522); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -17.6 dB; true peak -17.6 dB; loudness -35.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -20.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.050 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "fingers stirring unshelled peanuts in a small wooden bowl". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (fingers stirring: several rustles; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 1.000 s; the call held 1 whole stretch; loudness -32.8 dB (the RMS of its loudest 0.05 s); brightness 5430 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:23:17 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Fingers digging through unshelled roasted peanuts in a small wooden bowl, one short rustle. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5961 of 25000. The account read 94409 before and 94409 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:23:14 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.bowl.piece3.wav` (192044 bytes, sha256 f10ec62a3f203341); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -21.6 dB; true peak -20.7 dB; loudness -39.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -24.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "fingers stirring unshelled peanuts in a small wooden bowl". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (fingers stirring: several rustles; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 1.000 s; the call held 1 whole stretch; loudness -38.1 dB (the RMS of its loudest 0.05 s); brightness 5953 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `peanut.bowl.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A coin dropping and rolling." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A ratchet clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A sword being unsheathed." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:32 AM MT
- The row asks for: fingers stirring unshelled peanuts in a small wooden bowl. It must not be: marbles, gravel.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `peanut.bowl.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A lighter being struck" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Coins jingling" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Crumpling paper." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:32 AM MT
- The row asks for: fingers stirring unshelled peanuts in a small wooden bowl. It must not be: marbles, gravel.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `peanut.bowl.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Shaking a pill bottle." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Dice rolling." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Coins jingling" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:32 AM MT
- The row asks for: fingers stirring unshelled peanuts in a small wooden bowl. It must not be: marbles, gravel.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 4:04:18 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (fingers stirring: several rustles; the buyer's reading (it differs from the manager's list, which does not name the row)). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -34.3 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `peanut.bowl.1`: from `peanut.bowl.piece1.wav`; the piece starts 0.000 s and is 1.000 s long (the call held 1 whole stretch); brightness 4472 Hz (spectral centroid); loudness -34.3 dB, peak -19.0 dB, not turned up or down; cut 0.000 to 1.000 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.bowl.1.ogg` (13478 bytes, decodes to 1 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.bowl.1.mp3` (25364 bytes, decodes to 1 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `peanut.bowl.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.bowl.piece1.wav` (192044 bytes, sha256 cd6f9fb364dd9464); both sets are encoded from it with no filter added
- `peanut.bowl.2`: from `peanut.bowl.piece2.wav`; the piece starts 0.000 s and is 1.000 s long (the call held 1 whole stretch); brightness 5430 Hz (spectral centroid); loudness -32.8 dB, peak -20.1 dB, turned down 1.4 dB; cut 0.000 to 1.000 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.bowl.2.ogg` (15018 bytes, decodes to 1 s; READ BACK FROM DISK NOT PASSED: FAIL: the shipped file sounds where its source does: the loudest sample on disk is -21.7 dB against -22.2 dB in the source (allowed 3 dB under); read in 10 parts, the part that lost most is 8.4 dB under its source (allowed 6 dB); SILENT OR TOO QUIET where the source is not: 0.60 to 0.70 s: -57.9 dB on disk against -49.5 dB in the source; 0.80 to 0.90 s: -61.0 dB on disk against -54.1 dB in the source); `public/audio/mp3/sfx/peanut.bowl.2.mp3` (25364 bytes, decodes to 1 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)). LISTEN TO FIRST at Review stop 2 (a number of the piece stands out; that buys no remake): its loudest sample is in its first 0.005 s, inside the fade in: the sound may begin with the call's file; the read-back of its opus file from disk did not pass (FAIL: the shipped file sounds where its source does: the loudest sample on disk is -21.7 dB against -22.2 dB in the source (allowed 3 dB under); read in 10 parts, the part that lost most is 8.4 dB under its source (allowed 6 dB); SILENT OR TOO QUIET where the source is not: 0.60 to 0.70 s: -57.9 dB on disk against -49.5 dB in the source; 0.80 to 0.90 s: -61.0 dB on disk against -54.1 dB in the sou); the take itself passed the kit's machine checks
- `peanut.bowl.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.bowl.piece2.wav` (192044 bytes, sha256 691d286ede6bb0b3); both sets are encoded from it with no filter added
- `peanut.bowl.3`: from `peanut.bowl.piece3.wav`; the piece starts 0.000 s and is 1.000 s long (the call held 1 whole stretch); brightness 5953 Hz (spectral centroid); loudness -38.1 dB, peak -24.8 dB, turned up 3.8 dB; cut 0.000 to 1.000 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.bowl.3.ogg` (14301 bytes, decodes to 1 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.bowl.3.mp3` (25364 bytes, decodes to 1 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `peanut.bowl.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.bowl.piece3.wav` (192044 bytes, sha256 27d45ccccd79cd82); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
