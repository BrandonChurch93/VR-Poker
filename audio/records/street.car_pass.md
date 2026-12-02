# street.car_pass

- Row: `sound/sounds.json`, `street.car_pass` (group beds, order 3, kind one, 8 s, takes 2, keep 1)
- Source: the street beyond the wall. When: now and then, every few minutes
- Sounds like (the spec, not edited in the build): one car passing outside, muffled, left to right
- Must not: engine revs, tyre squeal, modern electric whine

## Take 1 (Dec 2, 2026, 1:34:18 AM MT)

- Why this call: take 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single 1980s sedan driving past outside, heard muffled through a wall from inside a room. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 8, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 89, charged 88 by the API's character-cost header; running total 3641 of 25000. The account read 96933 before and 96933 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:34:14 GMT; character-cost: 88; content-type: audio/pcm; content-length: 1536000
- File kept: `audio/sfx/source/street.car_pass.take1.wav` (1536044 bytes, sha256 617a2764ac8ee3c9); raw 16-bit PCM at 48000 Hz, read as 2 channels (8.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 8.000 s, 48000 Hz, 2 channels; loudest sample -23.5 dB; true peak -23.4 dB; loudness -37.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 8.000 s against the row's 8 s (off by 0.000 s; allowed 0.800 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -23.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2 (Dec 2, 2026, 1:34:26 AM MT)

- Why this call: take 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single 1980s sedan driving past outside, heard muffled through a wall from inside a room. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 8, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 89, charged 88 by the API's character-cost header; running total 3729 of 25000. The account read 96933 before and 96933 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:34:23 GMT; character-cost: 88; content-type: audio/pcm; content-length: 1536000
- File kept: `audio/sfx/source/street.car_pass.take2.wav` (1536044 bytes, sha256 bdbffb975ff0b009); raw 16-bit PCM at 48000 Hz, read as 2 channels (8.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 8.000 s, 48000 Hz, 2 channels; loudest sample -26.4 dB; true peak -26.4 dB; loudness -39.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 8.000 s against the row's 8 s (off by 0.000 s; allowed 0.800 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -26.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `street.car_pass.take2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A car driving on a wet road" (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Driving a car" (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Car driving on a wet road." (does not fail); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: one car passing outside, muffled, left to right. It must not be: engine revs, tyre squeal, modern electric whine.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `street.car_pass.take1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A vehicle passing by." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A car passing by." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A motor vehicle passing by." (does not fail); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: one car passing outside, muffled, left to right. It must not be: engine revs, tyre squeal, modern electric whine.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 3:30:07 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `street.car_pass.1`: take 1, the whole take (8.000 s; its sound runs 0.05 to 8 s); not turned down or up (true peak -23.4 dB); `public/audio/opus/sfx/street.car_pass.1.ogg` (117073 bytes, decodes to 8 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/street.car_pass.1.mp3` (193556 bytes, decodes to 8 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `street.car_pass.1`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/street.car_pass.piece1.wav` (1536044 bytes, sha256 617a2764ac8ee3c9); both sets are encoded from it with no filter added
- `street.car_pass.2`: take 2, the whole take (8.000 s; its sound runs 0.06 to 8 s); not turned down or up (true peak -26.4 dB); `public/audio/opus/sfx/street.car_pass.2.ogg` (113754 bytes, decodes to 8 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/street.car_pass.2.mp3` (193556 bytes, decodes to 8 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `street.car_pass.2`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/street.car_pass.piece2.wav` (1536044 bytes, sha256 bdbffb975ff0b009); both sets are encoded from it with no filter added
- `street.car_pass.1`: its loudness as the mix measures it (M31; `levelLufs` of tools/lib/mixer.mjs on the shipped file, decoded to one channel at 48 kHz): opus -40.2 LUFS (integrated, gated (BS.1770)), mp3 -40.5 LUFS (integrated, gated (BS.1770)). The row is a bed by the mix's rule (order 1, a loop, or the group beds).
- `street.car_pass.2`: its loudness as the mix measures it (M31; `levelLufs` of tools/lib/mixer.mjs on the shipped file, decoded to one channel at 48 kHz): opus -42.2 LUFS (integrated, gated (BS.1770)), mp3 -42.5 LUFS (integrated, gated (BS.1770)). The row is a bed by the mix's rule (order 1, a loop, or the group beds).
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
