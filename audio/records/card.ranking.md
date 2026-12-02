# card.ranking

- Row: `sound/sounds.json`, `card.ranking` (group cards, order 3, kind piece, 1.5 s, takes 2, keep 2)
- Source: the hand-ranking card. When: the worn ranking card picked up or put down
- Sounds like (the spec, not edited in the build): a stiff worn laminated card lifted off felt and laid back
- Must not: paper pages

## Piece 1 (Dec 2, 2026, 2:11:17 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A stiff worn laminated card picked up from a felt table and laid back down. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5649 of 25000. The account read 94705 before and null after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:11:15 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/card.ranking.piece1.wav` (284204 bytes, sha256 9403b44e8e0a5175); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.31 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -2.8 dB; true peak -2.8 dB; loudness -25.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.330 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1.5 s and one event: "a stiff worn laminated card lifted off felt and laid back". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.110 s, length 0.970 s; the call held 2 whole stretches; loudness -22.1 dB (the RMS of its loudest 0.05 s); brightness 4129 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:11:22 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A stiff worn laminated card picked up from a felt table and laid back down. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5666 of 25000. The account read 94705 before and null after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:11:21 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/card.ranking.piece2.wav` (284204 bytes, sha256 6c116b2fc95f6def); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.33 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -4.7 dB; true peak -3.6 dB; loudness -27.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 3 sounding parts; the longest silence between two is 0.040 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1.5 s and one event: "a stiff worn laminated card lifted off felt and laid back". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.150 s, length 0.550 s; the call held 1 whole stretch; loudness -23.9 dB (the RMS of its loudest 0.05 s); brightness 4418 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `card.ranking.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Tearing paper" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Velcro tearing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A ripping sound." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:31 AM MT
- The row asks for: a stiff worn laminated card lifted off felt and laid back. It must not be: paper pages.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `card.ranking.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Striking a match." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Striking a match." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A page turning." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, 3:31 AM MT
- The row asks for: a stiff worn laminated card lifted off felt and laid back. It must not be: paper pages.
- The buyer's reading of the texts side by side: FAILED, two of three: description 3 names something the row must not be; descriptions 1 and 2 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 3:14:30 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -23.9 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `card.ranking.1`: from `card.ranking.piece1.wav`; the piece starts 0.110 s and is 0.970 s long (the call held 2 whole stretches); brightness 4129 Hz (spectral centroid); loudness -22.1 dB, peak -2.9 dB, turned down 1.8 dB; cut 0.100 to 1.110 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/card.ranking.1.ogg` (13410 bytes, decodes to 1.01 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/card.ranking.1.mp3` (25940 bytes, decodes to 1.01 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `card.ranking.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/card.ranking.piece1.wav` (193964 bytes, sha256 e2dac0f54838a6df); both sets are encoded from it with no filter added
- `card.ranking.2`: from `card.ranking.piece2.wav`; the piece starts 0.150 s and is 0.550 s long (the call held 1 whole stretch); brightness 4418 Hz (spectral centroid); loudness -23.9 dB, peak -4.7 dB, not turned up or down; cut 0.140 to 0.730 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/card.ranking.2.ogg` (8535 bytes, decodes to 0.59 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/card.ranking.2.mp3` (15572 bytes, decodes to 0.59 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `card.ranking.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/card.ranking.piece2.wav` (113324 bytes, sha256 5b1fef38c9a798f0); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
