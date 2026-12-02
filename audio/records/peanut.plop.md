# peanut.plop

- Row: `sound/sounds.json`, `peanut.plop` (group small, order 2, kind piece, 1.5 s, takes 2, keep 2)
- Source: Sal's glass. When: a peanut lands in a glass of whiskey
- Sounds like (the spec, not edited in the build): a peanut dropping into a tumbler of whiskey: a small plop and a tick on the glass
- Must not: a stone into a pond

## Piece 1 (Dec 2, 2026, 2:04:47 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single peanut dropped into a glass tumbler half full of whiskey, small plop and a tick on the glass. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5042 of 25000. The account read 95290 before and 95290 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:04:43 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/peanut.plop.piece1.wav` (284204 bytes, sha256 78dcbb55fd920c2c); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.41 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -4.3 dB; true peak -4.0 dB; loudness -28.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.210 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1.5 s and one event: "a peanut dropping into a tumbler of whiskey: a small plop and a tick on the glass". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.020 s, length 0.790 s; the call held 1 whole stretch; loudness -22.3 dB (the RMS of its loudest 0.05 s); brightness 3207 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:04:54 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single peanut dropped into a glass tumbler half full of whiskey, small plop and a tick on the glass. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5059 of 25000. The account read 95290 before and 95290 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:04:51 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/peanut.plop.piece2.wav` (284204 bytes, sha256 22c064bfc44271e5); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.26 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -3.4 dB; true peak -3.4 dB; loudness -26.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 8 sounding parts; the longest silence between two is 0.220 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1.5 s and one event: "a peanut dropping into a tumbler of whiskey: a small plop and a tick on the glass". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 1.140 s; the call held 1 whole stretch; loudness -20.6 dB (the RMS of its loudest 0.05 s); brightness 4100 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `peanut.plop.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Someone using a stapler." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A sharp, metallic click." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A person speaking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: a peanut dropping into a tumbler of whiskey: a small plop and a tick on the glass. It must not be: a stone into a pond.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `peanut.plop.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A click." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A computer mouse clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A zipper being zipped." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: a peanut dropping into a tumbler of whiskey: a small plop and a tick on the glass. It must not be: a stone into a pond.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 5:15:44 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -22.3 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `peanut.plop.1`: from `peanut.plop.piece1.wav`; the piece starts 0.020 s and is 0.790 s long (the call held 1 whole stretch); brightness 3207 Hz (spectral centroid); loudness -22.3 dB, peak -4.5 dB, not turned up or down; cut 0.010 to 0.840 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.plop.1.ogg` (15288 bytes, decodes to 0.83 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.plop.1.mp3` (21332 bytes, decodes to 0.83 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `peanut.plop.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.plop.piece1.wav` (159404 bytes, sha256 eb4d40a0d8978769); both sets are encoded from it with no filter added
- `peanut.plop.2`: from `peanut.plop.piece2.wav`; the piece starts 0.000 s and is 1.140 s long (the call held 1 whole stretch); brightness 4100 Hz (spectral centroid); loudness -20.6 dB, peak -3.4 dB, turned down 1.6 dB; cut 0.000 to 1.170 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.plop.2.ogg` (22309 bytes, decodes to 1.17 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.plop.2.mp3` (29396 bytes, decodes to 1.17 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `peanut.plop.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.plop.piece2.wav` (224684 bytes, sha256 d429c794d19a909c); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
