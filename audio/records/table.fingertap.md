# table.fingertap

- Row: `sound/sounds.json`, `table.fingertap` (group cards, order 3, kind one, 0.5 s, takes 1, keep 1)
- Source: Donnie's two fingers on the rail. When: each knock of Donnie's drumming (the script's row F1.44, "drumming on the table with two fingers"; his business `drum the rail`): one tap on the rail at each of its six knock marks
- Sounds like (the spec, not edited in the build): one fingertip tapped once on the padded leather rail of a card table: one light, dull tap
- Must not: a knuckle knock, a drum, bare wood, a fingernail click, more than one tap

## Take 1 (Dec 8, 2026, 6:02:26 PM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One fingertip tapping once on the padded leather rail of a card table, a single light, dull tap. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 0.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 6, charged 6 by the API's character-cost header; running total 25356 of 26400. The account read 61029 before and 61029 after (a drop of 0). That is 12.00 credits a second asked for, 12.50 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 09 Dec 2026 01:02:20 GMT; character-cost: 6; content-type: audio/pcm; content-length: 92160
- File kept: `audio/sfx/source/table.fingertap.take1.wav` (92204 bytes, sha256 a0135b9f955ebc5b); raw 16-bit PCM at 48000 Hz, read as 2 channels (0.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.78 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 0.480 s, 48000 Hz, 2 channels; loudest sample -8.7 dB; true peak -8.6 dB; loudness -31.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 0.480 s against the row's 0.5 s (off by 0.020 s; allowed 0.050 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -8.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.140 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 8, 2026, 6:32:11 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `table.fingertap` IS A HEAD CUT, not the take as it was bought (the lead's ruling B4321, Dec 8, 2026): the take `table.fingertap.take1.wav` (sha256 a0135b9f955ebc5b) holds its sound late (MEASURED: its first sample at or over -40 dB stands at 0.2200 s, its loudest at 0.2259 s), and the game starts a file on the tick of the thing seen. What ships is made from it at no call: the take's samples from 0.2150 s to its end; the 0.2150 s before are left out; a straight rise from nothing over the first 0.002 s of the new head; no gain, no filter, the tail whole; then 0.215 s of digital silence (every sample 0) after the cut's end, to 0.48 s, the take's own length (the lead's ruling B4338 (1), Dec 8, 2026): bare, the cut is 0.265 s. The take's first 0.03 s hold a sounding part of their own (peak -35.1 dB at 0.025 s, 26.4 dB under the loudest); it goes out with the head, and what it was stays UNKNOWN. The take's file is not changed; no second call. How the cut sounds is UNKNOWN: nobody in the build can hear
- Take 1: the take as it was bought, by the kit's four checks: PASS: length: 0.480 s against the row's 0.5 s (off by 0.020 s; allowed 0.050 s); PASS: no clipping: 0 runs of 3 or more samples at full scale; PASS: not silent: the loudest peak is -8.7 dB (silent is under -45 dB: kit/addenda/007, M13); PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.140 s (allowed 0.75 s)
- Take 1: the kit's four checks on the cut (0.480 s): PASS: length: 0.480 s against the row's 0.5 s (off by 0.020 s; allowed 0.050 s); PASS: no clipping: 0 runs of 3 or more samples at full scale; PASS: not silent: the loudest peak is -8.7 dB (silent is under -45 dB: kit/addenda/007, M13); PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- `table.fingertap`: take 1, the head cut of the take (0.480 s; its sound runs 0 to 0.13 s); not turned down or up (true peak -8.6 dB); `public/audio/opus/sfx/table.fingertap.ogg` (5526 bytes, decodes to 0.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/table.fingertap.mp3` (12692 bytes, decodes to 0.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `table.fingertap`: its own lossless cut, holding what ships (the take from 0.2150 s on, with its silence after it, at the level that ships): `audio/sfx/cuts/table.fingertap.piece1.wav` (92204 bytes, sha256 43d3797f7a18bf37); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
