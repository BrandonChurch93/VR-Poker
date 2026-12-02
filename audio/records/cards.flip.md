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

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 1:13:56 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `cards.flip.1`: take 1, piece 1, its sounding part 0.070 to 4.430 s; cut 0.060 to 4.460 s (4.400 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down (true peak -16.6 dB); `public/audio/opus/sfx/cards.flip.1.ogg` (65939 bytes, decodes to 4.4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.flip.1.mp3` (107156 bytes, decodes to 4.4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
