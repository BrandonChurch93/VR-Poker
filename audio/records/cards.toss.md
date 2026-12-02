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

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 2:17:41 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Take 1: NOTHING SHIPS: take 1 (`cards.toss.take1.remake.wav`) and its one remake did not pass the machine checks: a take whose checks did not pass ships nothing, and the game treats the row as a stand-in
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->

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
