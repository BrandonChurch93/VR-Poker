# cards.toss

- Row: `sound/sounds.json`, `cards.toss` (group cards, order 2, kind perf, 5 s, takes 1, keep 3)
- Source: the cards as they land in the middle. When: a fold, by the player or a man
- Sounds like (the spec, not edited in the build): five cards tossed loosely onto felt: a soft papery flutter and settle
- Must not: a slap, a single card

## Take 1 (Dec 2, 2026, 1:07:06 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small handful of paper playing cards tossed loosely onto a felt table, soft flutter and settle, several separate tosses. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 55, charged 55 by the API's character-cost header; running total 2138 of 25000. The account read 98617 before and 98617 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:07:02 GMT; character-cost: 55; content-type: audio/pcm; content-length: 960000
- File kept: `audio/sfx/source/cards.toss.take1.wav` (960044 bytes, sha256 68822082676e7d15); raw 16-bit PCM at 48000 Hz, read as 2 channels (5.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.71 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 5.000 s, 48000 Hz, 2 channels; loudest sample -15.4 dB; true peak -15.4 dB; loudness -41.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 5.000 s against the row's 5 s (off by 0.000 s; allowed 0.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -15.9 dB (must be above -30 dB)
  - FAIL: separate pieces: 1 pieces found at silences of 0.3 s or longer (the row keeps 3): 0.16 to 4.70 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.16 to 4.70 s
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 1, the remake (Dec 2, 2026, 1:07:15 AM MT)

- Why this call: remake of take 1 of 1: failed check, separate pieces
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small handful of paper playing cards tossed loosely onto a felt table, soft flutter and settle, several separate tosses. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices. Each one is separate: after each, complete silence for a full second before the next." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Settings: duration_seconds 5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 55, charged 55 by the API's character-cost header; running total 2193 of 25000. The account read 98617 before and 98177 after (a drop of 440). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:07:11 GMT; character-cost: 55; content-type: audio/pcm; content-length: 960000
- File kept: `audio/sfx/source/cards.toss.take1.remake.wav` (960044 bytes, sha256 3337e7396fb1a01a); raw 16-bit PCM at 48000 Hz, read as 2 channels (5.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.46 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 5.000 s, 48000 Hz, 2 channels; loudest sample -15.0 dB; true peak -14.7 dB; loudness -42.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 5.000 s against the row's 5 s (off by 0.000 s; allowed 0.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -15.1 dB (must be above -30 dB)
  - FAIL: separate pieces: 1 pieces found at silences of 0.3 s or longer (the row keeps 3): 0.11 to 4.59 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.11 to 4.59 s
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Cut again at no cost before the third buy (Dec 2, 2026, 2:22 AM MT; kit/addenda/007, section 3.4)

- No call was made and no credits were spent. The row keeps 3 pieces. Both takes failed "separate pieces" at the kit's numbers: silence 40 dB under the take's peak for 0.3 s or longer between two pieces; a stretch under 0.05 s is not a piece.
- Each take cut again at shorter silences (MEASURED; whole pieces found, each as start + length in seconds):
  - `cards.toss.take1.wav` (5.00 s), silences of 0.3 s or longer: 1 piece: 0.16 + 4.54
  - `cards.toss.take1.wav` (5.00 s), silences of 0.2 s or longer: 1 piece: 0.16 + 4.54
  - `cards.toss.take1.wav` (5.00 s), silences of 0.15 s or longer: 1 piece: 0.16 + 4.54
  - `cards.toss.take1.wav` (5.00 s), silences of 0.1 s or longer: 1 piece: 0.16 + 4.54
  - `cards.toss.take1.wav` (5.00 s), silences of 0.05 s or longer: 1 piece: 0.16 + 4.48
  - `cards.toss.take1.remake.wav` (5.00 s), silences of 0.3 s or longer: 1 piece: 0.11 + 4.48
  - `cards.toss.take1.remake.wav` (5.00 s), silences of 0.2 s or longer: 1 piece: 0.11 + 4.48
  - `cards.toss.take1.remake.wav` (5.00 s), silences of 0.15 s or longer: 1 piece: 0.11 + 4.48
  - `cards.toss.take1.remake.wav` (5.00 s), silences of 0.1 s or longer: 3 pieces: 0.11 + 3.92, 4.14 + 0.29, 4.53 + 0.06
  - `cards.toss.take1.remake.wav` (5.00 s), silences of 0.05 s or longer: 5 pieces: 0.11 + 0.51, 0.67 + 2.24, 2.97 + 1.06, 4.14 + 0.29, 4.53 + 0.06
- The cause (MEASURED): the service did not make 3 separate events with silence between them. At the kit's 0.3 s the most found in a take is 1 piece of the 3 the row keeps, and the longest stretch with no silence in it is 4.54 s of sound: the events run into each other, or the take is one long movement.
- A shorter silence does find 3 pieces or more: `cards.toss.take1.remake.wav` at 0.1 s (3 pieces); `cards.toss.take1.remake.wav` at 0.05 s (5 pieces). It is not used: `perfGapMinSeconds` is a number of `elevenlabs.checks` and is not the buyer's to change, and stretches parted by less than 0.3 s are not proven to be whole events (nobody in the build can hear). The numbers are here for the manager.
- So the cut at no cost does not mend the row, and the cause is the shape of the take, not the cutting. The third buy is made one event a call (Decision B19; one call for each piece the row keeps, the same words every call, each no longer than the kit's planned price for the row allows), under the 500 credits of section 3.4.
- Listening: UNKNOWN (nobody in the build can hear).

## Piece 1 (Dec 2, 2026, 2:37:17 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small handful of paper playing cards tossed loosely onto a felt table, soft flutter and settle. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 7713 of 25000. The account read 92663 before and 92663 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:37:13 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/cards.toss.piece1.wav` (284204 bytes, sha256 140df1bc3dd6898e); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.88 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -18.3 dB; true peak -18.3 dB; loudness -42.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -18.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.040 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "five cards tossed loosely onto felt: a soft papery flutter and settle". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.080 s, length 1.190 s; the call held 1 whole stretch; loudness -37.2 dB (the RMS of its loudest 0.05 s); brightness 1920 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:37:25 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small handful of paper playing cards tossed loosely onto a felt table, soft flutter and settle. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 7730 of 25000. The account read 92663 before and 92663 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:37:22 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/cards.toss.piece2.wav` (284204 bytes, sha256 f2c02a008a445fd6); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.35 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -17.4 dB; true peak -17.2 dB; loudness -41.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -17.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.010 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "five cards tossed loosely onto felt: a soft papery flutter and settle". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.100 s, length 1.150 s; the call held 1 whole stretch; loudness -35.9 dB (the RMS of its loudest 0.05 s); brightness 2187 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:37:32 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small handful of paper playing cards tossed loosely onto a felt table, soft flutter and settle. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 7747 of 25000. The account read 92663 before and 92663 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:37:29 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/cards.toss.piece3.wav` (284204 bytes, sha256 9872c5d4b0081a06); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -19.6 dB; true peak -19.6 dB; loudness -44.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -20.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.030 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "five cards tossed loosely onto felt: a soft papery flutter and settle". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.110 s, length 1.270 s; the call held 1 whole stretch; loudness -39.1 dB (the RMS of its loudest 0.05 s); brightness 1742 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `cards.toss.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Shuffling cards." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Cards being dealt." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Shuffling cards." (does not fail); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: five cards tossed loosely onto felt: a soft papery flutter and settle. It must not be: a slap, a single card.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `cards.toss.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A page turning" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Paper turning and a hole punch" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Pages turning and stamping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: five cards tossed loosely onto felt: a soft papery flutter and settle. It must not be: a slap, a single card.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cards.toss.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Pages turning." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Flipping pages of a book." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Turning pages of a book." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: five cards tossed loosely onto felt: a soft papery flutter and settle. It must not be: a slap, a single card.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 4:03:10 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -37.2 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `cards.toss.1`: from `cards.toss.piece1.wav`; the piece starts 0.080 s and is 1.190 s long (the call held 1 whole stretch); brightness 1920 Hz (spectral centroid); loudness -37.2 dB, peak -18.6 dB, not turned up or down; cut 0.070 to 1.300 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.toss.1.ogg` (18038 bytes, decodes to 1.23 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.toss.1.mp3` (31124 bytes, decodes to 1.23 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.toss.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.toss.piece1.wav` (236204 bytes, sha256 0887dd1ca7833195); both sets are encoded from it with no filter added
- `cards.toss.2`: from `cards.toss.piece2.wav`; the piece starts 0.100 s and is 1.150 s long (the call held 1 whole stretch); brightness 2187 Hz (spectral centroid); loudness -35.9 dB, peak -17.6 dB, turned down 1.3 dB; cut 0.090 to 1.280 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.toss.2.ogg` (16697 bytes, decodes to 1.19 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.toss.2.mp3` (29972 bytes, decodes to 1.19 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.toss.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.toss.piece2.wav` (228524 bytes, sha256 4edcd9b73b98b09e); both sets are encoded from it with no filter added
- `cards.toss.3`: from `cards.toss.piece3.wav`; the piece starts 0.110 s and is 1.270 s long (the call held 1 whole stretch); brightness 1742 Hz (spectral centroid); loudness -39.1 dB, peak -20.5 dB, turned up 2 dB; cut 0.100 to 1.410 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cards.toss.3.ogg` (20207 bytes, decodes to 1.31 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.toss.3.mp3` (32852 bytes, decodes to 1.31 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.toss.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cards.toss.piece3.wav` (251564 bytes, sha256 1622edf1b90aeeed); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
