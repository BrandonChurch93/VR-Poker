# clip.off

- Row: `sound/sounds.json`, `clip.off` (group shop, order 3, kind one, 1 s, takes 1, keep 1)
- Source: the clippers. When: the clippers are switched off
- Sounds like (the spec, not edited in the build): the buzz stopping with a click
- Must not: a power-down whine

## Take 1 (Dec 2, 2026, 10:36:03 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "An electric hair clipper switched off, the buzz stopping with a click. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 10488 of 25000. The account read 89838 before and 89838 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:35:59 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/clip.off.take1.wav` (192044 bytes, sha256 a57c511859086d63); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -8.8 dB; true peak -7.9 dB; loudness -36.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -14.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:36:04 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `clip.off`: take 1, the whole take (1.000 s; its sound runs 0.09 to 0.93 s); not turned down or up (true peak -7.9 dB); `public/audio/opus/sfx/clip.off.ogg` (16571 bytes, decodes to 1 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/clip.off.mp3` (25364 bytes, decodes to 1 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `clip.off`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/clip.off.piece1.wav` (192044 bytes, sha256 a57c511859086d63); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
