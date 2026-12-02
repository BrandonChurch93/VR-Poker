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

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 1:14:00 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `money.push.1`: take 1, piece 1, its sounding part 0.200 to 5.950 s; cut 0.190 to 5.980 s (5.790 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down (true peak -20.3 dB); `public/audio/opus/sfx/money.push.1.ogg` (84927 bytes, decodes to 5.79 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.push.1.mp3` (140564 bytes, decodes to 5.79 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
