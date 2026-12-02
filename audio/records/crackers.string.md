# crackers.string

- Row: `sound/sounds.json`, `crackers.string` (group shop, order 2, kind one, 4 s, takes 2, keep 1)
- Source: where the string lies. When: a string of firecrackers goes off
- Sounds like (the spec, not edited in the build): a string of small firecrackers in a small room: fast sharp cracks, uneven, a last straggler
- Must not: gunfire, big explosions, echoing canyon

## Take 1 (Dec 2, 2026, 10:31:28 AM MT)

- Why this call: take 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A string of small firecrackers going off indoors in a small room, fast uneven sharp cracks for three seconds, one last straggler. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 4, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 45, charged 44 by the API's character-cost header; running total 9886 of 25000. The account read 90715 before and 90715 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:31:24 GMT; character-cost: 44; content-type: audio/pcm; content-length: 768000
- File kept: `audio/sfx/source/crackers.string.take1.wav` (768044 bytes, sha256 cb38ffaa58d19567); raw 16-bit PCM at 48000 Hz, read as 2 channels (4.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.97 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 4.000 s, 48000 Hz, 2 channels; loudest sample -1.7 dB; true peak -1.5 dB; loudness -16.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 4.000 s against the row's 4 s (off by 0.000 s; allowed 0.400 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 10 sounding parts; the longest silence between two is 0.090 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2 (Dec 2, 2026, 10:31:38 AM MT)

- Why this call: take 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A string of small firecrackers going off indoors in a small room, fast uneven sharp cracks for three seconds, one last straggler. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 4, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 45, charged 44 by the API's character-cost header; running total 9930 of 25000. The account read 90429 before and 90429 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:31:35 GMT; character-cost: 44; content-type: audio/pcm; content-length: 768000
- File kept: `audio/sfx/source/crackers.string.take2.wav` (768044 bytes, sha256 d0f5bae23df7e09b); raw 16-bit PCM at 48000 Hz, read as 2 channels (4.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 4.000 s, 48000 Hz, 2 channels; loudest sample -4.5 dB; true peak -4.4 dB; loudness -17.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 4.000 s against the row's 4 s (off by 0.000 s; allowed 0.400 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -8.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.040 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:31:40 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `crackers.string.1`: take 1, the whole take (4.000 s; its sound runs 0.18 to 2.82 s); not turned down or up (true peak -1.5 dB); `public/audio/opus/sfx/crackers.string.1.ogg` (61167 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/crackers.string.1.mp3` (97364 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `crackers.string.1`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/crackers.string.piece1.wav` (768044 bytes, sha256 cb38ffaa58d19567); both sets are encoded from it with no filter added
- `crackers.string.2`: take 2, the whole take (4.000 s; its sound runs 0.11 to 2.93 s); not turned down or up (true peak -4.4 dB); `public/audio/opus/sfx/crackers.string.2.ogg` (64984 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/crackers.string.2.mp3` (97364 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `crackers.string.2`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/crackers.string.piece2.wav` (768044 bytes, sha256 d0f5bae23df7e09b); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
