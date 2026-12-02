# drop.metal_floor

- Row: `sound/sounds.json`, `drop.metal_floor` (group room, order 2, kind piece, 1 s, takes 3, keep 3)
- Source: where it lands. When: the lighter, or another small metal thing, hits the floor
- Sounds like (the spec, not edited in the build): a small brass object hitting a wood floor and skidding
- Must not: a coin spinning

## Piece 1 (Dec 2, 2026, 2:07:07 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small heavy brass object dropped onto a wooden floor, a knock and a short skid. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5267 of 25000. The account read 95092 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:07:05 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/drop.metal_floor.piece1.wav` (192044 bytes, sha256 e5c43eeb52479111); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.96 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.1 dB; true peak -1.1 dB; loudness -24.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 3 sounding parts; the longest silence between two is 0.020 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a small brass object hitting a wood floor and skidding". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.010 s, length 0.470 s; the call held 1 whole stretch; loudness -16.4 dB (the RMS of its loudest 0.05 s); brightness 769 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:07:13 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small heavy brass object dropped onto a wooden floor, a knock and a short skid. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5278 of 25000. The account read 95092 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:07:10 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/drop.metal_floor.piece2.wav` (192044 bytes, sha256 89d6ae2b209b905a); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.03 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.1 dB; true peak -1.0 dB; loudness -24.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.050 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a small brass object hitting a wood floor and skidding". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 0.610 s; the call held 1 whole stretch; loudness -16.7 dB (the RMS of its loudest 0.05 s); brightness 610 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:07:19 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small heavy brass object dropped onto a wooden floor, a knock and a short skid. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5289 of 25000. The account read 95092 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:07:17 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/drop.metal_floor.piece3.wav` (192044 bytes, sha256 1dd0a0ec33d65f31); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.1 dB; true peak -1.1 dB; loudness -22.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.010 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a small brass object hitting a wood floor and skidding". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 0.640 s; the call held 1 whole stretch; loudness -15.9 dB (the RMS of its loudest 0.05 s); brightness 601 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `drop.metal_floor.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Rolling dice" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Rolling dice." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A coin dropping and spinning to a stop." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: a small brass object hitting a wood floor and skidding. It must not be: a coin spinning.
- The buyer's reading of the texts side by side: FAILED, two of three: description 3 names something the row must not be; descriptions 1 and 2 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `drop.metal_floor.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A coin dropping and spinning" (FAILS, (a) names something the row must not be); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Dice rolling" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: a small brass object hitting a wood floor and skidding. It must not be: a coin spinning.
- The buyer's reading of the texts side by side: FAILED, two of three: description 2 names something the row must not be; descriptions 1 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `drop.metal_floor.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Knocking." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: a small brass object hitting a wood floor and skidding. It must not be: a coin spinning.
- The buyer's reading of the texts side by side: FAILED, two of three: description 2 names the row's thing or its kind of sound and nothing the row must not be; descriptions 1 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:32:23 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -17.1 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `drop.metal_floor.1`: from `drop.metal_floor.piece1.wav`; the piece starts 0.010 s and is 0.470 s long (the call held 1 whole stretch); brightness 769 Hz (spectral centroid); loudness -16.4 dB, peak -1.4 dB, turned down 0.6 dB; cut 0.000 to 0.510 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/drop.metal_floor.1.ogg` (9326 bytes, decodes to 0.51 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/drop.metal_floor.1.mp3` (13844 bytes, decodes to 0.51 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `drop.metal_floor.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/drop.metal_floor.piece1.wav` (97964 bytes, sha256 ce36f541da19c1f0); both sets are encoded from it with no filter added
- `drop.metal_floor.2`: from `drop.metal_floor.piece2.wav`; the piece starts 0.000 s and is 0.610 s long (the call held 1 whole stretch); brightness 610 Hz (spectral centroid); loudness -16.7 dB, peak -1.7 dB, turned down 0.4 dB; cut 0.000 to 0.640 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/drop.metal_floor.2.ogg` (10934 bytes, decodes to 0.64 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/drop.metal_floor.2.mp3` (16724 bytes, decodes to 0.64 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `drop.metal_floor.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/drop.metal_floor.piece2.wav` (122924 bytes, sha256 e3200a5a865508fc); both sets are encoded from it with no filter added
- `drop.metal_floor.3`: from `drop.metal_floor.piece3.wav`; the piece starts 0.000 s and is 0.640 s long (the call held 1 whole stretch); brightness 601 Hz (spectral centroid); loudness -15.9 dB, peak -2.0 dB, turned down 1.1 dB; cut 0.000 to 0.670 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/drop.metal_floor.3.ogg` (12544 bytes, decodes to 0.67 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/drop.metal_floor.3.mp3` (17300 bytes, decodes to 0.67 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `drop.metal_floor.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/drop.metal_floor.piece3.wav` (128684 bytes, sha256 ca86a7597eb26dad); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
