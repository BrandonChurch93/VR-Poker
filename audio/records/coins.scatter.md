# coins.scatter

- Row: `sound/sounds.json`, `coins.scatter` (group shop, order 2, kind one, 4 s, takes 2, keep 1)
- Source: where the coins land. When: quarters thrown or spilled
- Sounds like (the spec, not edited in the build): a handful of quarters scattering on a wood floor, a few spinning to rest
- Must not: a jackpot, a piggy bank shaken

## Take 1 (Dec 2, 2026, 10:23:07 AM MT)

- Why this call: take 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A handful of quarter coins scattering across a wooden floor, a few spinning and settling. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 4, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 45, charged 44 by the API's character-cost header; running total 9041 of 25000. The account read 91362 before and 91362 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:23:04 GMT; character-cost: 44; content-type: audio/pcm; content-length: 768000
- File kept: `audio/sfx/source/coins.scatter.take1.wav` (768044 bytes, sha256 e341f07db1ed254f); raw 16-bit PCM at 48000 Hz, read as 2 channels (4.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.64 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 4.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -1.0 dB; loudness -30.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 4.000 s against the row's 4 s (off by 0.000 s; allowed 0.400 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 20 sounding parts; the longest silence between two is 0.070 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2 (Dec 2, 2026, 10:23:17 AM MT)

- Why this call: take 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A handful of quarter coins scattering across a wooden floor, a few spinning and settling. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 4, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 45, charged 44 by the API's character-cost header; running total 9085 of 25000. The account read 91362 before and 91362 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:23:14 GMT; character-cost: 44; content-type: audio/pcm; content-length: 768000
- File kept: `audio/sfx/source/coins.scatter.take2.wav` (768044 bytes, sha256 237af7430b3fc4ee); raw 16-bit PCM at 48000 Hz, read as 2 channels (4.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.86 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 4.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -0.9 dB; loudness -31.1 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 4.000 s against the row's 4 s (off by 0.000 s; allowed 0.400 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 18 sounding parts; the longest silence between two is 0.040 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:23:20 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `coins.scatter.1`: held to the peak on the file that ships (Decision B59), at no cost: the shipped files' loudest decoded samples were opus -0.8 dB, mp3 -1.1 dB against the limit -1 dB; the lossless cut was turned down 0.3 dB in 1 step (each step: the overshoot then measured and 0.1 dB) and both sets encoded again; now opus -1.2 dB, mp3 -1.4 dB.
- `coins.scatter.1`: take 1, the whole take (4.000 s; its sound runs 0.11 to 3.51 s); not turned down or up (true peak -1 dB); `public/audio/opus/sfx/coins.scatter.1.ogg` (62944 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/coins.scatter.1.mp3` (97364 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `coins.scatter.1`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/coins.scatter.piece1.wav` (768044 bytes, sha256 6d05fd11149f6782); both sets are encoded from it with no filter added
- `coins.scatter.2`: held to the peak on the file that ships (Decision B59), at no cost: the shipped files' loudest decoded samples were opus -0.8 dB, mp3 -1.2 dB against the limit -1 dB; the lossless cut was turned down 0.3 dB in 1 step (each step: the overshoot then measured and 0.1 dB) and both sets encoded again; now opus -1.2 dB, mp3 -1.5 dB.
- `coins.scatter.2`: take 2, the whole take (4.000 s; its sound runs 0.07 to 3.67 s); turned down 0.1 dB (true peak -0.9 dB, over -1 dB); `public/audio/opus/sfx/coins.scatter.2.ogg` (62605 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/coins.scatter.2.mp3` (97364 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `coins.scatter.2`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/coins.scatter.piece2.wav` (768044 bytes, sha256 dc1d3177fddf5a2e); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
