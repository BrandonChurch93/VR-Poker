# keys.drop

- Row: `sound/sounds.json`, `keys.drop` (group cards, order 2, kind piece, 1.5 s, takes 2, keep 2)
- Source: the car keys. When: the car keys dropped on the pile for a last hand
- Sounds like (the spec, not edited in the build): a small ring of 1980s metal car keys landing on paper money on felt: a short jingle and stop
- Must not: a big janitor ring, a modern key fob beep

## Piece 1 (Dec 2, 2026, 1:52:44 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small ring of metal car keys dropped onto a pile of paper money on a felt table, short jingle. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 4660 of 25000. The account read 95672 before and 95672 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:52:39 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/keys.drop.piece1.wav` (284204 bytes, sha256 860ca68d17fcc23f); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.26 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -8.1 dB; true peak -8.1 dB; loudness -25.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -8.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.060 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1.5 s and one event: "a small ring of 1980s metal car keys landing on paper money on felt: a short jingle and stop". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.240 s, length 0.570 s; the call held 1 whole stretch; loudness -21.4 dB (the RMS of its loudest 0.05 s); brightness 6922 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 1:52:52 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small ring of metal car keys dropped onto a pile of paper money on a felt table, short jingle. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 4677 of 25000. The account read 95672 before and 95672 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:52:48 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/keys.drop.piece2.wav` (284204 bytes, sha256 4c3240f3353fdf94); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.37 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -6.0 dB; true peak -5.8 dB; loudness -23.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -8.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.030 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1.5 s and one event: "a small ring of 1980s metal car keys landing on paper money on felt: a short jingle and stop". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.120 s, length 0.570 s; the call held 1 whole stretch; loudness -20.5 dB (the RMS of its loudest 0.05 s); brightness 6138 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `keys.drop.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A lighter being struck." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Striking a lighter" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Striking a lighter" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a small ring of 1980s metal car keys landing on paper money on felt: a short jingle and stop. It must not be: a big janitor ring, a modern key fob beep.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `keys.drop.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A sharp click." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("No audio was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A pen clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:27 AM MT
  - 4: "A coin being flipped." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a small ring of 1980s metal car keys landing on paper money on felt: a short jingle and stop. It must not be: a big janitor ring, a modern key fob beep.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 3 and 4 name another thing and miss what the row asks for; ask 2 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 1:58:24 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -21.4 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `keys.drop.1`: from `keys.drop.piece1.wav`; the piece starts 0.240 s and is 0.570 s long (the call held 1 whole stretch); brightness 6922 Hz (spectral centroid); loudness -21.4 dB, peak -8.1 dB, not turned up or down; cut 0.230 to 0.840 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/keys.drop.1.ogg` (9404 bytes, decodes to 0.61 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/keys.drop.1.mp3` (16148 bytes, decodes to 0.61 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `keys.drop.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/keys.drop.piece1.wav` (117164 bytes, sha256 bb934134da6909b8); both sets are encoded from it with no filter added
- `keys.drop.2`: from `keys.drop.piece2.wav`; the piece starts 0.120 s and is 0.570 s long (the call held 1 whole stretch); brightness 6138 Hz (spectral centroid); loudness -20.5 dB, peak -8.1 dB, turned down 0.9 dB; cut 0.110 to 0.720 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/keys.drop.2.ogg` (10748 bytes, decodes to 0.61 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/keys.drop.2.mp3` (16148 bytes, decodes to 0.61 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `keys.drop.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/keys.drop.piece2.wav` (117164 bytes, sha256 3c319b31dd7ef27a); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
