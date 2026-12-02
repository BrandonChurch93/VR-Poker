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

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 2:17:41 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Take 1: NOTHING SHIPS: take 1 (`cards.pickup.take1.remake.wav`) and its one remake did not pass the machine checks: a take whose checks did not pass ships nothing, and the game treats the row as a stand-in
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->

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
