# bottle.smash

- Row: `sound/sounds.json`, `bottle.smash` (group drinks, order 2, kind one, 3 s, takes 2, keep 1)
- Source: where the bottle lands. When: the whiskey bottle breaks on the floor or a wall
- Sounds like (the spec, not edited in the build): a full glass liquor bottle bursting on a hard floor: one heavy break, liquid, shards settling
- Must not: a window, a car crash, a long tinkling shower

## Take 1 (Dec 2, 2026, 1:28:14 AM MT)

- Why this call: take 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A full glass liquor bottle smashing on a hard floor, one heavy break with liquid splashing and a few shards settling. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 33, charged 33 by the API's character-cost header; running total 3293 of 25000. The account read 97165 before and 97165 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:28:10 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/bottle.smash.take1.wav` (576044 bytes, sha256 31b9f590f5c37ea6); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.92 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -0.8 dB; true peak -0.7 dB; loudness -22.5 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -0.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 5 sounding parts; the longest silence between two is 0.100 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2 (Dec 2, 2026, 1:28:22 AM MT)

- Why this call: take 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A full glass liquor bottle smashing on a hard floor, one heavy break with liquid splashing and a few shards settling. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 33, charged 33 by the API's character-cost header; running total 3326 of 25000. The account read 97165 before and 97165 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:28:19 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/bottle.smash.take2.wav` (576044 bytes, sha256 0650ced3ad0904eb); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.89 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -0.8 dB; true peak -0.3 dB; loudness -19.7 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -0.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 3 sounding parts; the longest silence between two is 0.020 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `bottle.smash.take1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Glass breaking." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Glass breaking." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Glass breaking." (does not fail); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a full glass liquor bottle bursting on a hard floor: one heavy break, liquid, shards settling. It must not be: a window, a car crash, a long tinkling shower.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `bottle.smash.take2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Glass breaking." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Glass breaking." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Glass breaking." (does not fail); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a full glass liquor bottle bursting on a hard floor: one heavy break, liquid, shards settling. It must not be: a window, a car crash, a long tinkling shower.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:12:15 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `bottle.smash.1`: held to the peak on the file that ships (Decision B59), at no cost: the shipped files' loudest decoded samples were opus -0.9 dB, mp3 -1 dB against the limit -1 dB; the lossless cut was turned down 0.2 dB in 1 step (each step: the overshoot then measured and 0.1 dB) and both sets encoded again; now opus -1.1 dB, mp3 -1.1 dB.
- `bottle.smash.1`: take 1, the whole take (3.000 s; its sound runs 0.03 to 1.11 s); turned down 0.4 dB (true peak -0.7 dB, over -1 dB); `public/audio/opus/sfx/bottle.smash.1.ogg` (44791 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/bottle.smash.1.mp3` (73172 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `bottle.smash.1`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/bottle.smash.piece1.wav` (576044 bytes, sha256 798adf52f74d8ce5); both sets are encoded from it with no filter added
- `bottle.smash.2`: take 2, the whole take (3.000 s; its sound runs 0.08 to 1.02 s); turned down 0.7 dB (true peak -0.3 dB, over -1 dB); `public/audio/opus/sfx/bottle.smash.2.ogg` (44921 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/bottle.smash.2.mp3` (73172 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `bottle.smash.2`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/bottle.smash.piece2.wav` (576044 bytes, sha256 66ebae6414a73615); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
