# shop.under

- Row: `sound/sounds.json`, `shop.under` (group shop, order 2, kind one, 2.5 s, takes 2, keep 1)
- Source: under Sal's side of the table. When: Sal reaches under the table for what was bought
- Sounds like (the spec, not edited in the build): a man rummaging in a wooden crate under a table: things shifting, something lifted out
- Must not: a toolbox crash

## Take 1 (Dec 2, 2026, 10:17:37 AM MT)

- Why this call: take 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A man rummaging briefly in a wooden crate of assorted objects under a table and lifting one out. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 2.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 28, charged 28 by the API's character-cost header; running total 8642 of 25000. The account read 91742 before and 91701 after (a drop of 41). That is 11.20 credits a second asked for, 11.29 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:17:31 GMT; character-cost: 28; content-type: audio/pcm; content-length: 476160
- File kept: `audio/sfx/source/shop.under.take1.wav` (476204 bytes, sha256 2b139a449fb449e6); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.68 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 2.480 s, 48000 Hz, 2 channels; loudest sample -14.6 dB; true peak -14.5 dB; loudness -32.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.480 s against the row's 2.5 s (off by 0.020 s; allowed 0.250 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -14.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 7 sounding parts; the longest silence between two is 0.070 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2 (Dec 2, 2026, 10:17:47 AM MT)

- Why this call: take 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A man rummaging briefly in a wooden crate of assorted objects under a table and lifting one out. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 2.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 28, charged 28 by the API's character-cost header; running total 8670 of 25000. The account read 91701 before and 91701 after (a drop of 0). That is 11.20 credits a second asked for, 11.29 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:17:44 GMT; character-cost: 28; content-type: audio/pcm; content-length: 476160
- File kept: `audio/sfx/source/shop.under.take2.wav` (476204 bytes, sha256 38cdefcf988fdf5d); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.87 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 2.480 s, 48000 Hz, 2 channels; loudest sample -0.9 dB; true peak -0.8 dB; loudness -24.3 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.480 s against the row's 2.5 s (off by 0.020 s; allowed 0.250 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 10 sounding parts; the longest silence between two is 0.180 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:17:49 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `shop.under.1`: take 1, the whole take (2.480 s; its sound runs 0.09 to 2.37 s); not turned down or up (true peak -14.5 dB); `public/audio/opus/sfx/shop.under.1.ogg` (33177 bytes, decodes to 2.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/shop.under.1.mp3` (61076 bytes, decodes to 2.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `shop.under.1`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/shop.under.piece1.wav` (476204 bytes, sha256 2b139a449fb449e6); both sets are encoded from it with no filter added
- `shop.under.2`: held to the peak on the file that ships (Decision B59), at no cost: the shipped files' loudest decoded samples were opus -0.9 dB, mp3 -1.3 dB against the limit -1 dB; the lossless cut was turned down 0.2 dB in 1 step (each step: the overshoot then measured and 0.1 dB) and both sets encoded again; now opus -1 dB, mp3 -1.5 dB.
- `shop.under.2`: take 2, the whole take (2.480 s; its sound runs 0.1 to 2.24 s); turned down 0.2 dB (true peak -0.8 dB, over -1 dB); `public/audio/opus/sfx/shop.under.2.ogg` (39917 bytes, decodes to 2.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/shop.under.2.mp3` (61076 bytes, decodes to 2.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `shop.under.2`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/shop.under.piece2.wav` (476204 bytes, sha256 1e2f2194e93e9329); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
