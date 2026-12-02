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

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 1:13:59 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `cards.slide.1`: take 1, piece 1, its sounding part 0.700 to 0.710 s; cut 0.690 to 0.740 s (0.050 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down (true peak -2 dB); `public/audio/opus/sfx/cards.slide.1.ogg` (1692 bytes, decodes to 0.05 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.slide.1.mp3` (2900 bytes, decodes to 0.05 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.slide.2`: take 1, piece 2, its sounding part 1.110 to 1.270 s; cut 1.100 to 1.300 s (0.200 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down (true peak -2 dB); `public/audio/opus/sfx/cards.slide.2.ogg` (4872 bytes, decodes to 0.2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.slide.2.mp3` (6356 bytes, decodes to 0.2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.slide.3`: take 1, piece 3, its sounding part 2.130 to 2.450 s; cut 2.120 to 2.480 s (0.360 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down (true peak -2 dB); `public/audio/opus/sfx/cards.slide.3.ogg` (6383 bytes, decodes to 0.36 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.slide.3.mp3` (9812 bytes, decodes to 0.36 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cards.slide.4`: take 1, piece 4, its sounding part 4.180 to 4.330 s; cut 4.170 to 4.360 s (0.190 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down (true peak -2 dB); `public/audio/opus/sfx/cards.slide.4.ogg` (4168 bytes, decodes to 0.19 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cards.slide.4.mp3` (5780 bytes, decodes to 0.19 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
