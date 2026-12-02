# tonic.splash

- Row: `sound/sounds.json`, `tonic.splash` (group shop, order 2, kind one, 3 s, takes 2, keep 1)
- Source: the man's head. When: tonic is shaken onto a man's head
- Sounds like (the spec, not edited in the build): a thin liquid shaken out of a small bottle onto a scalp in three or four splashes
- Must not: a bucket, a shower

## Take 1 (Dec 2, 2026, 10:36:30 AM MT)

- Why this call: take 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A thin liquid shaken out of a small glass bottle onto a person's head in a few short splashes. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 10555 of 25000. The account read 89838 before and 89838 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:36:27 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/tonic.splash.take1.wav` (576044 bytes, sha256 64b3a8fd41dcf086); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.84 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -1.4 dB; true peak -1.3 dB; loudness -26.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 6 sounding parts; the longest silence between two is 0.090 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2 (Dec 2, 2026, 10:36:40 AM MT)

- Why this call: take 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A thin liquid shaken out of a small glass bottle onto a person's head in a few short splashes. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 10588 of 25000. The account read 89838 before and 89838 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:36:37 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/tonic.splash.take2.wav` (576044 bytes, sha256 e0a6538042bd266f); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.53 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -14.3 dB; true peak -14.2 dB; loudness -36.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -14.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 22 sounding parts; the longest silence between two is 0.190 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:36:42 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `tonic.splash.1`: take 1, the whole take (3.000 s; its sound runs 0.98 to 1.78 s); not turned down or up (true peak -1.3 dB); `public/audio/opus/sfx/tonic.splash.1.ogg` (48962 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/tonic.splash.1.mp3` (73172 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `tonic.splash.1`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/tonic.splash.piece1.wav` (576044 bytes, sha256 64b3a8fd41dcf086); both sets are encoded from it with no filter added
- `tonic.splash.2`: take 2, the whole take (3.000 s; its sound runs 0.08 to 2.92 s); not turned down or up (true peak -14.2 dB); `public/audio/opus/sfx/tonic.splash.2.ogg` (52768 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/tonic.splash.2.mp3` (73172 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `tonic.splash.2`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/tonic.splash.piece2.wav` (576044 bytes, sha256 e0a6538042bd266f); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
