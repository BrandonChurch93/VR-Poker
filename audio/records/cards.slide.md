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

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 2:17:41 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Take 1: NOTHING SHIPS: take 1 (`cards.slide.take1.remake.wav`) and its one remake did not pass the machine checks: a take whose checks did not pass ships nothing, and the game treats the row as a stand-in
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->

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
