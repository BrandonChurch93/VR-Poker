# rocket.skitter

- Row: `sound/sounds.json`, `rocket.skitter` (group shop, order 3, kind one, 3 s, takes 1, keep 1)
- Source: the rocket along the wall. When: the rocket runs around the room
- Sounds like (the spec, not edited in the build): a bottle rocket fizzing along a wall and knocking into things
- Must not: a jet

## Take 1 (Dec 2, 2026, 10:32:39 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small bottle rocket skittering and fizzing along a wall indoors, knocking into objects before popping. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 10062 of 25000. The account read 90429 before and 90429 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:32:35 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/rocket.skitter.take1.wav` (576044 bytes, sha256 3523918296a11422); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -0.2 dB; true peak -0.2 dB; loudness -15.5 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -5.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.010 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:32:40 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `rocket.skitter`: held to the peak on the file that ships (Decision B59), at no cost: the shipped files' loudest decoded samples were opus -1 dB, mp3 -0.5 dB against the limit -1 dB; the lossless cut was turned down 0.6 dB in 1 step (each step: the overshoot then measured and 0.1 dB) and both sets encoded again; now opus -1.5 dB, mp3 -1.2 dB.
- `rocket.skitter`: take 1, the whole take (3.000 s; its sound runs 0.17 to 2.6 s); turned down 0.8 dB (true peak -0.2 dB, over -1 dB); `public/audio/opus/sfx/rocket.skitter.ogg` (44725 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/rocket.skitter.mp3` (73172 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `rocket.skitter`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/rocket.skitter.piece1.wav` (576044 bytes, sha256 9cf06892fbc06c62); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
