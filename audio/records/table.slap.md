# table.slap

- Row: `sound/sounds.json`, `table.slap` (group cards, order 3, kind piece, 1 s, takes 3, keep 3)
- Source: a man's palm on the rail. When: Sal makes a point; a man laughs and hits the table
- Sounds like (the spec, not edited in the build): an open palm on the padded leather rail of a card table
- Must not: a hard slap on bare wood, a drum

## Piece 1 (Dec 2, 2026, 2:10:51 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "An open palm slapping the padded leather rail of a card table once, one dull heavy pat. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5610 of 25000. The account read 94827 before and 94827 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:10:46 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/table.slap.piece1.wav` (192044 bytes, sha256 552310c9da1fba89); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.41 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -2.9 dB; true peak -2.8 dB; loudness -28.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 2 whole stretches at silences of 0.3 s or longer; the loudest is kept (Decision B19): 0.550 s for 0.140 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "an open palm on the padded leather rail of a card table". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.550 s, length 0.140 s; the call held 2 whole stretches; loudness -22.0 dB (the RMS of its loudest 0.05 s); brightness 1379 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:11:04 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "An open palm slapping the padded leather rail of a card table once, one dull heavy pat. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5621 of 25000. The account read 94705 before and 94705 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:11:01 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/table.slap.piece2.wav` (192044 bytes, sha256 6c6111cbc6776800); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.37 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -2.3 dB; true peak -2.2 dB; loudness -26.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.430 s for 0.180 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "an open palm on the padded leather rail of a card table". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.430 s, length 0.180 s; the call held 1 whole stretch; loudness -21.5 dB (the RMS of its loudest 0.05 s); brightness 1802 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:11:09 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "An open palm slapping the padded leather rail of a card table once, one dull heavy pat. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5632 of 25000. The account read 94705 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:11:08 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/table.slap.piece3.wav` (192044 bytes, sha256 70537e8632e1f24e); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.45 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -6.2 dB; true peak -6.0 dB; loudness -31.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -6.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 2 whole stretches at silences of 0.3 s or longer; the loudest is kept (Decision B19): 0.690 s for 0.160 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "an open palm on the padded leather rail of a card table". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.690 s, length 0.160 s; the call held 2 whole stretches; loudness -25.0 dB (the RMS of its loudest 0.05 s); brightness 1197 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `table.slap.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A clock ticking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("No audio file was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:31 AM MT
  - 4: no description came back ("Nothing."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:32 AM MT
  - 5: "A clicking sound." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
  - 6: no description came back ("No audio file was provided. Please attach a recording so I can tell you what is heard!"): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:31 AM MT
  - 7: no description came back ("Nothing."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:32 AM MT
  - 8: no description came back ("No audio was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:33 AM MT
  - 9: "A person speaking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: an open palm on the padded leather rail of a card table. It must not be: a hard slap on bare wood, a drum.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 5 and 9 name another thing and miss what the row asks for; asks 2, 3, 4, 6, 7, 8 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `table.slap.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Tapping sounds." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Clock ticking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A woodblock striking." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, 3:31 AM MT
- The row asks for: an open palm on the padded leather rail of a card table. It must not be: a hard slap on bare wood, a drum.
- The buyer's reading of the texts side by side: not failed: description 1 names the row's thing or its kind of sound and nothing the row must not be; description 3 names something the row must not be; description 2 names another thing and misses what the row asks for; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `table.slap.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("Nothing."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Tapping on a microphone." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A clock ticking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 4: "Knocking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: an open palm on the padded leather rail of a card table. It must not be: a hard slap on bare wood, a drum.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 2, 3 and 4 name another thing and miss what the row asks for; ask 1 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 3:14:29 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -22.0 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `table.slap.1`: from `table.slap.piece1.wav`; the piece starts 0.550 s and is 0.140 s long (the call held 2 whole stretches; the loudest is kept); brightness 1379 Hz (spectral centroid); loudness -22.0 dB, peak -3.1 dB, not turned up or down; cut 0.540 to 0.720 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/table.slap.1.ogg` (3751 bytes, decodes to 0.18 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/table.slap.1.mp3` (5780 bytes, decodes to 0.18 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `table.slap.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/table.slap.piece1.wav` (34604 bytes, sha256 21728abbf9c06141); both sets are encoded from it with no filter added
- `table.slap.2`: from `table.slap.piece2.wav`; the piece starts 0.430 s and is 0.180 s long (the call held 1 whole stretch); brightness 1802 Hz (spectral centroid); loudness -21.5 dB, peak -2.8 dB, turned down 0.5 dB; cut 0.420 to 0.640 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/table.slap.2.ogg` (4928 bytes, decodes to 0.22 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/table.slap.2.mp3` (6932 bytes, decodes to 0.22 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `table.slap.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/table.slap.piece2.wav` (42284 bytes, sha256 f6ec9976e463540a); both sets are encoded from it with no filter added
- `table.slap.3`: from `table.slap.piece3.wav`; the piece starts 0.690 s and is 0.160 s long (the call held 2 whole stretches; the loudest is kept); brightness 1197 Hz (spectral centroid); loudness -25.0 dB, peak -6.3 dB, turned up 3 dB; cut 0.680 to 0.880 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/table.slap.3.ogg` (4205 bytes, decodes to 0.2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/table.slap.3.mp3` (6356 bytes, decodes to 0.2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `table.slap.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/table.slap.piece3.wav` (38444 bytes, sha256 3505e06dfbedec55); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
