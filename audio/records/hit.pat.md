# hit.pat

- Row: `sound/sounds.json`, `hit.pat` (group hands, order 2, kind piece, 1 s, takes 3, keep 3)
- Source: the man's shoulder or chest. When: the player pokes or pats a man through his jacket
- Sounds like (the spec, not edited in the build): a hand patting a clothed shoulder: dull and soft
- Must not: a punch

## Piece 1 (Dec 2, 2026, 2:07:53 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A hand patting a man's shoulder through a thick jacket, dull soft pats. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5333 of 25000. The account read 94993 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:07:51 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/hit.pat.piece1.wav` (192044 bytes, sha256 ae8db7744c672855); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.86 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -11.0 dB; true peak -11.0 dB; loudness -34.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -11.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 10 sounding parts; the longest silence between two is 0.030 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a hand patting a clothed shoulder: dull and soft". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (patting: more than one pat, as hit.head_pat; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.110 s, length 0.810 s; the call held 1 whole stretch; loudness -23.7 dB (the RMS of its loudest 0.05 s); brightness 357 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:07:59 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A hand patting a man's shoulder through a thick jacket, dull soft pats. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5344 of 25000. The account read 94993 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:07:57 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/hit.pat.piece2.wav` (192044 bytes, sha256 ab2513ba48c9fbc1); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.69 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -5.4 dB; true peak -5.4 dB; loudness -31.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -5.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 3 sounding parts; the longest silence between two is 0.210 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a hand patting a clothed shoulder: dull and soft". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (patting: more than one pat, as hit.head_pat; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 0.590 s; the call held 1 whole stretch; loudness -22.6 dB (the RMS of its loudest 0.05 s); brightness 507 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:08:04 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A hand patting a man's shoulder through a thick jacket, dull soft pats. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5355 of 25000. The account read 94993 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:08:03 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/hit.pat.piece3.wav` (192044 bytes, sha256 b13a92fe5e7cd104); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.67 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -6.7 dB; true peak -6.6 dB; loudness -33.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -6.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 10 sounding parts; the longest silence between two is 0.040 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a hand patting a clothed shoulder: dull and soft". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (patting: more than one pat, as hit.head_pat; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.120 s, length 0.760 s; the call held 1 whole stretch; loudness -24.9 dB (the RMS of its loudest 0.05 s); brightness 620 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `hit.pat.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Wood striking wood." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Hands clapping" (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Hands clapping." (does not fail); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: a hand patting a clothed shoulder: dull and soft. It must not be: a punch.
- The buyer's reading of the texts side by side: not failed: one fail of three: descriptions 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; description 1 names another thing and misses what the row asks for
- Listening: UNKNOWN (nobody in the build can hear).

## `hit.pat.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A slapping sound." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Knocking on a door" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:30 AM MT
  - 4: "Knocking on a door." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: a hand patting a clothed shoulder: dull and soft. It must not be: a punch.
- The buyer's reading of the texts side by side: not failed: description 1 names the row's thing or its kind of sound and nothing the row must not be; descriptions 2 and 4 name another thing and miss what the row asks for; ask 3 came back with no description and is written not run; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `hit.pat.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Tapping on a microphone." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Tapping." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Tapping on a microphone." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: a hand patting a clothed shoulder: dull and soft. It must not be: a punch.
- The buyer's reading of the texts side by side: FAILED, two of three: description 2 names the row's thing or its kind of sound and nothing the row must not be; descriptions 1 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:48:28 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (patting: more than one pat, as hit.head_pat; the buyer's reading (it differs from the manager's list, which does not name the row)). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -23.7 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `hit.pat.1`: from `hit.pat.piece1.wav`; the piece starts 0.110 s and is 0.810 s long (the call held 1 whole stretch); brightness 357 Hz (spectral centroid); loudness -23.7 dB, peak -11.1 dB, not turned up or down; cut 0.100 to 0.950 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/hit.pat.1.ogg` (13329 bytes, decodes to 0.85 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/hit.pat.1.mp3` (21908 bytes, decodes to 0.85 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `hit.pat.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/hit.pat.piece1.wav` (163244 bytes, sha256 46f067263a1e11a4); both sets are encoded from it with no filter added
- `hit.pat.2`: from `hit.pat.piece2.wav`; the piece starts 0.090 s and is 0.590 s long (the call held 1 whole stretch); brightness 507 Hz (spectral centroid); loudness -22.6 dB, peak -5.6 dB, turned down 1.1 dB; cut 0.080 to 0.710 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/hit.pat.2.ogg` (10318 bytes, decodes to 0.63 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/hit.pat.2.mp3` (16724 bytes, decodes to 0.63 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `hit.pat.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/hit.pat.piece2.wav` (121004 bytes, sha256 a6fe5e68db409b49); both sets are encoded from it with no filter added
- `hit.pat.3`: from `hit.pat.piece3.wav`; the piece starts 0.120 s and is 0.760 s long (the call held 1 whole stretch); brightness 620 Hz (spectral centroid); loudness -24.9 dB, peak -6.8 dB, turned up 1.2 dB; cut 0.110 to 0.910 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/hit.pat.3.ogg` (13260 bytes, decodes to 0.8 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/hit.pat.3.mp3` (20756 bytes, decodes to 0.8 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `hit.pat.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/hit.pat.piece3.wav` (153644 bytes, sha256 8595a49ccea42591); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
