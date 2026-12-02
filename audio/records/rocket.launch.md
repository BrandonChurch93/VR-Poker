# rocket.launch

- Row: `sound/sounds.json`, `rocket.launch` (group shop, order 2, kind one, 3 s, takes 2, keep 1)
- Source: the bottle rocket. When: a bottle rocket goes
- Sounds like (the spec, not edited in the build): a bottle rocket: fuse, a thin rising whistle, a sharp pop
- Must not: a missile, a big firework boom

## Take 1 (Dec 2, 2026, 10:32:17 AM MT)

- Why this call: take 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small bottle rocket firework: fuse hiss, a thin rising whistle, then one sharp pop, indoors. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 9996 of 25000. The account read 90429 before and 90429 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:32:12 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/rocket.launch.take1.wav` (576044 bytes, sha256 4606d74fd81a5730); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -0.3 dB; true peak -0.2 dB; loudness -25.7 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: one sound, no hole: 4 sounding parts; the longest silence between two is 1.820 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2 (Dec 2, 2026, 10:32:28 AM MT)

- Why this call: take 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small bottle rocket firework: fuse hiss, a thin rising whistle, then one sharp pop, indoors. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 10029 of 25000. The account read 90429 before and 90429 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:32:23 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/rocket.launch.take2.wav` (576044 bytes, sha256 89e359116dacb388); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.74 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -0.9 dB; loudness -29.4 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: one sound, no hole: 6 sounding parts; the longest silence between two is 1.270 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:32:30 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `rocket.launch.1`: take 1, the whole take (3.000 s; its sound runs 0.04 to 2.39 s); turned down 0.8 dB (true peak -0.2 dB, over -1 dB); `public/audio/opus/sfx/rocket.launch.1.ogg` (46858 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/rocket.launch.1.mp3` (73172 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `rocket.launch.1`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/rocket.launch.piece1.wav` (576044 bytes, sha256 0c41a085dd199b47); both sets are encoded from it with no filter added
- `rocket.launch.2`: take 2, the whole take (3.000 s; its sound runs 0.03 to 2.24 s); turned down 0.1 dB (true peak -0.9 dB, over -1 dB); `public/audio/opus/sfx/rocket.launch.2.ogg` (47119 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/rocket.launch.2.mp3` (73172 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `rocket.launch.2`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/rocket.launch.piece2.wav` (576044 bytes, sha256 427962ed764d1448); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
