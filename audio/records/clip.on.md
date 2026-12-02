# clip.on

- Row: `sound/sounds.json`, `clip.on` (group shop, order 2, kind one, 1.5 s, takes 1, keep 1)
- Source: the clippers. When: the clippers are switched on
- Sounds like (the spec, not edited in the build): a switch click and a 1980s electric hair clipper starting to buzz
- Must not: a drill, a chainsaw

## Take 1 (Dec 2, 2026, 10:35:29 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A 1980s electric barber hair clipper switched on, a click and the motor starting to buzz. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 10323 of 25000. The account read 90086 before and 90086 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:35:26 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/clip.on.take1.wav` (284204 bytes, sha256 e02d4fb26300074a); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.84 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -15.6 dB; true peak -15.4 dB; loudness -39.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -16.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:35:30 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `clip.on`: take 1, the whole take (1.480 s; its sound runs 0.05 to 1.44 s); not turned down or up (true peak -15.4 dB); `public/audio/opus/sfx/clip.on.ogg` (26929 bytes, decodes to 1.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/clip.on.mp3` (36884 bytes, decodes to 1.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `clip.on`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/clip.on.piece1.wav` (284204 bytes, sha256 e02d4fb26300074a); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
