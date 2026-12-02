# ext.end

- Row: `sound/sounds.json`, `ext.end` (group shop, order 3, kind one, 1.5 s, takes 1, keep 1)
- Source: the nozzle. When: the blast stops
- Sounds like (the spec, not edited in the build): the blast cutting off with a short dying sputter
- Must not: a balloon

## Take 1 (Dec 2, 2026, 10:33:30 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A fire extinguisher discharge cutting off with a short dying sputter. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 10218 of 25000. The account read 90429 before and 90429 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:33:27 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/ext.end.take1.wav` (284204 bytes, sha256 aadea1ab5a90e217); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.94 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -0.0 dB; true peak 0.0 dB; loudness -9.6 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:33:31 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `ext.end`: held to the peak on the file that ships (Decision B59), at no cost: the shipped files' loudest decoded samples were opus -1.3 dB, mp3 -0.8 dB against the limit -1 dB; the lossless cut was turned down 0.3 dB in 1 step (each step: the overshoot then measured and 0.1 dB) and both sets encoded again; now opus -1.4 dB, mp3 -1.3 dB.
- `ext.end`: take 1, the whole take (1.480 s; its sound runs 0 to 1.32 s); turned down 1 dB (true peak 0 dB, over -1 dB); `public/audio/opus/sfx/ext.end.ogg` (22106 bytes, decodes to 1.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/ext.end.mp3` (36884 bytes, decodes to 1.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `ext.end`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/ext.end.piece1.wav` (284204 bytes, sha256 8dff0931a07f2adb); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
