# money.push

- Row: `sound/sounds.json`, `money.push` (group cards, order 2, kind perf, 6 s, takes 1, keep 4)
- Source: the stack as it moves. When: a banded stack pushed over the line: bet, call or raise
- Sounds like (the spec, not edited in the build): a banded stack of paper bills pushed a short way across felt: soft paper weight dragging
- Must not: coins, poker chips, plastic

## Take 1 (Dec 2, 2026, 1:08:22 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A thick banded stack of paper banknotes pushed slowly across a felt table, soft dragging paper, several separate pushes. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 6, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 66, charged 66 by the API's character-cost header; running total 2589 of 25000. The account read 97902 before and 97902 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:08:17 GMT; character-cost: 66; content-type: audio/pcm; content-length: 1152000
- File kept: `audio/sfx/source/money.push.take1.wav` (1152044 bytes, sha256 3140a4b4a0c98101); raw 16-bit PCM at 48000 Hz, read as 2 channels (6.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.94 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 6.000 s, 48000 Hz, 2 channels; loudest sample -23.9 dB; true peak -23.8 dB; loudness -42.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 6.000 s against the row's 6 s (off by 0.000 s; allowed 0.600 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -25.0 dB (must be above -30 dB)
  - FAIL: separate pieces: 1 pieces found at silences of 0.3 s or longer (the row keeps 4): 0.12 to 5.91 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.12 to 5.91 s
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 1, the remake (Dec 2, 2026, 1:08:31 AM MT)

- Why this call: remake of take 1 of 1: failed check, separate pieces
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A thick banded stack of paper banknotes pushed slowly across a felt table, soft dragging paper, several separate pushes. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices. Each one is separate: after each, complete silence for a full second before the next." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Settings: duration_seconds 6, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 66, charged 66 by the API's character-cost header; running total 2655 of 25000. The account read 97902 before and 97726 after (a drop of 176). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:08:27 GMT; character-cost: 66; content-type: audio/pcm; content-length: 1152000
- File kept: `audio/sfx/source/money.push.take1.remake.wav` (1152044 bytes, sha256 012528635a74d720); raw 16-bit PCM at 48000 Hz, read as 2 channels (6.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.96 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 6.000 s, 48000 Hz, 2 channels; loudest sample -20.7 dB; true peak -20.3 dB; loudness -42.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 6.000 s against the row's 6 s (off by 0.000 s; allowed 0.600 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -22.8 dB (must be above -30 dB)
  - FAIL: separate pieces: 1 pieces found at silences of 0.3 s or longer (the row keeps 4): 0.20 to 5.95 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.20 to 5.95 s
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Cut again at no cost before the third buy (Dec 2, 2026, 2:22 AM MT; kit/addenda/007, section 3.4)

- No call was made and no credits were spent. The row keeps 4 pieces. Both takes failed "separate pieces" at the kit's numbers: silence 40 dB under the take's peak for 0.3 s or longer between two pieces; a stretch under 0.05 s is not a piece.
- Each take cut again at shorter silences (MEASURED; whole pieces found, each as start + length in seconds):
  - `money.push.take1.wav` (6.00 s), silences of 0.3 s or longer: 1 piece: 0.12 + 5.79
  - `money.push.take1.wav` (6.00 s), silences of 0.2 s or longer: 1 piece: 0.12 + 5.79
  - `money.push.take1.wav` (6.00 s), silences of 0.15 s or longer: 1 piece: 0.12 + 5.79
  - `money.push.take1.wav` (6.00 s), silences of 0.1 s or longer: 1 piece: 0.12 + 5.79
  - `money.push.take1.wav` (6.00 s), silences of 0.05 s or longer: 1 piece: 0.12 + 5.79
  - `money.push.take1.remake.wav` (6.00 s), silences of 0.3 s or longer: 1 piece: 0.20 + 5.75
  - `money.push.take1.remake.wav` (6.00 s), silences of 0.2 s or longer: 1 piece: 0.20 + 5.75
  - `money.push.take1.remake.wav` (6.00 s), silences of 0.15 s or longer: 1 piece: 0.20 + 5.75
  - `money.push.take1.remake.wav` (6.00 s), silences of 0.1 s or longer: 1 piece: 0.20 + 5.64
  - `money.push.take1.remake.wav` (6.00 s), silences of 0.05 s or longer: 1 piece: 0.20 + 5.64
- The cause (MEASURED): the service did not make 4 separate events with silence between them. At the kit's 0.3 s the most found in a take is 1 piece of the 4 the row keeps, and the longest stretch with no silence in it is 5.79 s of sound: the events run into each other, or the take is one long movement.
- No shorter silence down to 0.05 s finds the 4 pieces either. Cutting again gives nothing for this row.
- So the cut at no cost does not mend the row, and the cause is the shape of the take, not the cutting. The third buy is made one event a call (Decision B19; one call for each piece the row keeps, the same words every call, each no longer than the kit's planned price for the row allows), under the 500 credits of section 3.4.
- Listening: UNKNOWN (nobody in the build can hear).

## Piece 1 (Dec 2, 2026, 2:38:59 AM MT)

- Why this call: piece 1 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A thick banded stack of paper banknotes pushed slowly across a felt table, soft dragging paper. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 7897 of 25000. The account read 92451 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:38:56 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/money.push.piece1.wav` (192044 bytes, sha256 4ec7e04c49c5fefc); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.42 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -9.7 dB; true peak -9.7 dB; loudness -36.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -10.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.100 s for 0.770 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 6 s; this call asks for 1 s and one event: "a banded stack of paper bills pushed a short way across felt: soft paper weight dragging". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.100 s, length 0.770 s; the call held 1 whole stretch; loudness -29.1 dB (the RMS of its loudest 0.05 s); brightness 3722 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:39:05 AM MT)

- Why this call: piece 2 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A thick banded stack of paper banknotes pushed slowly across a felt table, soft dragging paper. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 7908 of 25000. The account read 92451 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:39:03 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/money.push.piece2.wav` (192044 bytes, sha256 6bf59e5de680fa76); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.31 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -14.1 dB; true peak -14.1 dB; loudness -37.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -14.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.090 s for 0.800 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 6 s; this call asks for 1 s and one event: "a banded stack of paper bills pushed a short way across felt: soft paper weight dragging". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.090 s, length 0.800 s; the call held 1 whole stretch; loudness -31.9 dB (the RMS of its loudest 0.05 s); brightness 3575 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:39:11 AM MT)

- Why this call: piece 3 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A thick banded stack of paper banknotes pushed slowly across a felt table, soft dragging paper. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 7919 of 25000. The account read 92451 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:39:10 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/money.push.piece3.wav` (192044 bytes, sha256 abd6ad43642f244c); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.83 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -5.8 dB; true peak -5.8 dB; loudness -33.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -6.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.090 s for 0.780 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 6 s; this call asks for 1 s and one event: "a banded stack of paper bills pushed a short way across felt: soft paper weight dragging". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.090 s, length 0.780 s; the call held 1 whole stretch; loudness -26.4 dB (the RMS of its loudest 0.05 s); brightness 4244 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 4 (Dec 2, 2026, 2:39:18 AM MT)

- Why this call: piece 4 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A thick banded stack of paper banknotes pushed slowly across a felt table, soft dragging paper. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 7930 of 25000. The account read 92451 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:39:16 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/money.push.piece4.wav` (192044 bytes, sha256 cad24ed33344e911); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.52 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -9.0 dB; true peak -8.8 dB; loudness -34.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -10.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.100 s for 0.810 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 6 s; this call asks for 1 s and one event: "a banded stack of paper bills pushed a short way across felt: soft paper weight dragging". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.100 s, length 0.810 s; the call held 1 whole stretch; loudness -29.1 dB (the RMS of its loudest 0.05 s); brightness 4155 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `money.push.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A woodpecker pecking on wood." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A mechanical switch clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A rapid ticking sound." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:35 AM MT
- The row asks for: a banded stack of paper bills pushed a short way across felt: soft paper weight dragging. It must not be: coins, poker chips, plastic.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `money.push.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Cards being shuffled." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A train or railroad car." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("Nothing."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:35 AM MT
  - 4: "Scissors snipping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:35 AM MT
- The row asks for: a banded stack of paper bills pushed a short way across felt: soft paper weight dragging. It must not be: coins, poker chips, plastic.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 4 name another thing and miss what the row asks for; ask 3 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `money.push.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Striking a match." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Finger snapping" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A zipper zipping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:35 AM MT
- The row asks for: a banded stack of paper bills pushed a short way across felt: soft paper weight dragging. It must not be: coins, poker chips, plastic.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `money.push.piece4.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Hands rubbing together" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A stapler" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("No audio was provided with your request. Please attach or upload the recording so I can tell you what is heard."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:35 AM MT
  - 4: no description came back ("No audio was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:36 AM MT
  - 5: "Crumpling paper" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:36 AM MT
- The row asks for: a banded stack of paper bills pushed a short way across felt: soft paper weight dragging. It must not be: coins, poker chips, plastic.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 5 name another thing and miss what the row asks for; asks 3, 4 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:11:23 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -29.1 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `money.push.1`: from `money.push.piece1.wav`; the piece starts 0.100 s and is 0.770 s long (the call held 1 whole stretch); brightness 3722 Hz (spectral centroid); loudness -29.1 dB, peak -10.0 dB, turned down 0.1 dB; cut 0.090 to 0.900 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/money.push.1.ogg` (10329 bytes, decodes to 0.81 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.push.1.mp3` (20756 bytes, decodes to 0.81 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `money.push.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.push.piece1.wav` (155564 bytes, sha256 39ce7689f301a419); both sets are encoded from it with no filter added
- `money.push.2`: from `money.push.piece2.wav`; the piece starts 0.090 s and is 0.800 s long (the call held 1 whole stretch); brightness 3575 Hz (spectral centroid); loudness -31.9 dB, peak -14.3 dB, turned up 2.8 dB; cut 0.080 to 0.920 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/money.push.2.ogg` (12449 bytes, decodes to 0.84 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.push.2.mp3` (21332 bytes, decodes to 0.84 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `money.push.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.push.piece2.wav` (161324 bytes, sha256 e90cd5f94ec094a5); both sets are encoded from it with no filter added
- `money.push.3`: from `money.push.piece3.wav`; the piece starts 0.090 s and is 0.780 s long (the call held 1 whole stretch); brightness 4244 Hz (spectral centroid); loudness -26.4 dB, peak -6.6 dB, turned down 2.7 dB; cut 0.080 to 0.900 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/money.push.3.ogg` (14363 bytes, decodes to 0.82 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.push.3.mp3` (21332 bytes, decodes to 0.82 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `money.push.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.push.piece3.wav` (157484 bytes, sha256 471cdec958470120); both sets are encoded from it with no filter added
- `money.push.4`: from `money.push.piece4.wav`; the piece starts 0.100 s and is 0.810 s long (the call held 1 whole stretch); brightness 4155 Hz (spectral centroid); loudness -29.1 dB, peak -10.2 dB, not turned up or down; cut 0.090 to 0.940 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/money.push.4.ogg` (11779 bytes, decodes to 0.85 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.push.4.mp3` (21908 bytes, decodes to 0.85 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `money.push.4`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.push.piece4.wav` (163244 bytes, sha256 0081f8bd04fef312); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
