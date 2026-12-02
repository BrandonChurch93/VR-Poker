# cards.slide

- Row: `sound/sounds.json`, `cards.slide` (group cards, order 2, kind perf, 5 s, takes 1, keep 4)
- Source: the card under the player's fingertips. When: the player slides unwanted cards forward to swap them
- Sounds like (the spec, not edited in the build): one or two cards pushed slowly across felt by fingertips
- Must not: a fast swipe

## Take 1 (Dec 2, 2026, 1:08:02 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One playing card pushed slowly across a felt table with a fingertip, several separate short slides. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 55, charged 55 by the API's character-cost header; running total 2468 of 25000. The account read 97902 before and 97902 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:07:57 GMT; character-cost: 55; content-type: audio/pcm; content-length: 960000
- File kept: `audio/sfx/source/cards.slide.take1.wav` (960044 bytes, sha256 9e3593ba99e44a0d); raw 16-bit PCM at 48000 Hz, read as 2 channels (5.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 5.000 s, 48000 Hz, 2 channels; loudest sample -16.2 dB; true peak -16.1 dB; loudness -38.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 5.000 s against the row's 5 s (off by 0.000 s; allowed 0.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -19.2 dB (must be above -30 dB)
  - FAIL: separate pieces: 1 pieces found at silences of 0.3 s or longer (the row keeps 4): 0.23 to 4.62 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.23 to 4.62 s
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 1, the remake (Dec 2, 2026, 1:08:12 AM MT)

- Why this call: remake of take 1 of 1: failed check, separate pieces
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One playing card pushed slowly across a felt table with a fingertip, several separate short slides. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices. Each one is separate: after each, complete silence for a full second before the next." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Settings: duration_seconds 5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 55, charged 55 by the API's character-cost header; running total 2523 of 25000. The account read 97902 before and 97902 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:08:08 GMT; character-cost: 55; content-type: audio/pcm; content-length: 960000
- File kept: `audio/sfx/source/cards.slide.take1.remake.wav` (960044 bytes, sha256 c5e4c498a77bb369); raw 16-bit PCM at 48000 Hz, read as 2 channels (5.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 5.000 s, 48000 Hz, 2 channels; loudest sample -2.0 dB; true peak -2.0 dB; loudness -29.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 5.000 s against the row's 5 s (off by 0.000 s; allowed 0.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.7 dB (must be above -30 dB)
  - PASS: separate pieces: 4 pieces found at silences of 0.3 s or longer (the row keeps 4): 0.70 to 0.71 s, 1.11 to 1.27 s, 2.13 to 2.45 s, 4.18 to 4.33 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.70 to 0.71 s; 2: 1.11 to 1.27 s; 3: 2.13 to 2.45 s; 4: 4.18 to 4.33 s
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `cards.slide.take1.remake.wav` checked again with no call (Dec 2, 2026, 1:21:03 AM MT)

- Why: kit/addenda/007: a take at or above -45 dB is not silent (M13); a stretch under 0.05 s is not a piece (M14)
- The ledger's row said the checks were passed; they are now NOT PASSED. No call was made and no credits were spent
  - PASS: length: 5.000 s against the row's 5 s (off by 0.000 s; allowed 0.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: separate pieces: 3 pieces found at silences of 0.3 s or longer (the row keeps 4): 1.11 s for 0.16 s, 2.13 s for 0.32 s, 4.18 s for 0.15 s; not counted, shorter than 0.05 s (M14): 0.70 s for 0.010 s



## Cut again at no cost before the third buy (Dec 2, 2026, 2:22 AM MT; kit/addenda/007, section 3.4)

- No call was made and no credits were spent. The row keeps 4 pieces. Both takes failed "separate pieces" at the kit's numbers: silence 40 dB under the take's peak for 0.3 s or longer between two pieces; a stretch under 0.05 s is not a piece.
- Each take cut again at shorter silences (MEASURED; whole pieces found, each as start + length in seconds):
  - `cards.slide.take1.wav` (5.00 s), silences of 0.3 s or longer: 1 piece: 0.23 + 4.39
  - `cards.slide.take1.wav` (5.00 s), silences of 0.2 s or longer: 1 piece: 0.23 + 4.39
  - `cards.slide.take1.wav` (5.00 s), silences of 0.15 s or longer: 1 piece: 0.23 + 4.39
  - `cards.slide.take1.wav` (5.00 s), silences of 0.1 s or longer: 1 piece: 0.23 + 4.39
  - `cards.slide.take1.wav` (5.00 s), silences of 0.05 s or longer: 1 piece: 0.33 + 4.29
  - `cards.slide.take1.remake.wav` (5.00 s), silences of 0.3 s or longer: 3 pieces: 1.11 + 0.16, 2.13 + 0.32, 4.18 + 0.15
  - `cards.slide.take1.remake.wav` (5.00 s), silences of 0.2 s or longer: 3 pieces: 1.11 + 0.16, 2.13 + 0.32, 4.18 + 0.15
  - `cards.slide.take1.remake.wav` (5.00 s), silences of 0.15 s or longer: 3 pieces: 1.11 + 0.16, 2.13 + 0.32, 4.18 + 0.15
  - `cards.slide.take1.remake.wav` (5.00 s), silences of 0.1 s or longer: 3 pieces: 1.11 + 0.16, 2.13 + 0.32, 4.18 + 0.15
  - `cards.slide.take1.remake.wav` (5.00 s), silences of 0.05 s or longer: 3 pieces: 1.11 + 0.16, 2.13 + 0.32, 4.18 + 0.15
- The cause (MEASURED): the service did not make 4 separate events with silence between them. At the kit's 0.3 s the most found in a take is 3 pieces of the 4 the row keeps, and the longest stretch with no silence in it is 4.39 s of sound: the events run into each other, or the take is one long movement.
- No shorter silence down to 0.05 s finds the 4 pieces either. Cutting again gives nothing for this row.
- So the cut at no cost does not mend the row, and the cause is the shape of the take, not the cutting. The third buy is made one event a call (Decision B19; one call for each piece the row keeps, the same words every call, each no longer than the kit's planned price for the row allows), under the 500 credits of section 3.4.
- Listening: UNKNOWN (nobody in the build can hear).

## Piece 1 (Dec 2, 2026, 2:38:34 AM MT)

- Why this call: piece 1 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One playing card pushed slowly across a felt table with a fingertip, one short slide. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 7853 of 25000. The account read 92557 before and 92557 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:38:29 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cards.slide.piece1.wav` (192044 bytes, sha256 0e22c17b6d68f4ac); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.89 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -13.1 dB; true peak -13.1 dB; loudness -33.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -13.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.090 s for 0.370 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "one or two cards pushed slowly across felt by fingertips". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.090 s, length 0.370 s; the call held 1 whole stretch; loudness -29.3 dB (the RMS of its loudest 0.05 s); brightness 2236 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:38:39 AM MT)

- Why this call: piece 2 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One playing card pushed slowly across a felt table with a fingertip, one short slide. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 7864 of 25000. The account read 92557 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:38:38 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cards.slide.piece2.wav` (192044 bytes, sha256 2f852335d0df7ce2); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.22 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -18.0 dB; true peak -18.0 dB; loudness -43.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -18.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.130 s for 0.710 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "one or two cards pushed slowly across felt by fingertips". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.130 s, length 0.710 s; the call held 1 whole stretch; loudness -35.0 dB (the RMS of its loudest 0.05 s); brightness 2033 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:38:46 AM MT)

- Why this call: piece 3 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One playing card pushed slowly across a felt table with a fingertip, one short slide. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 7875 of 25000. The account read 92451 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:38:43 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cards.slide.piece3.wav` (192044 bytes, sha256 30d2169257818896); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -8.1 dB; true peak -8.0 dB; loudness -30.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -15.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.110 s for 0.650 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "one or two cards pushed slowly across felt by fingertips". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.110 s, length 0.650 s; the call held 1 whole stretch; loudness -29.5 dB (the RMS of its loudest 0.05 s); brightness 1795 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 4 (Dec 2, 2026, 2:38:52 AM MT)

- Why this call: piece 4 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One playing card pushed slowly across a felt table with a fingertip, one short slide. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 7886 of 25000. The account read 92451 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:38:50 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cards.slide.piece4.wav` (192044 bytes, sha256 90f0c5c20f66b5e0); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.02 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -9.7 dB; true peak -9.7 dB; loudness -32.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -14.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.110 s for 0.650 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "one or two cards pushed slowly across felt by fingertips". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.110 s, length 0.650 s; the call held 1 whole stretch; loudness -26.5 dB (the RMS of its loudest 0.05 s); brightness 671 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `cards.slide.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Tearing paper." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A single ding." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Paper being torn." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:35 AM MT
- The row asks for: one or two cards pushed slowly across felt by fingertips. It must not be: a fast swipe.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cards.slide.piece4.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A bell dinging in a subway." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Tearing paper." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:35 AM MT
  - 4: "A beep." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:35 AM MT
- The row asks for: one or two cards pushed slowly across felt by fingertips. It must not be: a fast swipe.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 3 and 4 name another thing and miss what the row asks for; ask 2 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cards.slide.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A stapler clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Paper tearing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A ripping sound." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:35 AM MT
- The row asks for: one or two cards pushed slowly across felt by fingertips. It must not be: a fast swipe.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cards.slide.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Paper tearing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A tearing sound." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
  - 4: "A stapler." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: one or two cards pushed slowly across felt by fingertips. It must not be: a fast swipe.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 3 and 4 name another thing and miss what the row asks for; ask 2 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 5:34:13 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -29.5 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `cards.slide.1`: from `cards.slide.piece1.wav`; the piece starts 0.090 s and is 0.370 s long (the call held 1 whole stretch); brightness 2236 Hz (spectral centroid); loudness -29.3 dB, peak -13.6 dB, turned down 0.2 dB; cut 0.080 to 0.490 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.slide.1.ogg` (6768 bytes, decodes to 0.41 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.slide.1.mp3` (11540 bytes, decodes to 0.41 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.slide.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.slide.piece1.wav` (78764 bytes, sha256 79653cae1368f5f1); both sets are encoded from it with no filter added
- `cards.slide.2`: from `cards.slide.piece2.wav`; the piece starts 0.130 s and is 0.710 s long (the call held 1 whole stretch); brightness 2033 Hz (spectral centroid); loudness -35.0 dB, peak -18.1 dB, turned up 5.5 dB; cut 0.120 to 0.870 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.slide.2.ogg` (10356 bytes, decodes to 0.75 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.slide.2.mp3` (19604 bytes, decodes to 0.75 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.slide.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.slide.piece2.wav` (144044 bytes, sha256 c24643091e1cbd95); both sets are encoded from it with no filter added
- `cards.slide.3`: from `cards.slide.piece3.wav`; the piece starts 0.110 s and is 0.650 s long (the call held 1 whole stretch); brightness 1795 Hz (spectral centroid); loudness -29.5 dB, peak -15.8 dB, not turned up or down; cut 0.100 to 0.790 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.slide.3.ogg` (11407 bytes, decodes to 0.69 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.slide.3.mp3` (17876 bytes, decodes to 0.69 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.slide.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.slide.piece3.wav` (132524 bytes, sha256 ae5ddb032a489b0f); both sets are encoded from it with no filter added
- `cards.slide.4`: from `cards.slide.piece4.wav`; the piece starts 0.110 s and is 0.650 s long (the call held 1 whole stretch); brightness 671 Hz (spectral centroid); loudness -26.5 dB, peak -14.5 dB, turned down 3 dB; cut 0.100 to 0.790 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.slide.4.ogg` (11184 bytes, decodes to 0.69 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.slide.4.mp3` (17876 bytes, decodes to 0.69 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)). LISTEN TO FIRST at Review stop 2 (a number of the piece stands out; that buys no remake): its brightness 671 Hz against the row's middle 1795 Hz
- `cards.slide.4`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.slide.piece4.wav` (132524 bytes, sha256 1768aaf8fd8fc32e); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
