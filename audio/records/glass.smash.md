# glass.smash

- Row: `sound/sounds.json`, `glass.smash` (group drinks, order 2, kind one, 2.5 s, takes 2, keep 1)
- Source: where the glass lands. When: a tumbler breaks
- Sounds like (the spec, not edited in the build): a thick tumbler breaking on a hard floor: short, heavy, few pieces
- Must not: a wine glass, a light bulb

## Take 1 (Dec 2, 2026, 1:28:31 AM MT)

- Why this call: take 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A thick whiskey tumbler shattering on a hard floor, short heavy break, a few pieces settling. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 2.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 28, charged 28 by the API's character-cost header; running total 3354 of 25000. The account read 97165 before and 97165 after (a drop of 0). That is 11.20 credits a second asked for, 11.29 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:28:28 GMT; character-cost: 28; content-type: audio/pcm; content-length: 476160
- File kept: `audio/sfx/source/glass.smash.take1.wav` (476204 bytes, sha256 7508d0b423baf4b5); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 2.480 s, 48000 Hz, 2 channels; loudest sample -0.9 dB; true peak -0.9 dB; loudness -23.4 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.480 s against the row's 2.5 s (off by 0.020 s; allowed 0.250 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 8 sounding parts; the longest silence between two is 0.190 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2 (Dec 2, 2026, 1:33:34 AM MT)

- Why this call: retry of take 2 of 2: the call before gave no kept take, see its row
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A thick whiskey tumbler shattering on a hard floor, short heavy break, a few pieces settling. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 2.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 28, charged 28 by the API's character-cost header; running total 3410 of 25000. The account read 96933 before and 96933 after (a drop of 0). That is 11.20 credits a second asked for, 11.29 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:33:31 GMT; character-cost: 28; content-type: audio/pcm; content-length: 476160
- File kept: `audio/sfx/source/glass.smash.take2.wav` (476204 bytes, sha256 4315171994e438ee); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.92 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 2.480 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -0.8 dB; loudness -24.8 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.480 s against the row's 2.5 s (off by 0.020 s; allowed 0.250 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 11 sounding parts; the longest silence between two is 0.150 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `glass.smash.take1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Glass breaking." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Glass breaking." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Glass breaking." (does not fail); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a thick tumbler breaking on a hard floor: short, heavy, few pieces. It must not be: a wine glass, a light bulb.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `glass.smash.take2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Glass shattering." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Glass shattering." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Glass breaking." (does not fail); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a thick tumbler breaking on a hard floor: short, heavy, few pieces. It must not be: a wine glass, a light bulb.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 5:15:15 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `glass.smash.1`: held to the peak on the file that ships (Decision B59), at no cost: the shipped files' loudest decoded samples were opus -0.7 dB, mp3 -1.1 dB against the limit -1 dB; the lossless cut was turned down 0.8 dB in 2 steps (each step: the overshoot then measured and 0.1 dB) and both sets encoded again; now opus -1.5 dB, mp3 -1.8 dB.
- `glass.smash.1`: take 1, the whole take (2.480 s; its sound runs 0 to 1.55 s); turned down 0.1 dB (true peak -0.9 dB, over -1 dB); `public/audio/opus/sfx/glass.smash.1.ogg` (42217 bytes, decodes to 2.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/glass.smash.1.mp3` (61076 bytes, decodes to 2.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `glass.smash.1`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/glass.smash.piece1.wav` (476204 bytes, sha256 55bf1b214cc94c97); both sets are encoded from it with no filter added
- `glass.smash.2`: take 2, the whole take (2.480 s; its sound runs 0 to 1.81 s); turned down 0.2 dB (true peak -0.8 dB, over -1 dB); `public/audio/opus/sfx/glass.smash.2.ogg` (47762 bytes, decodes to 2.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/glass.smash.2.mp3` (61076 bytes, decodes to 2.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `glass.smash.2`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/glass.smash.piece2.wav` (476204 bytes, sha256 b5af2f743f1255cf); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
