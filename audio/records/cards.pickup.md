# cards.pickup

- Row: `sound/sounds.json`, `cards.pickup` (group cards, order 2, kind perf, 5 s, takes 1, keep 3)
- Source: the player's or a man's hand. When: five cards picked up and squared into a fan
- Sounds like (the spec, not edited in the build): cards gathered off felt, tapped square and fanned in the fingers
- Must not: shuffling

## Take 1 (Dec 2, 2026, 1:07:43 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Five paper playing cards gathered up from a felt table, squared with a tap and fanned in the hand, repeated a few times with pauses. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 55, charged 55 by the API's character-cost header; running total 2358 of 25000. The account read 98177 before and 98177 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:07:38 GMT; character-cost: 55; content-type: audio/pcm; content-length: 960000
- File kept: `audio/sfx/source/cards.pickup.take1.wav` (960044 bytes, sha256 53002ca05869f3d5); raw 16-bit PCM at 48000 Hz, read as 2 channels (5.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.95 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 5.000 s, 48000 Hz, 2 channels; loudest sample -8.7 dB; true peak -8.4 dB; loudness -38.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 5.000 s against the row's 5 s (off by 0.000 s; allowed 0.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -9.5 dB (must be above -30 dB)
  - FAIL: separate pieces: 1 pieces found at silences of 0.3 s or longer (the row keeps 3): 0.07 to 4.81 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.07 to 4.81 s
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 1, the remake (Dec 2, 2026, 1:07:52 AM MT)

- Why this call: remake of take 1 of 1: failed check, separate pieces
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Five paper playing cards gathered up from a felt table, squared with a tap and fanned in the hand, repeated a few times with pauses. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices. Each one is separate: after each, complete silence for a full second before the next." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Settings: duration_seconds 5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 55, charged 55 by the API's character-cost header; running total 2413 of 25000. The account read 98177 before and 98177 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:07:48 GMT; character-cost: 55; content-type: audio/pcm; content-length: 960000
- File kept: `audio/sfx/source/cards.pickup.take1.remake.wav` (960044 bytes, sha256 fdcee1c474630290); raw 16-bit PCM at 48000 Hz, read as 2 channels (5.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.97 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 5.000 s, 48000 Hz, 2 channels; loudest sample -1.2 dB; true peak -0.7 dB; loudness -30.2 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 5.000 s against the row's 5 s (off by 0.000 s; allowed 0.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.0 dB (must be above -30 dB)
  - FAIL: separate pieces: 2 pieces found at silences of 0.3 s or longer (the row keeps 3): 0.33 to 1.08 s, 1.44 to 4.45 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.33 to 1.08 s; 2: 1.44 to 4.45 s
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Cut again at no cost before the third buy (Dec 2, 2026, 2:22 AM MT; kit/addenda/007, section 3.4)

- No call was made and no credits were spent. The row keeps 3 pieces. Both takes failed "separate pieces" at the kit's numbers: silence 40 dB under the take's peak for 0.3 s or longer between two pieces; a stretch under 0.05 s is not a piece.
- Each take cut again at shorter silences (MEASURED; whole pieces found, each as start + length in seconds):
  - `cards.pickup.take1.wav` (5.00 s), silences of 0.3 s or longer: 1 piece: 0.07 + 4.74
  - `cards.pickup.take1.wav` (5.00 s), silences of 0.2 s or longer: 4 pieces: 0.07 + 1.14, 1.48 + 0.27, 1.97 + 1.35, 3.53 + 1.28
  - `cards.pickup.take1.wav` (5.00 s), silences of 0.15 s or longer: 7 pieces: 0.07 + 0.68, 0.92 + 0.29, 1.48 + 0.27, 1.97 + 1.35, 3.53 + 0.35, 4.04 + 0.33, 4.53 + 0.28
  - `cards.pickup.take1.wav` (5.00 s), silences of 0.1 s or longer: 8 pieces: 0.07 + 0.68, 0.92 + 0.29, 1.48 + 0.27, 1.97 + 0.26, 2.50 + 0.82, 3.53 + 0.35, 4.04 + 0.33, 4.53 + 0.28
  - `cards.pickup.take1.wav` (5.00 s), silences of 0.05 s or longer: 10 pieces: 0.07 + 0.24, 0.46 + 0.29, 1.01 + 0.20, 1.48 + 0.27, 2.09 + 0.14, 2.50 + 0.31, 3.03 + 0.29, 3.53 + 0.35, 4.04 + 0.33, 4.53 + 0.28
  - `cards.pickup.take1.remake.wav` (5.00 s), silences of 0.3 s or longer: 2 pieces: 0.33 + 0.75, 1.44 + 3.01
  - `cards.pickup.take1.remake.wav` (5.00 s), silences of 0.2 s or longer: 9 pieces: 0.33 + 0.26, 0.82 + 0.26, 1.44 + 0.12, 1.83 + 0.25, 2.33 + 0.25, 2.80 + 0.23, 3.28 + 0.17, 3.72 + 0.22, 4.18 + 0.27
  - `cards.pickup.take1.remake.wav` (5.00 s), silences of 0.15 s or longer: 9 pieces: 0.33 + 0.26, 0.82 + 0.26, 1.44 + 0.12, 1.83 + 0.25, 2.33 + 0.25, 2.80 + 0.23, 3.28 + 0.17, 3.72 + 0.22, 4.18 + 0.27
  - `cards.pickup.take1.remake.wav` (5.00 s), silences of 0.1 s or longer: 9 pieces: 0.33 + 0.26, 0.82 + 0.26, 1.44 + 0.12, 1.98 + 0.10, 2.45 + 0.13, 2.92 + 0.11, 3.28 + 0.17, 3.72 + 0.22, 4.31 + 0.14
  - `cards.pickup.take1.remake.wav` (5.00 s), silences of 0.05 s or longer: 9 pieces: 0.43 + 0.16, 0.93 + 0.15, 1.44 + 0.12, 1.98 + 0.10, 2.45 + 0.13, 2.92 + 0.11, 3.38 + 0.07, 3.81 + 0.13, 4.31 + 0.14
- The cause (MEASURED): the service did not make 3 separate events with silence between them. At the kit's 0.3 s the most found in a take is 2 pieces of the 3 the row keeps, and the longest stretch with no silence in it is 4.74 s of sound: the events run into each other, or the take is one long movement.
- A shorter silence does find 3 pieces or more: `cards.pickup.take1.wav` at 0.2 s (4 pieces); `cards.pickup.take1.wav` at 0.15 s (7 pieces); `cards.pickup.take1.wav` at 0.1 s (8 pieces); `cards.pickup.take1.wav` at 0.05 s (10 pieces); `cards.pickup.take1.remake.wav` at 0.2 s (9 pieces); `cards.pickup.take1.remake.wav` at 0.15 s (9 pieces); `cards.pickup.take1.remake.wav` at 0.1 s (9 pieces); `cards.pickup.take1.remake.wav` at 0.05 s (9 pieces). It is not used: `perfGapMinSeconds` is a number of `elevenlabs.checks` and is not the buyer's to change, and stretches parted by less than 0.3 s are not proven to be whole events (nobody in the build can hear). The numbers are here for the manager.
- So the cut at no cost does not mend the row, and the cause is the shape of the take, not the cutting. The third buy is made one event a call (Decision B19; one call for each piece the row keeps, the same words every call, each no longer than the kit's planned price for the row allows), under the 500 credits of section 3.4.
- Listening: UNKNOWN (nobody in the build can hear).

## Piece 1 (Dec 2, 2026, 2:38:12 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Five paper playing cards gathered up from a felt table, squared with a tap and fanned in the hand. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 7808 of 25000. The account read 92557 before and null after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:38:09 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/cards.pickup.piece1.wav` (284204 bytes, sha256 7e3715f8d63d3a06); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.45 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -18.3 dB; true peak -18.2 dB; loudness -40.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -18.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "cards gathered off felt, tapped square and fanned in the fingers". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 1.480 s; the call held 1 whole stretch; loudness -35.1 dB (the RMS of its loudest 0.05 s); brightness 2732 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:38:18 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Five paper playing cards gathered up from a felt table, squared with a tap and fanned in the hand. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 7825 of 25000. The account read 92557 before and null after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:38:16 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/cards.pickup.piece2.wav` (284204 bytes, sha256 ffbc38a8fb7e9854); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.80 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -22.0 dB; true peak -21.8 dB; loudness -44.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -25.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "cards gathered off felt, tapped square and fanned in the fingers". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 1.450 s; the call held 1 whole stretch; loudness -39.4 dB (the RMS of its loudest 0.05 s); brightness 2836 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:38:24 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Five paper playing cards gathered up from a felt table, squared with a tap and fanned in the hand. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 7842 of 25000. The account read 92557 before and null after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:38:23 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/cards.pickup.piece3.wav` (284204 bytes, sha256 751599c53be5070a); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.36 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -17.7 dB; true peak -17.0 dB; loudness -42.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -17.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.010 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "cards gathered off felt, tapped square and fanned in the fingers". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.010 s, length 1.470 s; the call held 1 whole stretch; loudness -36.6 dB (the RMS of its loudest 0.05 s); brightness 2985 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `cards.pickup.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Flipping pages." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Dealing cards" (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Hands clapping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: cards gathered off felt, tapped square and fanned in the fingers. It must not be: shuffling.
- The buyer's reading of the texts side by side: FAILED, two of three: description 2 names the row's thing or its kind of sound and nothing the row must not be; descriptions 1 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cards.pickup.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Shuffling cards." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Shuffling cards." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Shuffling cards" (FAILS, (a) names something the row must not be); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: cards gathered off felt, tapped square and fanned in the fingers. It must not be: shuffling.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name something the row must not be. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cards.pickup.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Shuffling cards." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Shuffling cards." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Shuffling cards." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: cards gathered off felt, tapped square and fanned in the fingers. It must not be: shuffling.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name something the row must not be. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 5:34:11 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -36.6 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `cards.pickup.1`: from `cards.pickup.piece1.wav`; the piece starts 0.000 s and is 1.480 s long (the call held 1 whole stretch); brightness 2732 Hz (spectral centroid); loudness -35.1 dB, peak -18.5 dB, turned down 1.5 dB; cut 0.000 to 1.480 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.pickup.1.ogg` (19651 bytes, decodes to 1.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.pickup.1.mp3` (36884 bytes, decodes to 1.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.pickup.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.pickup.piece1.wav` (284204 bytes, sha256 ef3efbb6617adcce); both sets are encoded from it with no filter added
- `cards.pickup.2`: from `cards.pickup.piece2.wav`; the piece starts 0.000 s and is 1.450 s long (the call held 1 whole stretch); brightness 2836 Hz (spectral centroid); loudness -39.4 dB, peak -25.0 dB, turned up 2.8 dB; cut 0.000 to 1.480 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.pickup.2.ogg` (23445 bytes, decodes to 1.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.pickup.2.mp3` (36884 bytes, decodes to 1.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.pickup.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.pickup.piece2.wav` (284204 bytes, sha256 3a03617a12e63dfe); both sets are encoded from it with no filter added
- `cards.pickup.3`: from `cards.pickup.piece3.wav`; the piece starts 0.010 s and is 1.470 s long (the call held 1 whole stretch); brightness 2985 Hz (spectral centroid); loudness -36.6 dB, peak -17.7 dB, not turned up or down; cut 0.000 to 1.480 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.pickup.3.ogg` (21948 bytes, decodes to 1.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.pickup.3.mp3` (36884 bytes, decodes to 1.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.pickup.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.pickup.piece3.wav` (284204 bytes, sha256 46be0786b15ff85f); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
