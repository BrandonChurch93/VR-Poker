# chair.creak

- Row: `sound/sounds.json`, `chair.creak` (group room, order 2, kind piece, 1 s, takes 4, keep 4)
- Source: the man's chair. When: a man leans back or shifts his weight
- Sounds like (the spec, not edited in the build): an old wooden chair taking a heavy man's weight: a slow creak
- Must not: a door hinge, a haunted house

## Piece 1 (Dec 2, 2026, 2:06:15 AM MT)

- Why this call: piece 1 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "An old wooden chair creaking slowly as a heavy man leans back in it. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5190 of 25000. The account read 95148 before and 95148 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:06:11 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/chair.creak.piece1.wav` (192044 bytes, sha256 249d7075db6bf7ce); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.02 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -5.8 dB; true peak -5.6 dB; loudness -27.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -7.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 6 s; this call asks for 1 s and one event: "an old wooden chair taking a heavy man's weight: a slow creak". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (a slow creak may break into parts; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 0.750 s; the call held 1 whole stretch; loudness -29.0 dB (the RMS of its loudest 0.05 s); brightness 2577 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:06:28 AM MT)

- Why this call: piece 2 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "An old wooden chair creaking slowly as a heavy man leans back in it. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5201 of 25000. The account read 95148 before and 95148 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:06:25 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/chair.creak.piece2.wav` (192044 bytes, sha256 6f0749d72902e45e); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -5.2 dB; true peak -5.2 dB; loudness -23.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -9.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 6 s; this call asks for 1 s and one event: "an old wooden chair taking a heavy man's weight: a slow creak". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (a slow creak may break into parts; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.060 s, length 0.840 s; the call held 1 whole stretch; loudness -27.3 dB (the RMS of its loudest 0.05 s); brightness 2522 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:06:33 AM MT)

- Why this call: piece 3 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "An old wooden chair creaking slowly as a heavy man leans back in it. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5212 of 25000. The account read 95148 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:06:32 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/chair.creak.piece3.wav` (192044 bytes, sha256 28def5ffda926662); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -3.2 dB; true peak -3.2 dB; loudness -25.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -5.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.210 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 6 s; this call asks for 1 s and one event: "an old wooden chair taking a heavy man's weight: a slow creak". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (a slow creak may break into parts; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.020 s, length 0.890 s; the call held 1 whole stretch; loudness -24.7 dB (the RMS of its loudest 0.05 s); brightness 2758 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 4 (Dec 2, 2026, 2:06:40 AM MT)

- Why this call: piece 4 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "An old wooden chair creaking slowly as a heavy man leans back in it. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5223 of 25000. The account read 95148 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:06:38 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/chair.creak.piece4.wav` (192044 bytes, sha256 131d0c2123c224b4); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.97 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -2.9 dB; true peak -2.9 dB; loudness -23.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 6 s; this call asks for 1 s and one event: "an old wooden chair taking a heavy man's weight: a slow creak". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (a slow creak may break into parts; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.030 s, length 0.700 s; the call held 1 whole stretch; loudness -23.1 dB (the RMS of its loudest 0.05 s); brightness 2497 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `chair.creak.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Winding a clock" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A ratchet turning." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Turning a combination lock" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: an old wooden chair taking a heavy man's weight: a slow creak. It must not be: a door hinge, a haunted house.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `chair.creak.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Winding a clock and ticking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Marker squeaking on a whiteboard." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A ratchet turning." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: an old wooden chair taking a heavy man's weight: a slow creak. It must not be: a door hinge, a haunted house.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `chair.creak.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A ratchet wrench clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A ratchet turning." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A ratchet clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: an old wooden chair taking a heavy man's weight: a slow creak. It must not be: a door hinge, a haunted house.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `chair.creak.piece4.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A ratchet clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A ratchet wrench" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 4: "A camera shutter clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: an old wooden chair taking a heavy man's weight: a slow creak. It must not be: a door hinge, a haunted house.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 2, 3 and 4 name another thing and miss what the row asks for; ask 1 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:32:04 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (a slow creak may break into parts; the buyer's reading (it differs from the manager's list, which does not name the row)). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -27.3 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `chair.creak.1`: from `chair.creak.piece1.wav`; the piece starts 0.090 s and is 0.750 s long (the call held 1 whole stretch); brightness 2577 Hz (spectral centroid); loudness -29.0 dB, peak -7.3 dB, turned up 1.7 dB; cut 0.080 to 0.870 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/chair.creak.1.ogg` (17040 bytes, decodes to 0.79 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/chair.creak.1.mp3` (20180 bytes, decodes to 0.79 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `chair.creak.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/chair.creak.piece1.wav` (151724 bytes, sha256 c35b7f387afe03b8); both sets are encoded from it with no filter added
- `chair.creak.2`: from `chair.creak.piece2.wav`; the piece starts 0.060 s and is 0.840 s long (the call held 1 whole stretch); brightness 2522 Hz (spectral centroid); loudness -27.3 dB, peak -9.2 dB, not turned up or down; cut 0.050 to 0.930 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/chair.creak.2.ogg` (18517 bytes, decodes to 0.88 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/chair.creak.2.mp3` (22484 bytes, decodes to 0.88 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `chair.creak.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/chair.creak.piece2.wav` (169004 bytes, sha256 3e8c53e3730b5bcf); both sets are encoded from it with no filter added
- `chair.creak.3`: from `chair.creak.piece3.wav`; the piece starts 0.020 s and is 0.890 s long (the call held 1 whole stretch); brightness 2758 Hz (spectral centroid); loudness -24.7 dB, peak -5.0 dB, turned down 2.6 dB; cut 0.010 to 0.940 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/chair.creak.3.ogg` (19212 bytes, decodes to 0.93 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/chair.creak.3.mp3` (23636 bytes, decodes to 0.93 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `chair.creak.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/chair.creak.piece3.wav` (178604 bytes, sha256 7cd91d7904fe8a38); both sets are encoded from it with no filter added
- `chair.creak.4`: from `chair.creak.piece4.wav`; the piece starts 0.030 s and is 0.700 s long (the call held 1 whole stretch); brightness 2497 Hz (spectral centroid); loudness -23.1 dB, peak -4.2 dB, turned down 4.2 dB; cut 0.020 to 0.760 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/chair.creak.4.ogg` (17863 bytes, decodes to 0.74 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/chair.creak.4.mp3` (19028 bytes, decodes to 0.74 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `chair.creak.4`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/chair.creak.piece4.wav` (142124 bytes, sha256 1805ae279f525c97); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
