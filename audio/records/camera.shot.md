# camera.shot

- Row: `sound/sounds.json`, `camera.shot` (group shop, order 2, kind one, 3 s, takes 2, keep 1)
- Source: the instant camera. When: a picture is taken
- Sounds like (the spec, not edited in the build): an instant camera firing: shutter clack, flash pop, then the motor pushing the print out
- Must not: a phone camera sound, a digital beep

## Take 1 (Dec 2, 2026, 10:23:56 AM MT)

- Why this call: take 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A 1980s instant camera taking a photo: shutter clack and flash pop, then the motor whirring as the print ejects. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 9151 of 25000. The account read 91197 before and 91197 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:23:53 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/camera.shot.take1.wav` (576044 bytes, sha256 8921d1d707a980fe); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.37 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -1.1 dB; true peak -0.8 dB; loudness -23.0 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: one sound, no hole: 8 sounding parts; the longest silence between two is 1.060 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2 (Dec 2, 2026, 10:24:05 AM MT)

- Why this call: take 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A 1980s instant camera taking a photo: shutter clack and flash pop, then the motor whirring as the print ejects. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 9184 of 25000. The account read 91197 before and 91197 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:24:02 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/camera.shot.take2.wav` (576044 bytes, sha256 9d41f48935b6698b); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.89 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -1.0 dB; loudness -23.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 16 sounding parts; the longest silence between two is 0.600 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `camera.shot.take1.wav`: the roads at no cost, tried with no call (Dec 2, 2026, 10:26:06 AM MT)

- The rule: `kit/addenda/008-no-cost-roads-before-a-remake.md`, section 3.2; the manager's calls M16, M44 and M47 (the row: M47); the lead's Decisions B22 and B141
- The row: its words name sounds that come apart in time (the manager's call M47). Sounds like (the spec, not edited): an instant camera firing: shutter clack, flash pop, then the motor pushing the print out. Must not: a phone camera sound, a digital beep
- MEASURED: 8 sounding parts; one silence over 0.75 s, of 1.06 s; the last sound stands at 2.18 s for 0.080 s. The config's oneSilenceMaxSeconds is 0.75 s; a row's own number may be 1.5 s at the most
  - FAIL: one sound, no hole, as the take came back: 8 sounding parts; the longest silence between two is 1.060 s (allowed 0.75 s)
- The first road (the row's own number): open by the measure; closed by the blind description. The take is not cut inside
- The blind descriptions, word for word (STATED by a tool, not a hearing): Camera shutter clicking.
- Why no road passes: the blind descriptions miss two of the three sounds the row names (the flash pop and the motor pushing the print out): two of three say only a camera shutter clicking, and the third names beeping, which must_not forbids (a digital beep). Three asks, made together, Dec 2, 2026, 10:25 AM MT; all three answers: "Camera shutter clicking."; "Camera shutter clicking."; "A camera taking a picture and beeping."
- Written on the take's ledger row: check not passed: one sound, no hole; no cut of the take passes. Its one remake is due now. No call was made and no credits were spent
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 1, the remake (Dec 2, 2026, 10:27:53 AM MT)

- Why this call: remake of take 1 of 2: failed check, one sound, no hole
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A 1980s instant camera taking a photo: shutter clack and flash pop, then the motor whirring as the print ejects. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices. Every sound named here is heard, each closely after the one before, with no long silence between them." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Length of the prompt sent: 300 characters
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 9317 of 25000. The account read 91031 before and 91031 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:27:50 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/camera.shot.take1.remake.wav` (576044 bytes, sha256 1d421b4ae6fd4ae3); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.71 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -0.8 dB; true peak -0.7 dB; loudness -22.2 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -0.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 24 sounding parts; the longest silence between two is 0.470 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:27:55 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `camera.shot.1`: take 1, the whole take (3.000 s; its sound runs 0.03 to 2.35 s); turned down 0.4 dB (true peak -0.7 dB, over -1 dB); `public/audio/opus/sfx/camera.shot.1.ogg` (47232 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/camera.shot.1.mp3` (73172 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `camera.shot.1`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/camera.shot.piece1.wav` (576044 bytes, sha256 4746804e86c6a6dc); both sets are encoded from it with no filter added
- `camera.shot.2`: held to the peak on the file that ships (Decision B59), at no cost: the shipped files' loudest decoded samples were opus -0.9 dB, mp3 -0.8 dB against the limit -1 dB; the lossless cut was turned down 0.3 dB in 1 step (each step: the overshoot then measured and 0.1 dB) and both sets encoded again; now opus -1.2 dB, mp3 -1.4 dB.
- `camera.shot.2`: take 2, the whole take (3.000 s; its sound runs 0.03 to 1.88 s); not turned down or up (true peak -1 dB); `public/audio/opus/sfx/camera.shot.2.ogg` (48565 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/camera.shot.2.mp3` (73172 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `camera.shot.2`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/camera.shot.piece2.wav` (576044 bytes, sha256 065de260831cfe22); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
