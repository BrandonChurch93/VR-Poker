# cards.flip

- Row: `sound/sounds.json`, `cards.flip` (group cards, order 2, kind perf, 5 s, takes 1, keep 4)
- Source: the cards turned over. When: showdown; cards turned face up
- Sounds like (the spec, not edited in the build): a card turned over and laid on felt with a small crisp snap
- Must not: a loud slap on wood

## Take 1 (Dec 2, 2026, 1:07:24 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Paper playing cards turned face up one at a time onto a felt table with a small crisp snap, separate flips. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 55, charged 55 by the API's character-cost header; running total 2248 of 25000. The account read 98177 before and 98177 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:07:20 GMT; character-cost: 55; content-type: audio/pcm; content-length: 960000
- File kept: `audio/sfx/source/cards.flip.take1.wav` (960044 bytes, sha256 ef23c0041a409ff5); raw 16-bit PCM at 48000 Hz, read as 2 channels (5.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.49 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 5.000 s, 48000 Hz, 2 channels; loudest sample -13.6 dB; true peak -13.3 dB; loudness -39.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 5.000 s against the row's 5 s (off by 0.000 s; allowed 0.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -13.9 dB (must be above -30 dB)
  - FAIL: separate pieces: 3 pieces found at silences of 0.3 s or longer (the row keeps 4): 0.00 to 0.16 s, 0.95 to 3.37 s, 4.55 to 5.00 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.00 to 0.16 s; 2: 0.95 to 3.37 s; 3: 4.55 to 5.00 s
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 1, the remake (Dec 2, 2026, 1:07:33 AM MT)

- Why this call: remake of take 1 of 1: failed check, separate pieces
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Paper playing cards turned face up one at a time onto a felt table with a small crisp snap, separate flips. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices. Each one is separate: after each, complete silence for a full second before the next." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Settings: duration_seconds 5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 55, charged 55 by the API's character-cost header; running total 2303 of 25000. The account read 98177 before and 98177 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:07:29 GMT; character-cost: 55; content-type: audio/pcm; content-length: 960000
- File kept: `audio/sfx/source/cards.flip.take1.remake.wav` (960044 bytes, sha256 3efd04f6e8583250); raw 16-bit PCM at 48000 Hz, read as 2 channels (5.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.40 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 5.000 s, 48000 Hz, 2 channels; loudest sample -16.8 dB; true peak -16.6 dB; loudness -42.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 5.000 s against the row's 5 s (off by 0.000 s; allowed 0.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -17.0 dB (must be above -30 dB)
  - FAIL: separate pieces: 1 pieces found at silences of 0.3 s or longer (the row keeps 4): 0.07 to 4.43 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.07 to 4.43 s
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Cut again at no cost before the third buy (Dec 2, 2026, 2:22 AM MT; kit/addenda/007, section 3.4)

- No call was made and no credits were spent. The row keeps 4 pieces. Both takes failed "separate pieces" at the kit's numbers: silence 40 dB under the take's peak for 0.3 s or longer between two pieces; a stretch under 0.05 s is not a piece.
- Each take cut again at shorter silences (MEASURED; whole pieces found, each as start + length in seconds):
  - `cards.flip.take1.wav` (5.00 s), silences of 0.3 s or longer: 3 pieces: 0.00 + 0.16, 0.95 + 2.42, 4.55 + 0.45
  - `cards.flip.take1.wav` (5.00 s), silences of 0.2 s or longer: 3 pieces: 0.00 + 0.16, 0.95 + 2.42, 4.77 + 0.23
  - `cards.flip.take1.wav` (5.00 s), silences of 0.15 s or longer: 3 pieces: 0.00 + 0.16, 0.95 + 2.42, 4.77 + 0.23
  - `cards.flip.take1.wav` (5.00 s), silences of 0.1 s or longer: 3 pieces: 0.00 + 0.16, 0.95 + 2.42, 4.77 + 0.23
  - `cards.flip.take1.wav` (5.00 s), silences of 0.05 s or longer: 5 pieces: 0.00 + 0.16, 0.95 + 0.91, 1.95 + 1.42, 4.77 + 0.07, 4.90 + 0.10
  - `cards.flip.take1.remake.wav` (5.00 s), silences of 0.3 s or longer: 1 piece: 0.07 + 4.36
  - `cards.flip.take1.remake.wav` (5.00 s), silences of 0.2 s or longer: 2 pieces: 0.07 + 3.94, 4.26 + 0.17
  - `cards.flip.take1.remake.wav` (5.00 s), silences of 0.15 s or longer: 4 pieces: 0.30 + 2.79, 3.24 + 0.16, 3.57 + 0.44, 4.26 + 0.17
  - `cards.flip.take1.remake.wav` (5.00 s), silences of 0.1 s or longer: 4 pieces: 0.44 + 2.65, 3.24 + 0.16, 3.57 + 0.44, 4.26 + 0.17
  - `cards.flip.take1.remake.wav` (5.00 s), silences of 0.05 s or longer: 6 pieces: 0.44 + 2.34, 2.96 + 0.06, 3.33 + 0.07, 3.57 + 0.29, 3.91 + 0.10, 4.26 + 0.05
- The cause (MEASURED): the service did not make 4 separate events with silence between them. At the kit's 0.3 s the most found in a take is 3 pieces of the 4 the row keeps, and the longest stretch with no silence in it is 4.36 s of sound: the events run into each other, or the take is one long movement.
- A shorter silence does find 4 pieces or more: `cards.flip.take1.wav` at 0.05 s (5 pieces); `cards.flip.take1.remake.wav` at 0.15 s (4 pieces); `cards.flip.take1.remake.wav` at 0.1 s (4 pieces); `cards.flip.take1.remake.wav` at 0.05 s (6 pieces). It is not used: `perfGapMinSeconds` is a number of `elevenlabs.checks` and is not the buyer's to change, and stretches parted by less than 0.3 s are not proven to be whole events (nobody in the build can hear). The numbers are here for the manager.
- So the cut at no cost does not mend the row, and the cause is the shape of the take, not the cutting. The third buy is made one event a call (Decision B19; one call for each piece the row keeps, the same words every call, each no longer than the kit's planned price for the row allows), under the 500 credits of section 3.4.
- Listening: UNKNOWN (nobody in the build can hear).

## Piece 1 (Dec 2, 2026, 2:37:42 AM MT)

- Why this call: piece 1 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One paper playing card turned face up onto a felt table with a small crisp snap. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 7758 of 25000. The account read 92663 before and 92663 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:37:38 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cards.flip.piece1.wav` (192044 bytes, sha256 f9a18d507a64c49b); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.44 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -18.7 dB; true peak -18.6 dB; loudness -39.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -18.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.050 s for 0.900 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a card turned over and laid on felt with a small crisp snap". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.050 s, length 0.900 s; the call held 1 whole stretch; loudness -35.9 dB (the RMS of its loudest 0.05 s); brightness 3171 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:37:49 AM MT)

- Why this call: piece 2 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One paper playing card turned face up onto a felt table with a small crisp snap. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 7769 of 25000. The account read 92663 before and 92557 after (a drop of 106). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:37:46 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cards.flip.piece2.wav` (192044 bytes, sha256 faa1a84007fa94d5); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.53 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -16.7 dB; true peak -16.3 dB; loudness -40.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -16.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.230 s for 0.640 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a card turned over and laid on felt with a small crisp snap". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.230 s, length 0.640 s; the call held 1 whole stretch; loudness -36.7 dB (the RMS of its loudest 0.05 s); brightness 3180 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:37:57 AM MT)

- Why this call: piece 3 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One paper playing card turned face up onto a felt table with a small crisp snap. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 7780 of 25000. The account read 92557 before and 92557 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:37:53 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cards.flip.piece3.wav` (192044 bytes, sha256 c4602d52a40eaf98); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.41 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -15.1 dB; true peak -14.9 dB; loudness -38.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -15.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.180 s for 0.380 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a card turned over and laid on felt with a small crisp snap". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.180 s, length 0.380 s; the call held 1 whole stretch; loudness -33.8 dB (the RMS of its loudest 0.05 s); brightness 2701 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 4 (Dec 2, 2026, 2:38:04 AM MT)

- Why this call: piece 4 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One paper playing card turned face up onto a felt table with a small crisp snap. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 7791 of 25000. The account read 92557 before and 92557 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:38:00 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cards.flip.piece4.wav` (192044 bytes, sha256 39b564f4ae5d6172); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.34 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -18.0 dB; true peak -18.0 dB; loudness -40.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -18.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.160 s for 0.840 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a card turned over and laid on felt with a small crisp snap". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.160 s, length 0.840 s; the call held 1 whole stretch; loudness -35.2 dB (the RMS of its loudest 0.05 s); brightness 3103 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `cards.flip.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Crumpling paper." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A lighter being struck." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Crumpling paper." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: a card turned over and laid on felt with a small crisp snap. It must not be: a loud slap on wood.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cards.flip.piece4.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Pages flipping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Tearing paper." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Flipping pages of a book." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: a card turned over and laid on felt with a small crisp snap. It must not be: a loud slap on wood.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cards.flip.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("Nothing."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A coin dropping" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
  - 4: "A bell ringing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 5: "Typing on a keyboard." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: a card turned over and laid on felt with a small crisp snap. It must not be: a loud slap on wood.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 3, 4 and 5 name another thing and miss what the row asks for; asks 1, 2 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cards.flip.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("Nothing."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A single chime." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A page turning." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 4: "Pages turning." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: a card turned over and laid on felt with a small crisp snap. It must not be: a loud slap on wood.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 2, 3 and 4 name another thing and miss what the row asks for; ask 1 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:11:14 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -35.9 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `cards.flip.1`: from `cards.flip.piece1.wav`; the piece starts 0.050 s and is 0.900 s long (the call held 1 whole stretch); brightness 3171 Hz (spectral centroid); loudness -35.9 dB, peak -18.9 dB, not turned up or down; cut 0.040 to 0.980 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.flip.1.ogg` (13003 bytes, decodes to 0.94 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.flip.1.mp3` (24212 bytes, decodes to 0.94 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.flip.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.flip.piece1.wav` (180524 bytes, sha256 1284515877d82a97); both sets are encoded from it with no filter added
- `cards.flip.2`: from `cards.flip.piece2.wav`; the piece starts 0.230 s and is 0.640 s long (the call held 1 whole stretch); brightness 3180 Hz (spectral centroid); loudness -36.7 dB, peak -16.9 dB, turned up 0.8 dB; cut 0.220 to 0.900 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.flip.2.ogg` (10122 bytes, decodes to 0.68 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.flip.2.mp3` (17876 bytes, decodes to 0.68 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.flip.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.flip.piece2.wav` (130604 bytes, sha256 43feb0efcb2ff977); both sets are encoded from it with no filter added
- `cards.flip.3`: from `cards.flip.piece3.wav`; the piece starts 0.180 s and is 0.380 s long (the call held 1 whole stretch); brightness 2701 Hz (spectral centroid); loudness -33.8 dB, peak -15.2 dB, turned down 2.1 dB; cut 0.170 to 0.590 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.flip.3.ogg` (6291 bytes, decodes to 0.42 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.flip.3.mp3` (11540 bytes, decodes to 0.42 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.flip.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.flip.piece3.wav` (80684 bytes, sha256 030c6d8396802d11); both sets are encoded from it with no filter added
- `cards.flip.4`: from `cards.flip.piece4.wav`; the piece starts 0.160 s and is 0.840 s long (the call held 1 whole stretch); brightness 3103 Hz (spectral centroid); loudness -35.2 dB, peak -18.1 dB, turned down 0.7 dB; cut 0.150 to 1.000 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.flip.4.ogg` (11307 bytes, decodes to 0.85 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.flip.4.mp3` (21908 bytes, decodes to 0.85 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.flip.4`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.flip.piece4.wav` (163244 bytes, sha256 2bfb577db14cf3ec); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
