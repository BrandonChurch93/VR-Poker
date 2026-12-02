# fan.tick

- Row: `sound/sounds.json`, `fan.tick` (group beds, order 1, kind perf, 4 s, takes 1, keep 3)
- Source: the ceiling fan. When: once on every turn, in step with the blade the player can see wobble
- Sounds like (the spec, not edited in the build): a small dry metal tick from a loose fan mount
- Must not: a clock tick, a click with pitch, anything electronic

## Take 1 (Dec 1, 2026, 11:33:18 PM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A loose ceiling fan mount ticking once per turn, small dry metal ticks about one second apart. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 4, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 160, charged 44 by the API's character-cost header; running total 44 of 25000. The account read 100315 before and 100315 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 06:33:14 GMT; character-cost: 44; content-type: audio/pcm; content-length: 768000
- File kept: `audio/sfx/source/fan.tick.take1.wav` (768044 bytes, sha256 08fcfc3cb7f8b4dd); raw 16-bit PCM at 48000 Hz, read as 2 channels (4.000 s that way; raw sound carries no header, so the channel count is told from the length asked for)
- Measured: 4.000 s, 48000 Hz, 2 channels; loudest sample -8.5 dB; true peak -8.3 dB; loudness -31.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 4.000 s against the row's 4 s (off by 0.000 s; allowed 0.400 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -9.1 dB (must be above -30 dB)
  - FAIL: separate pieces: 2 pieces found at silences of 0.3 s or longer (the row keeps 3): 0.15 to 0.30 s, 0.66 to 3.82 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.15 to 0.30 s; 2: 0.66 to 3.82 s
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)
