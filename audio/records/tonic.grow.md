# tonic.grow

- Row: `sound/sounds.json`, `tonic.grow` (group shop, order 2, kind one, 3 s, takes 2, keep 1)
- Source: the man's head. When: hair comes in after the tonic
- Sounds like (the spec, not edited in the build): a soft fizzing on the scalp, then the dry rustle of thick hair being pushed through by fingers
- Must not: a magic sparkle, a slide whistle, a cartoon pop, anything musical

## Take 1 (Dec 2, 2026, 10:36:51 AM MT)

- Why this call: take 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A soft fizzing effervescence for one second, then the dry rustle of thick hair being pushed through with fingers. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 10621 of 25000. The account read 89838 before and 89838 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:36:47 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/tonic.grow.take1.wav` (576044 bytes, sha256 db939bbc9ee31635); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.96 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -26.8 dB; true peak -26.8 dB; loudness -42.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -29.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2 (Dec 2, 2026, 10:37:00 AM MT)

- Why this call: take 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A soft fizzing effervescence for one second, then the dry rustle of thick hair being pushed through with fingers. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 10654 of 25000. The account read 89838 before and 89838 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:36:57 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/tonic.grow.take2.wav` (576044 bytes, sha256 24e32b3e18246ce7); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.94 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -31.5 dB; true peak -31.3 dB; loudness -46.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -33.7 dB (silent is under -45 dB: kit/addenda/007, M13); QUIET: under -30 dB, so it is turned up at no cost when it is kept, not remade
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.010 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:37:02 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `tonic.grow.1`: take 1, the whole take (3.000 s; its sound runs 0.1 to 2.94 s); not turned down or up (true peak -26.8 dB); `public/audio/opus/sfx/tonic.grow.1.ogg` (44450 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/tonic.grow.1.mp3` (73172 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `tonic.grow.1`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/tonic.grow.piece1.wav` (576044 bytes, sha256 db939bbc9ee31635); both sets are encoded from it with no filter added
- `tonic.grow.2`: take 2, the whole take (3.000 s; its sound runs 0.12 to 3 s); TURNED UP 3.8 dB at no cost (a quiet take: its loudest sample is -33.7 dB, under -30 dB and not under -45 dB; kit/addenda/007, M13); `public/audio/opus/sfx/tonic.grow.2.ogg` (44540 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/tonic.grow.2.mp3` (73172 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `tonic.grow.2`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/tonic.grow.piece2.wav` (576044 bytes, sha256 a247ebaa9a287a0b); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
