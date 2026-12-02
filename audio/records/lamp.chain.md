# lamp.chain

- Row: `sound/sounds.json`, `lamp.chain` (group small, order 2, kind piece, 1.5 s, takes 3, keep 3)
- Source: the lamp chain. When: the lamp chain is pulled
- Sounds like (the spec, not edited in the build): a ball-chain pull switch: the chain rattling, then one firm click
- Must not: a modern wall switch

## Piece 1 (Dec 2, 2026, 2:05:30 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A ball-chain pull switch on a hanging lamp pulled once, chain rattle and one firm click. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5127 of 25000. The account read 95290 before and 95290 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:05:26 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/lamp.chain.piece1.wav` (284204 bytes, sha256 0f1e759ef9f2327a); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -1.1 dB; true peak -0.4 dB; loudness -25.0 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.160 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "a ball-chain pull switch: the chain rattling, then one firm click". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.120 s, length 0.690 s; the call held 1 whole stretch; loudness -20.6 dB (the RMS of its loudest 0.05 s); brightness 4712 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:05:38 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A ball-chain pull switch on a hanging lamp pulled once, chain rattle and one firm click. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5144 of 25000. The account read 95290 before and 95290 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:05:34 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/lamp.chain.piece2.wav` (284204 bytes, sha256 8e4a1e1efb1650dc); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.02 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -1.2 dB; true peak -1.1 dB; loudness -25.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -6.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.120 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "a ball-chain pull switch: the chain rattling, then one firm click". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.020 s, length 0.660 s; the call held 1 whole stretch; loudness -23.0 dB (the RMS of its loudest 0.05 s); brightness 4135 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:05:46 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A ball-chain pull switch on a hanging lamp pulled once, chain rattle and one firm click. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5161 of 25000. The account read 95290 before and 95290 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:05:43 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/lamp.chain.piece3.wav` (284204 bytes, sha256 5be34a3a2157bc7e); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -6.3 dB; true peak -6.3 dB; loudness -27.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -7.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 3 sounding parts; the longest silence between two is 0.230 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "a ball-chain pull switch: the chain rattling, then one firm click". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.100 s, length 0.800 s; the call held 1 whole stretch; loudness -24.8 dB (the RMS of its loudest 0.05 s); brightness 6142 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `lamp.chain.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A door opening." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A door opening." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A door unlocking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: a ball-chain pull switch: the chain rattling, then one firm click. It must not be: a modern wall switch.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `lamp.chain.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A knife chopping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Chopping food" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A knife slicing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: a ball-chain pull switch: the chain rattling, then one firm click. It must not be: a modern wall switch.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `lamp.chain.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A door unlocking and opening." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A door unlocking and opening." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A seatbelt being buckled." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: a ball-chain pull switch: the chain rattling, then one firm click. It must not be: a modern wall switch.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 5:15:54 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -23.0 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `lamp.chain.1`: from `lamp.chain.piece1.wav`; the piece starts 0.120 s and is 0.690 s long (the call held 1 whole stretch); brightness 4712 Hz (spectral centroid); loudness -20.6 dB, peak -3.3 dB, turned down 2.4 dB; cut 0.110 to 0.840 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/lamp.chain.1.ogg` (12160 bytes, decodes to 0.73 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/lamp.chain.1.mp3` (19028 bytes, decodes to 0.73 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `lamp.chain.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/lamp.chain.piece1.wav` (140204 bytes, sha256 679fb157de491a25); both sets are encoded from it with no filter added
- `lamp.chain.2`: from `lamp.chain.piece2.wav`; the piece starts 0.020 s and is 0.660 s long (the call held 1 whole stretch); brightness 4135 Hz (spectral centroid); loudness -23.0 dB, peak -6.6 dB, not turned up or down; cut 0.010 to 0.710 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/lamp.chain.2.ogg` (13079 bytes, decodes to 0.7 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/lamp.chain.2.mp3` (18452 bytes, decodes to 0.7 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `lamp.chain.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/lamp.chain.piece2.wav` (134444 bytes, sha256 91a9da1b01b946ff); both sets are encoded from it with no filter added
- `lamp.chain.3`: from `lamp.chain.piece3.wav`; the piece starts 0.100 s and is 0.800 s long (the call held 1 whole stretch); brightness 6142 Hz (spectral centroid); loudness -24.8 dB, peak -7.8 dB, turned up 1.8 dB; cut 0.090 to 0.930 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/lamp.chain.3.ogg` (14721 bytes, decodes to 0.84 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/lamp.chain.3.mp3` (21332 bytes, decodes to 0.84 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `lamp.chain.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/lamp.chain.piece3.wav` (161324 bytes, sha256 de832d36472b6345); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
