# crackers.fuse

- Row: `sound/sounds.json`, `crackers.fuse` (group shop, order 2, kind one, 2 s, takes 1, keep 1)
- Source: the fuse. When: a fuse is lit
- Sounds like (the spec, not edited in the build): a paper fuse fizzing
- Must not: a bomb timer

## Take 1 (Dec 2, 2026, 10:30:25 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A short paper firework fuse burning, fast fizzing hiss. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 2, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 23, charged 22 by the API's character-cost header; running total 9809 of 25000. The account read 90715 before and 90715 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:30:21 GMT; character-cost: 22; content-type: audio/pcm; content-length: 384000
- File kept: `audio/sfx/source/crackers.fuse.take1.wav` (384044 bytes, sha256 5b435cdffd134771); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.63 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 2.000 s, 48000 Hz, 2 channels; loudest sample -5.4 dB; true peak -5.3 dB; loudness -16.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.000 s against the row's 2 s (off by 0.000 s; allowed 0.200 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -6.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:30:26 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `crackers.fuse`: take 1, the whole take (2.000 s; its sound runs 0 to 1.75 s); not turned down or up (true peak -5.3 dB); `public/audio/opus/sfx/crackers.fuse.ogg` (25699 bytes, decodes to 2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/crackers.fuse.mp3` (49556 bytes, decodes to 2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `crackers.fuse`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/crackers.fuse.piece1.wav` (384044 bytes, sha256 5b435cdffd134771); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
