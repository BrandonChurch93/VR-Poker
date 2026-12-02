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

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 2:17:41 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Take 1: NOTHING SHIPS: take 1 (`cards.deal.take1.remake.wav`) and its one remake did not pass the machine checks: a take whose checks did not pass ships nothing, and the game treats the row as a stand-in
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->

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
