# cigar.light

- Row: `sound/sounds.json`, `cigar.light` (group fire, order 3, kind one, 3 s, takes 1, keep 1)
- Source: the cigar tip. When: the player lights a cigar (built last)
- Sounds like (the spec, not edited in the build): a flame held to a cigar while it is turned: soft roar of the flame and dry tobacco catching
- Must not: a firework fuse

## Take 1 (Dec 2, 2026, 1:35:22 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A cigar being lit with a lighter flame while it is slowly turned, soft flame and dry tobacco catching. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 4015 of 25000. The account read 96553 before and 96553 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:35:17 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/cigar.light.take1.wav` (576044 bytes, sha256 0ea38cdfab47daca); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.96 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -34.0 dB; true peak -33.9 dB; loudness -50.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -34.6 dB (silent is under -45 dB: kit/addenda/007, M13); QUIET: under -30 dB, so it is turned up at no cost when it is kept, not remade
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.090 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `cigar.light.take1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A lighter striking and burning." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A gas stove burner igniting." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A burst of fire" (does not fail); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a flame held to a cigar while it is turned: soft roar of the flame and dry tobacco catching. It must not be: a firework fuse.
- The buyer's reading of the texts side by side: not failed: descriptions 1 and 3 name the row's thing or its kind of sound and nothing the row must not be; description 2 names another thing and misses what the row asks for; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 4:04:14 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- `cigar.light`: take 1, the whole take (3.000 s; its sound runs 0.21 to 3 s); TURNED UP 4.7 dB at no cost (a quiet take: its loudest sample is -34.6 dB, under -30 dB and not under -45 dB; kit/addenda/007, M13); `public/audio/opus/sfx/cigar.light.ogg` (42376 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cigar.light.mp3` (73172 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cigar.light`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/cigar.light.piece1.wav` (576044 bytes, sha256 0ec4538a73d138b8); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
