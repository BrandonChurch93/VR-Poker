# bottle.down

- Row: `sound/sounds.json`, `bottle.down` (group drinks, order 3, kind piece, 1.5 s, takes 3, keep 3)
- Source: the whiskey bottle. When: the bottle set down
- Sounds like (the spec, not edited in the build): a full glass liquor bottle set on felt, liquid shifting inside
- Must not: an empty bottle ringing

## Piece 1 (Dec 2, 2026, 2:20:48 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A full glass liquor bottle set down on a felt table with the liquid sloshing slightly inside. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5750 of 25000. The account read 94582 before and 94582 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:20:43 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/bottle.down.piece1.wav` (284204 bytes, sha256 1dc330f3e9caadd1); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -4.5 dB; true peak -4.5 dB; loudness -23.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -6.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.030 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "a full glass liquor bottle set on felt, liquid shifting inside". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 0.330 s; the call held 1 whole stretch; loudness -15.5 dB (the RMS of its loudest 0.05 s); brightness 258 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:20:56 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A full glass liquor bottle set down on a felt table with the liquid sloshing slightly inside. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5767 of 25000. The account read 94582 before and 94582 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:20:52 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/bottle.down.piece2.wav` (284204 bytes, sha256 5fe5f639328aa035); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -1.0 dB; loudness -24.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "a full glass liquor bottle set on felt, liquid shifting inside". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.010 s, length 0.340 s; the call held 1 whole stretch; loudness -13.4 dB (the RMS of its loudest 0.05 s); brightness 274 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:21:04 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A full glass liquor bottle set down on a felt table with the liquid sloshing slightly inside. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5784 of 25000. The account read 94582 before and 94582 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:21:00 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/bottle.down.piece3.wav` (284204 bytes, sha256 49d155690058f76f); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -5.5 dB; true peak -5.5 dB; loudness -25.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -8.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.210 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "a full glass liquor bottle set on felt, liquid shifting inside". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 0.680 s; the call held 1 whole stretch; loudness -20.0 dB (the RMS of its loudest 0.05 s); brightness 329 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `bottle.down.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A lighter being struck." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A ratchet clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A thump followed by a vocalization." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:31 AM MT
- The row asks for: a full glass liquor bottle set on felt, liquid shifting inside. It must not be: an empty bottle ringing.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `bottle.down.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A cup clinking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A glass bottle being placed down." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A hard object being set down." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:31 AM MT
- The row asks for: a full glass liquor bottle set on felt, liquid shifting inside. It must not be: an empty bottle ringing.
- The buyer's reading of the texts side by side: FAILED, two of three: description 2 names the row's thing or its kind of sound and nothing the row must not be; descriptions 1 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `bottle.down.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A glass placed on a table." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A bottle being opened." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A bottle opening" (does not fail); asked Dec 2, 2026, 3:31 AM MT
- The row asks for: a full glass liquor bottle set on felt, liquid shifting inside. It must not be: an empty bottle ringing.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 3:30:57 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -15.5 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `bottle.down.1`: from `bottle.down.piece1.wav`; the piece starts 0.090 s and is 0.330 s long (the call held 1 whole stretch); brightness 258 Hz (spectral centroid); loudness -15.5 dB, peak -6.0 dB, not turned up or down; cut 0.080 to 0.450 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/bottle.down.1.ogg` (7403 bytes, decodes to 0.37 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/bottle.down.1.mp3` (10388 bytes, decodes to 0.37 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `bottle.down.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/bottle.down.piece1.wav` (71084 bytes, sha256 81be289739c3e0d5); both sets are encoded from it with no filter added
- `bottle.down.2`: from `bottle.down.piece2.wav`; the piece starts 0.010 s and is 0.340 s long (the call held 1 whole stretch); brightness 274 Hz (spectral centroid); loudness -13.4 dB, peak -2.4 dB, turned down 2.1 dB; cut 0.000 to 0.380 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/bottle.down.2.ogg` (7095 bytes, decodes to 0.38 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/bottle.down.2.mp3` (10388 bytes, decodes to 0.38 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `bottle.down.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/bottle.down.piece2.wav` (73004 bytes, sha256 86f4cb420b9ab6fb); both sets are encoded from it with no filter added
- `bottle.down.3`: from `bottle.down.piece3.wav`; the piece starts 0.090 s and is 0.680 s long (the call held 1 whole stretch); brightness 329 Hz (spectral centroid); loudness -20.0 dB, peak -8.9 dB, turned up 4.5 dB; cut 0.080 to 0.800 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/bottle.down.3.ogg` (12248 bytes, decodes to 0.72 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/bottle.down.3.mp3` (18452 bytes, decodes to 0.72 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `bottle.down.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/bottle.down.piece3.wav` (138284 bytes, sha256 c2746aad018e888a); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
