# peanut.leather

- Row: `sound/sounds.json`, `peanut.leather` (group small, order 3, kind piece, 1 s, takes 3, keep 3)
- Source: the man's jacket. When: a peanut hits a leather or satin jacket
- Sounds like (the spec, not edited in the build): a peanut tapping off a leather jacket and dropping
- Must not: a punch

## Piece 1 (Dec 2, 2026, 2:23:45 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single unshelled peanut tossed against a leather jacket, tiny soft tap. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6005 of 25000. The account read 94332 before and 94332 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:23:41 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.leather.piece1.wav` (192044 bytes, sha256 734aeca500bf9f6b); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -0.4 dB; true peak 0.1 dB; loudness -23.4 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.040 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a peanut tapping off a leather jacket and dropping". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 0.740 s; the call held 1 whole stretch; loudness -21.5 dB (the RMS of its loudest 0.05 s); brightness 3055 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:24:00 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single unshelled peanut tossed against a leather jacket, tiny soft tap. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6016 of 25000. The account read 94332 before and 94332 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:23:56 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.leather.piece2.wav` (192044 bytes, sha256 bf67416019f161fc); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.2 dB; true peak -1.2 dB; loudness -28.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 7 sounding parts; the longest silence between two is 0.100 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a peanut tapping off a leather jacket and dropping". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.040 s, length 0.610 s; the call held 1 whole stretch; loudness -20.9 dB (the RMS of its loudest 0.05 s); brightness 3307 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:24:07 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single unshelled peanut tossed against a leather jacket, tiny soft tap. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6027 of 25000. The account read 94332 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:24:03 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.leather.piece3.wav` (192044 bytes, sha256 e238c261ffd12d56); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.02 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -3.1 dB; true peak -3.1 dB; loudness -25.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -5.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.060 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a peanut tapping off a leather jacket and dropping". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.130 s, length 0.560 s; the call held 1 whole stretch; loudness -22.2 dB (the RMS of its loudest 0.05 s); brightness 2223 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `peanut.leather.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A single click." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A cigarette lighter being struck." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Pages turning." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:32 AM MT
- The row asks for: a peanut tapping off a leather jacket and dropping. It must not be: a punch.
- The buyer's reading of the texts side by side: not failed: description 1 names the row's thing or its kind of sound and nothing the row must not be; descriptions 2 and 3 name another thing and miss what the row asks for; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `peanut.leather.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A click followed by gas hissing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A zipper zipping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A person speaking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:32 AM MT
- The row asks for: a peanut tapping off a leather jacket and dropping. It must not be: a punch.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `peanut.leather.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A stapler." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Scissors snipping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A mechanical click." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:32 AM MT
- The row asks for: a peanut tapping off a leather jacket and dropping. It must not be: a punch.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 5:15:43 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -21.5 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `peanut.leather.1`: from `peanut.leather.piece1.wav`; the piece starts 0.000 s and is 0.740 s long (the call held 1 whole stretch); brightness 3055 Hz (spectral centroid); loudness -21.5 dB, peak -3.9 dB, not turned up or down; cut 0.000 to 0.770 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.leather.1.ogg` (11973 bytes, decodes to 0.77 s; READ BACK FROM DISK NOT PASSED: FAIL: the shipped file sounds where its source does: the loudest sample on disk is -4.4 dB against -4.4 dB in the source (allowed 3 dB under); read in 10 parts, the part that lost most is 8.4 dB under its source (allowed 6 dB); SILENT OR TOO QUIET where the source is not: 0.54 to 0.62 s: -50.8 dB on disk against -42.4 dB in the source); `public/audio/mp3/sfx/peanut.leather.1.mp3` (20180 bytes, decodes to 0.77 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)). LISTEN TO FIRST at Review stop 2 (a number of the piece stands out; that buys no remake): the read-back of its opus file from disk did not pass (FAIL: the shipped file sounds where its source does: the loudest sample on disk is -4.4 dB against -4.4 dB in the source (allowed 3 dB under); read in 10 parts, the part that lost most is 8.4 dB under its source (allowed 6 dB); SILENT OR TOO QUIET where the source is not: 0.54 to 0.62 s: -50.8 dB on disk against -42.4 dB in the source); the take itself passed the kit's machine checks
- `peanut.leather.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.leather.piece1.wav` (147884 bytes, sha256 df29b417bd11bfb9); both sets are encoded from it with no filter added
- `peanut.leather.1`: held to the peak on the file that ships (Decision B59), at no cost: the shipped files' loudest decoded samples were opus -0.6 dB, mp3 -1 dB against the limit -1 dB; the lossless cut was turned down 0.5 dB in 1 step (each step: the overshoot then measured and 0.1 dB) and both sets encoded again; now opus -1.1 dB, mp3 -1.1 dB.
- `peanut.leather.2`: from `peanut.leather.piece2.wav`; the piece starts 0.040 s and is 0.610 s long (the call held 1 whole stretch); brightness 3307 Hz (spectral centroid); loudness -20.9 dB, peak -2.0 dB, turned down 0.6 dB; cut 0.030 to 0.680 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.leather.2.ogg` (11627 bytes, decodes to 0.65 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.leather.2.mp3` (17300 bytes, decodes to 0.65 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `peanut.leather.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.leather.piece2.wav` (124844 bytes, sha256 6c660e1ba66a59c0); both sets are encoded from it with no filter added
- `peanut.leather.3`: from `peanut.leather.piece3.wav`; the piece starts 0.130 s and is 0.560 s long (the call held 1 whole stretch); brightness 2223 Hz (spectral centroid); loudness -22.2 dB, peak -5.5 dB, turned up 0.7 dB; cut 0.120 to 0.720 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.leather.3.ogg` (10603 bytes, decodes to 0.6 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.leather.3.mp3` (15572 bytes, decodes to 0.6 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `peanut.leather.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.leather.piece3.wav` (115244 bytes, sha256 4a4701b2bf9948fa); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
