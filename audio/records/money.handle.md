# money.handle

- Row: `sound/sounds.json`, `money.handle` (group cards, order 3, kind piece, 1 s, takes 3, keep 3)
- Source: the bills in a hand. When: a stack picked up, counted or riffled with a thumb
- Sounds like (the spec, not edited in the build): paper bills flicked and riffled with a thumb
- Must not: crisp new-bill snapping that sounds staged

## Piece 1 (Dec 2, 2026, 2:09:49 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A stack of worn paper banknotes picked up and riffled with a thumb, one short handling. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5499 of 25000. The account read 94827 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:09:46 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/money.handle.piece1.wav` (192044 bytes, sha256 cc9316c347f0f704); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.66 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -4.9 dB; true peak -4.7 dB; loudness -29.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -5.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 5 sounding parts; the longest silence between two is 0.100 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "paper bills flicked and riffled with a thumb". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (flicked and riffled: a run of small paper sounds; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.060 s, length 0.860 s; the call held 1 whole stretch; loudness -23.9 dB (the RMS of its loudest 0.05 s); brightness 4925 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:09:58 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A stack of worn paper banknotes picked up and riffled with a thumb, one short handling. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5510 of 25000. The account read 94827 before and 94827 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:09:54 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/money.handle.piece2.wav` (192044 bytes, sha256 959234d13830d168); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.69 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -2.7 dB; true peak -2.3 dB; loudness -28.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.060 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "paper bills flicked and riffled with a thumb". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (flicked and riffled: a run of small paper sounds; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 0.760 s; the call held 1 whole stretch; loudness -23.0 dB (the RMS of its loudest 0.05 s); brightness 5726 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:10:06 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A stack of worn paper banknotes picked up and riffled with a thumb, one short handling. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5521 of 25000. The account read 94827 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:10:04 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/money.handle.piece3.wav` (192044 bytes, sha256 90e6311de4442129); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.91 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -7.6 dB; true peak -7.6 dB; loudness -29.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -8.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.080 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "paper bills flicked and riffled with a thumb". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (flicked and riffled: a run of small paper sounds; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.030 s, length 0.780 s; the call held 1 whole stretch; loudness -24.2 dB (the RMS of its loudest 0.05 s); brightness 4521 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `money.handle.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Paper tearing" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A page turning." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A stapler stapling paper." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: paper bills flicked and riffled with a thumb. It must not be: crisp new-bill snapping that sounds staged.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `money.handle.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("No audio provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A squeaking sound." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("No audio was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 4: no description came back ("No audio was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:30 AM MT
  - 5: "Scissors snipping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:31 AM MT
  - 6: "A camera shutter clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: paper bills flicked and riffled with a thumb. It must not be: crisp new-bill snapping that sounds staged.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 2, 5 and 6 name another thing and miss what the row asks for; asks 1, 3, 4 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `money.handle.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Paper tearing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Paper tearing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Crumpling paper" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: paper bills flicked and riffled with a thumb. It must not be: crisp new-bill snapping that sounds staged.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 3:14:21 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (flicked and riffled: a run of small paper sounds; the buyer's reading (it differs from the manager's list, which does not name the row)). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -23.9 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `money.handle.1`: from `money.handle.piece1.wav`; the piece starts 0.060 s and is 0.860 s long (the call held 1 whole stretch); brightness 4925 Hz (spectral centroid); loudness -23.9 dB, peak -5.6 dB, not turned up or down; cut 0.050 to 0.950 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/money.handle.1.ogg` (17173 bytes, decodes to 0.9 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.handle.1.mp3` (23060 bytes, decodes to 0.9 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `money.handle.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.handle.piece1.wav` (172844 bytes, sha256 59da254d0312b6d8); both sets are encoded from it with no filter added
- `money.handle.2`: from `money.handle.piece2.wav`; the piece starts 0.090 s and is 0.760 s long (the call held 1 whole stretch); brightness 5726 Hz (spectral centroid); loudness -23.0 dB, peak -3.4 dB, turned down 0.9 dB; cut 0.080 to 0.880 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/money.handle.2.ogg` (14272 bytes, decodes to 0.8 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.handle.2.mp3` (20756 bytes, decodes to 0.8 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `money.handle.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.handle.piece2.wav` (153644 bytes, sha256 3176c8de0b9e9e20); both sets are encoded from it with no filter added
- `money.handle.3`: from `money.handle.piece3.wav`; the piece starts 0.030 s and is 0.780 s long (the call held 1 whole stretch); brightness 4521 Hz (spectral centroid); loudness -24.2 dB, peak -8.5 dB, turned up 0.3 dB; cut 0.020 to 0.840 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/money.handle.3.ogg` (14090 bytes, decodes to 0.82 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.handle.3.mp3` (21332 bytes, decodes to 0.82 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `money.handle.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.handle.piece3.wav` (157484 bytes, sha256 2a226a9435bbb873); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
