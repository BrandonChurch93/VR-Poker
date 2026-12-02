# cards.deal

- Row: `sound/sounds.json`, `cards.deal` (group cards, order 2, kind perf, 6 s, takes 1, keep 5)
- Source: Sal's hand, each card as it lands. When: each card dealt, placed where it lands
- Sounds like (the spec, not edited in the build): one card at a time skimming a short way across felt and stopping
- Must not: a whoosh, a snap, cards hitting wood

## Take 1 (Dec 2, 2026, 1:06:47 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A dealer dealing paper playing cards one at a time across a felt table, each card sliding and landing separately, steady pace. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 6, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 66, charged 66 by the API's character-cost header; running total 2017 of 25000. The account read 98617 before and 98617 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:06:43 GMT; character-cost: 66; content-type: audio/pcm; content-length: 1152000
- File kept: `audio/sfx/source/cards.deal.take1.wav` (1152044 bytes, sha256 b859f0bd1a93433b); raw 16-bit PCM at 48000 Hz, read as 2 channels (6.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 6.000 s, 48000 Hz, 2 channels; loudest sample -7.8 dB; true peak -7.8 dB; loudness -35.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 6.000 s against the row's 6 s (off by 0.000 s; allowed 0.600 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -12.7 dB (must be above -30 dB)
  - FAIL: separate pieces: 1 pieces found at silences of 0.3 s or longer (the row keeps 5): 0.09 to 5.58 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.09 to 5.58 s
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 1, the remake (Dec 2, 2026, 1:06:56 AM MT)

- Why this call: remake of take 1 of 1: failed check, separate pieces
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A dealer dealing paper playing cards one at a time across a felt table, each card sliding and landing separately, steady pace. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices. Each one is separate: after each, complete silence for a full second before the next." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Settings: duration_seconds 6, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 66, charged 66 by the API's character-cost header; running total 2083 of 25000. The account read 98617 before and 98617 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:06:53 GMT; character-cost: 66; content-type: audio/pcm; content-length: 1152000
- File kept: `audio/sfx/source/cards.deal.take1.remake.wav` (1152044 bytes, sha256 2199ade3e229caa7); raw 16-bit PCM at 48000 Hz, read as 2 channels (6.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.89 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 6.000 s, 48000 Hz, 2 channels; loudest sample -5.3 dB; true peak -4.9 dB; loudness -33.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 6.000 s against the row's 6 s (off by 0.000 s; allowed 0.600 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -7.3 dB (must be above -30 dB)
  - FAIL: separate pieces: 1 pieces found at silences of 0.3 s or longer (the row keeps 5): 0.23 to 5.32 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.23 to 5.32 s
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Cut again at no cost before the third buy (Dec 2, 2026, 2:22 AM MT; kit/addenda/007, section 3.4)

- No call was made and no credits were spent. The row keeps 5 pieces. Both takes failed "separate pieces" at the kit's numbers: silence 40 dB under the take's peak for 0.3 s or longer between two pieces; a stretch under 0.05 s is not a piece.
- Each take cut again at shorter silences (MEASURED; whole pieces found, each as start + length in seconds):
  - `cards.deal.take1.wav` (6.00 s), silences of 0.3 s or longer: 1 piece: 0.09 + 5.49
  - `cards.deal.take1.wav` (6.00 s), silences of 0.2 s or longer: 1 piece: 0.09 + 5.49
  - `cards.deal.take1.wav` (6.00 s), silences of 0.15 s or longer: 1 piece: 0.09 + 5.49
  - `cards.deal.take1.wav` (6.00 s), silences of 0.1 s or longer: 1 piece: 0.09 + 5.49
  - `cards.deal.take1.wav` (6.00 s), silences of 0.05 s or longer: 2 pieces: 0.09 + 5.38, 5.52 + 0.06
  - `cards.deal.take1.remake.wav` (6.00 s), silences of 0.3 s or longer: 1 piece: 0.23 + 5.09
  - `cards.deal.take1.remake.wav` (6.00 s), silences of 0.2 s or longer: 4 pieces: 0.23 + 0.62, 1.07 + 2.90, 4.25 + 0.62, 5.09 + 0.23
  - `cards.deal.take1.remake.wav` (6.00 s), silences of 0.15 s or longer: 8 pieces: 0.23 + 0.18, 0.57 + 0.28, 1.07 + 0.73, 1.99 + 0.68, 2.85 + 1.12, 4.25 + 0.22, 4.65 + 0.22, 5.09 + 0.23
  - `cards.deal.take1.remake.wav` (6.00 s), silences of 0.1 s or longer: 12 pieces: 0.23 + 0.18, 0.57 + 0.28, 1.07 + 0.24, 1.46 + 0.34, 1.99 + 0.22, 2.36 + 0.31, 2.85 + 0.21, 3.20 + 0.32, 3.64 + 0.33, 4.25 + 0.22, 4.65 + 0.22, 5.09 + 0.23
  - `cards.deal.take1.remake.wav` (6.00 s), silences of 0.05 s or longer: 13 pieces
- The cause (MEASURED): the service did not make 5 separate events with silence between them. At the kit's 0.3 s the most found in a take is 1 piece of the 5 the row keeps, and the longest stretch with no silence in it is 5.49 s of sound: the events run into each other, or the take is one long movement.
- A shorter silence does find 5 pieces or more: `cards.deal.take1.remake.wav` at 0.15 s (8 pieces); `cards.deal.take1.remake.wav` at 0.1 s (12 pieces); `cards.deal.take1.remake.wav` at 0.05 s (13 pieces). It is not used: `perfGapMinSeconds` is a number of `elevenlabs.checks` and is not the buyer's to change, and stretches parted by less than 0.3 s are not proven to be whole events (nobody in the build can hear). The numbers are here for the manager.
- So the cut at no cost does not mend the row, and the cause is the shape of the take, not the cutting. The third buy is made one event a call (Decision B19; one call for each piece the row keeps, the same words every call, each no longer than the kit's planned price for the row allows), under the 500 credits of section 3.4.
- Listening: UNKNOWN (nobody in the build can hear).

## Piece 1 (Dec 2, 2026, 2:36:37 AM MT)

- Why this call: piece 1 of 5
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One paper playing card dealt across a felt table, sliding a short way and stopping. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 7652 of 25000. The account read 92696 before and 92696 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:36:34 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cards.deal.piece1.wav` (192044 bytes, sha256 f10b949b45eadafd); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.25 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -24.7 dB; true peak -24.4 dB; loudness -37.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -24.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.030 s for 0.900 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 6 s; this call asks for 1 s and one event: "one card at a time skimming a short way across felt and stopping". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.030 s, length 0.900 s; the call held 1 whole stretch; loudness -37.1 dB (the RMS of its loudest 0.05 s); brightness 6417 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:36:45 AM MT)

- Why this call: piece 2 of 5
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One paper playing card dealt across a felt table, sliding a short way and stopping. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 7663 of 25000. The account read 92696 before and 92663 after (a drop of 33). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:36:42 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cards.deal.piece2.wav` (192044 bytes, sha256 34d118b0a9ae00b5); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.37 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -9.8 dB; true peak -9.8 dB; loudness -37.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -9.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.180 s for 0.580 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 6 s; this call asks for 1 s and one event: "one card at a time skimming a short way across felt and stopping". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.180 s, length 0.580 s; the call held 1 whole stretch; loudness -31.8 dB (the RMS of its loudest 0.05 s); brightness 3675 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:36:52 AM MT)

- Why this call: piece 3 of 5
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One paper playing card dealt across a felt table, sliding a short way and stopping. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 7674 of 25000. The account read 92663 before and 92663 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:36:49 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cards.deal.piece3.wav` (192044 bytes, sha256 04a104a6a4404efa); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.47 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -12.1 dB; true peak -12.0 dB; loudness -33.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -12.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.100 s for 0.480 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 6 s; this call asks for 1 s and one event: "one card at a time skimming a short way across felt and stopping". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.100 s, length 0.480 s; the call held 1 whole stretch; loudness -29.3 dB (the RMS of its loudest 0.05 s); brightness 3650 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 4 (Dec 2, 2026, 2:37:00 AM MT)

- Why this call: piece 4 of 5
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One paper playing card dealt across a felt table, sliding a short way and stopping. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 7685 of 25000. The account read 92663 before and 92663 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:36:56 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cards.deal.piece4.wav` (192044 bytes, sha256 25fcaceb2471f380); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.34 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -14.4 dB; true peak -14.4 dB; loudness -34.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -14.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.140 s for 0.650 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 6 s; this call asks for 1 s and one event: "one card at a time skimming a short way across felt and stopping". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.140 s, length 0.650 s; the call held 1 whole stretch; loudness -30.7 dB (the RMS of its loudest 0.05 s); brightness 4751 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 5 (Dec 2, 2026, 2:37:07 AM MT)

- Why this call: piece 5 of 5
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One paper playing card dealt across a felt table, sliding a short way and stopping. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 7696 of 25000. The account read 92663 before and 92663 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:37:04 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cards.deal.piece5.wav` (192044 bytes, sha256 437396a51359ff83); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.48 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -14.7 dB; true peak -14.7 dB; loudness -37.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -15.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 2 whole stretches at silences of 0.3 s or longer; the loudest is kept (Decision B19): 0.520 s for 0.250 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 6 s; this call asks for 1 s and one event: "one card at a time skimming a short way across felt and stopping". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.520 s, length 0.250 s; the call held 2 whole stretches; loudness -31.3 dB (the RMS of its loudest 0.05 s); brightness 1950 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `cards.deal.piece4.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Paper tearing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A moving train blowing its whistle." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A lighter striking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: one card at a time skimming a short way across felt and stopping. It must not be: a whoosh, a snap, cards hitting wood.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cards.deal.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Striking a match." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Shuffling a deck of cards." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Spraying an aerosol can." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: one card at a time skimming a short way across felt and stopping. It must not be: a whoosh, a snap, cards hitting wood.
- The buyer's reading of the texts side by side: FAILED, two of three: description 2 names the row's thing or its kind of sound and nothing the row must not be; descriptions 1 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cards.deal.piece5.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Dealing cards." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Shuffling cards." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Shuffling cards." (does not fail); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: one card at a time skimming a short way across felt and stopping. It must not be: a whoosh, a snap, cards hitting wood.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `cards.deal.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("No audio provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A zipper zipping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
  - 4: "Paper tearing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 5: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:34 AM MT
  - 6: no description came back ("Nothing."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:35 AM MT
  - 7: "Paper tearing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:35 AM MT
- The row asks for: one card at a time skimming a short way across felt and stopping. It must not be: a whoosh, a snap, cards hitting wood.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 3, 4 and 7 name another thing and miss what the row asks for; asks 1, 2, 5, 6 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cards.deal.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("Nothing."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A zipper being zipped." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A lighter clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 4: no description came back ("Nothing."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:34 AM MT
  - 5: "Striking a match." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:35 AM MT
- The row asks for: one card at a time skimming a short way across felt and stopping. It must not be: a whoosh, a snap, cards hitting wood.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 2, 3 and 5 name another thing and miss what the row asks for; asks 1, 4 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:46:03 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -31.3 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `cards.deal.1`: from `cards.deal.piece1.wav`; the piece starts 0.030 s and is 0.900 s long (the call held 1 whole stretch); brightness 6417 Hz (spectral centroid); loudness -37.1 dB, peak -24.7 dB, turned up 5.8 dB; cut 0.020 to 0.960 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.deal.1.ogg` (12651 bytes, decodes to 0.94 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.deal.1.mp3` (24212 bytes, decodes to 0.94 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.deal.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.deal.piece1.wav` (180524 bytes, sha256 5d0bf136952c02a7); both sets are encoded from it with no filter added
- `cards.deal.2`: from `cards.deal.piece2.wav`; the piece starts 0.180 s and is 0.580 s long (the call held 1 whole stretch); brightness 3675 Hz (spectral centroid); loudness -31.8 dB, peak -9.9 dB, turned up 0.6 dB; cut 0.170 to 0.790 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.deal.2.ogg` (9577 bytes, decodes to 0.62 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.deal.2.mp3` (16148 bytes, decodes to 0.62 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.deal.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.deal.piece2.wav` (119084 bytes, sha256 cc7594ef18bc8246); both sets are encoded from it with no filter added
- `cards.deal.3`: from `cards.deal.piece3.wav`; the piece starts 0.100 s and is 0.480 s long (the call held 1 whole stretch); brightness 3650 Hz (spectral centroid); loudness -29.3 dB, peak -12.5 dB, turned down 2 dB; cut 0.090 to 0.610 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.deal.3.ogg` (8052 bytes, decodes to 0.52 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.deal.3.mp3` (13844 bytes, decodes to 0.52 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.deal.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.deal.piece3.wav` (99884 bytes, sha256 5e4603c9ea76bb2e); both sets are encoded from it with no filter added
- `cards.deal.4`: from `cards.deal.piece4.wav`; the piece starts 0.140 s and is 0.650 s long (the call held 1 whole stretch); brightness 4751 Hz (spectral centroid); loudness -30.7 dB, peak -14.7 dB, turned down 0.6 dB; cut 0.130 to 0.820 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.deal.4.ogg` (10007 bytes, decodes to 0.69 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.deal.4.mp3` (17876 bytes, decodes to 0.69 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.deal.4`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.deal.piece4.wav` (132524 bytes, sha256 0efaaf46565e9787); both sets are encoded from it with no filter added
- `cards.deal.5`: from `cards.deal.piece5.wav`; the piece starts 0.520 s and is 0.250 s long (the call held 2 whole stretches; the loudest is kept); brightness 1950 Hz (spectral centroid); loudness -31.3 dB, peak -15.3 dB, not turned up or down; cut 0.510 to 0.800 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.deal.5.ogg` (4709 bytes, decodes to 0.29 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.deal.5.mp3` (8660 bytes, decodes to 0.29 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)). LISTEN TO FIRST at Review stop 2 (a number of the piece stands out; that buys no remake): its length 0.25 s against the row's middle 0.58 s
- `cards.deal.5`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.deal.piece5.wav` (55724 bytes, sha256 d0c5dc3579e89f22); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
