# pour.short

- Row: `sound/sounds.json`, `pour.short` (group drinks, order 2, kind one, 2 s, takes 2, keep 1)
- Source: the bottle mouth and the glass. When: a short pour
- Sounds like (the spec, not edited in the build): whiskey poured into a tumbler for about a second, the bottle neck gulping once
- Must not: soda fizz, ice, water into a sink

## Take 1 (Dec 2, 2026, 1:26:29 AM MT)

- Why this call: take 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Whiskey poured from a glass bottle into an empty tumbler for one second, one soft glug. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 2, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 22, charged 22 by the API's character-cost header; running total 2798 of 25000. The account read 97572 before and 97572 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:26:25 GMT; character-cost: 22; content-type: audio/pcm; content-length: 384000
- File kept: `audio/sfx/source/pour.short.take1.wav` (384044 bytes, sha256 ea99ecf84043542e); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.48 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 2.000 s, 48000 Hz, 2 channels; loudest sample -16.6 dB; true peak -16.5 dB; loudness -35.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.000 s against the row's 2 s (off by 0.000 s; allowed 0.200 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -16.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 5 sounding parts; the longest silence between two is 0.070 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2 (Dec 2, 2026, 1:26:37 AM MT)

- Why this call: take 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Whiskey poured from a glass bottle into an empty tumbler for one second, one soft glug. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 2, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 22, charged 22 by the API's character-cost header; running total 2820 of 25000. The account read 97572 before and 97572 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:26:34 GMT; character-cost: 22; content-type: audio/pcm; content-length: 384000
- File kept: `audio/sfx/source/pour.short.take2.wav` (384044 bytes, sha256 8356a52d4b5f1508); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.58 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 2.000 s, 48000 Hz, 2 channels; loudest sample -12.7 dB; true peak -12.7 dB; loudness -34.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.000 s against the row's 2 s (off by 0.000 s; allowed 0.200 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -12.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 3 sounding parts; the longest silence between two is 0.190 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `pour.short.take2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Liquid pouring" (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Rapid clicking and water splashing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A dog drinking water." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: whiskey poured into a tumbler for about a second, the bottle neck gulping once. It must not be: soda fizz, ice, water into a sink.
- The buyer's reading of the texts side by side: not failed: description 1 names the row's thing or its kind of sound and nothing the row must not be; descriptions 2 and 3 name another thing and miss what the row asks for; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `pour.short.take1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Pouring liquid." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Pouring liquid." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Liquid being poured." (does not fail); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: whiskey poured into a tumbler for about a second, the bottle neck gulping once. It must not be: soda fizz, ice, water into a sink.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:11:53 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `pour.short.1`: take 1, the whole take (2.000 s; its sound runs 0.07 to 1.82 s); not turned down or up (true peak -16.5 dB); `public/audio/opus/sfx/pour.short.1.ogg` (40107 bytes, decodes to 2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/pour.short.1.mp3` (49556 bytes, decodes to 2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `pour.short.1`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/pour.short.piece1.wav` (384044 bytes, sha256 ea99ecf84043542e); both sets are encoded from it with no filter added
- `pour.short.2`: take 2, the whole take (2.000 s; its sound runs 0.01 to 1.73 s); not turned down or up (true peak -12.7 dB); `public/audio/opus/sfx/pour.short.2.ogg` (33792 bytes, decodes to 2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/pour.short.2.mp3` (49556 bytes, decodes to 2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `pour.short.2`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/pour.short.piece2.wav` (384044 bytes, sha256 8356a52d4b5f1508); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
