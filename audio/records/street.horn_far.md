# street.horn_far

- Row: `sound/sounds.json`, `street.horn_far` (group beds, order 3, kind one, 3 s, takes 1, keep 1)
- Source: the street beyond the wall. When: rarely
- Sounds like (the spec, not edited in the build): one far-off car horn, two blocks away, muffled
- Must not: a close horn, a comic honk

## Take 1 (Dec 2, 2026, 1:34:36 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single distant car horn several blocks away at night, heard muffled from indoors. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 3762 of 25000. The account read 96933 before and 96933 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:34:32 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/street.horn_far.take1.wav` (576044 bytes, sha256 6630f10cd3cf40eb); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -20.7 dB; true peak -20.7 dB; loudness -38.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -24.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.020 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `street.horn_far.take1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Car horn honking" (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A car horn honking." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A car horn honking." (does not fail); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: one far-off car horn, two blocks away, muffled. It must not be: a close horn, a comic honk.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:29:49 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `street.horn_far`: take 1, the whole take (3.000 s; its sound runs 0.09 to 2.94 s); not turned down or up (true peak -20.7 dB); `public/audio/opus/sfx/street.horn_far.ogg` (45387 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/street.horn_far.mp3` (73172 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `street.horn_far`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/street.horn_far.piece1.wav` (576044 bytes, sha256 6630f10cd3cf40eb); both sets are encoded from it with no filter added
- `street.horn_far`: its loudness as the mix measures it (M31; `levelLufs` of tools/lib/mixer.mjs on the shipped file, decoded to one channel at 48 kHz): opus -46.1 LUFS (integrated, gated (BS.1770)), mp3 -46.4 LUFS (integrated, gated (BS.1770)). The row is a bed by the mix's rule (order 1, a loop, or the group beds).
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
