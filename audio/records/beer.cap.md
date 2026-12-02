# beer.cap

- Row: `sound/sounds.json`, `beer.cap` (group drinks, order 2, kind one, 2 s, takes 2, keep 1)
- Source: the beer bottle and the opener. When: the cap comes off
- Sounds like (the spec, not edited in the build): a crown cap pried off with a steel opener: a short hiss and the cap tinking down
- Must not: a can tab, a champagne cork

## Take 1 (Dec 2, 2026, 1:27:31 AM MT)

- Why this call: take 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A crown cap pried off a cold glass beer bottle with a steel opener, short hiss, the cap tinking onto wood. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 2, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 22, charged 22 by the API's character-cost header; running total 3150 of 25000. The account read 97495 before and 97495 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:27:27 GMT; character-cost: 22; content-type: audio/pcm; content-length: 384000
- File kept: `audio/sfx/source/beer.cap.take1.wav` (384044 bytes, sha256 f50f2299bfc20819); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.20 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 2.000 s, 48000 Hz, 2 channels; loudest sample -0.6 dB; true peak -0.2 dB; loudness -18.7 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.000 s against the row's 2 s (off by 0.000 s; allowed 0.200 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -0.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.550 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2 (Dec 2, 2026, 1:27:39 AM MT)

- Why this call: take 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A crown cap pried off a cold glass beer bottle with a steel opener, short hiss, the cap tinking onto wood. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 2, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 22, charged 22 by the API's character-cost header; running total 3172 of 25000. The account read 97495 before and 97165 after (a drop of 330). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:27:35 GMT; character-cost: 22; content-type: audio/pcm; content-length: 384000
- File kept: `audio/sfx/source/beer.cap.take2.wav` (384044 bytes, sha256 f092c996d5270223); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.21 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 2.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -0.8 dB; loudness -18.8 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.000 s against the row's 2 s (off by 0.000 s; allowed 0.200 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: one sound, no hole: 2 sounding parts; the longest silence between two is 0.860 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2, the remake (Dec 2, 2026, 1:27:47 AM MT)

- Why this call: remake of take 2 of 2: failed check, one sound, no hole
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A crown cap pried off a cold glass beer bottle with a steel opener, short hiss, the cap tinking onto wood. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices. One single continuous sound from start to finish, with no pause in it." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Settings: duration_seconds 2, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 22, charged 22 by the API's character-cost header; running total 3194 of 25000. The account read 97165 before and 97165 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:27:44 GMT; character-cost: 22; content-type: audio/pcm; content-length: 384000
- File kept: `audio/sfx/source/beer.cap.take2.remake.wav` (384044 bytes, sha256 951bc26bccce8493); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.26 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 2.000 s, 48000 Hz, 2 channels; loudest sample -0.0 dB; true peak 0.0 dB; loudness -16.5 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.000 s against the row's 2 s (off by 0.000 s; allowed 0.200 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -0.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: one sound, no hole: 2 sounding parts; the longest silence between two is 0.990 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 1:27:49 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `beer.cap.1`: take 1, the whole take (2.000 s; its sound runs 0.17 to 1.61 s); turned down 0.8 dB (true peak -0.2 dB, over -1 dB); `public/audio/opus/sfx/beer.cap.1.ogg` (28535 bytes, decodes to 2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/beer.cap.1.mp3` (49556 bytes, decodes to 2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `beer.cap.2`: take 2, the whole take (2.000 s; its sound runs 0.08 to 1.63 s); turned down 1 dB (true peak 0 dB, over -1 dB); `public/audio/opus/sfx/beer.cap.2.ogg` (28495 bytes, decodes to 2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/beer.cap.2.mp3` (49556 bytes, decodes to 2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
