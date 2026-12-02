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

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 1:07:44 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `cards.pickup.1`: take 1, piece 1, its sounding part 0.070 to 4.810 s; cut 0.060 to 4.840 s (4.780 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down (true peak -8.4 dB); `public/audio/opus/sfx/cards.pickup.1.ogg` (77148 bytes, decodes to 4.78 s); `public/audio/mp3/sfx/cards.pickup.1.mp3` (116372 bytes, decodes to 4.78 s)
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
