# money.jacket

- Row: `sound/sounds.json`, `money.jacket` (group cards, order 3, kind piece, 2 s, takes 2, keep 2)
- Source: the man's jacket. When: a man pulls more cash from inside his jacket
- Sounds like (the spec, not edited in the build): a hand going inside a jacket, cloth and lining moving, paper coming out
- Must not: zippers, velcro

## Piece 1 (Dec 2, 2026, 2:10:17 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A man reaching inside his jacket and pulling out a folded wad of paper money, cloth rustle and paper. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 2, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 23, charged 22 by the API's character-cost header; running total 5543 of 25000. The account read 94827 before and 94827 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:10:13 GMT; character-cost: 22; content-type: audio/pcm; content-length: 384000
- File kept: `audio/sfx/source/money.jacket.piece1.wav` (384044 bytes, sha256 5ab06d65552650dd); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 2.000 s, 48000 Hz, 2 channels; loudest sample -24.7 dB; true peak -24.6 dB; loudness -39.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.000 s against the row's 2 s (off by 0.000 s; allowed 0.200 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -26.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.030 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 2 s and one event: "a hand going inside a jacket, cloth and lining moving, paper coming out". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.120 s, length 1.880 s; the call held 1 whole stretch; loudness -37.8 dB (the RMS of its loudest 0.05 s); brightness 2244 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:10:24 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A man reaching inside his jacket and pulling out a folded wad of paper money, cloth rustle and paper. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 2, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 23, charged 22 by the API's character-cost header; running total 5565 of 25000. The account read 94827 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:10:22 GMT; character-cost: 22; content-type: audio/pcm; content-length: 384000
- File kept: `audio/sfx/source/money.jacket.piece2.wav` (384044 bytes, sha256 d265b843881b42cb); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 2.000 s, 48000 Hz, 2 channels; loudest sample -21.5 dB; true peak -21.5 dB; loudness -37.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.000 s against the row's 2 s (off by 0.000 s; allowed 0.200 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -22.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 2 s and one event: "a hand going inside a jacket, cloth and lining moving, paper coming out". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 1.840 s; the call held 1 whole stretch; loudness -35.2 dB (the RMS of its loudest 0.05 s); brightness 2544 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `money.jacket.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Zipping a jacket" (FAILS, (a) names something the row must not be); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Rustling." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A zipper and clothing rustling." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: a hand going inside a jacket, cloth and lining moving, paper coming out. It must not be: zippers, velcro.
- The buyer's reading of the texts side by side: FAILED, two of three: description 2 names the row's thing or its kind of sound and nothing the row must not be; descriptions 1 and 3 name something the row must not be. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `money.jacket.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A book closing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Paper rustling." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A zipper being zipped." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: a hand going inside a jacket, cloth and lining moving, paper coming out. It must not be: zippers, velcro.
- The buyer's reading of the texts side by side: FAILED, two of three: description 2 names the row's thing or its kind of sound and nothing the row must not be; description 3 names something the row must not be; description 1 names another thing and misses what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 3:14:23 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -37.8 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `money.jacket.1`: from `money.jacket.piece1.wav`; the piece starts 0.120 s and is 1.880 s long (the call held 1 whole stretch); brightness 2244 Hz (spectral centroid); loudness -37.8 dB, peak -26.9 dB, not turned up or down; cut 0.110 to 2.000 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/money.jacket.1.ogg` (29438 bytes, decodes to 1.89 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.jacket.1.mp3` (46676 bytes, decodes to 1.89 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `money.jacket.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.jacket.piece1.wav` (362924 bytes, sha256 a33546419c21fd8b); both sets are encoded from it with no filter added
- `money.jacket.2`: from `money.jacket.piece2.wav`; the piece starts 0.090 s and is 1.840 s long (the call held 1 whole stretch); brightness 2544 Hz (spectral centroid); loudness -35.2 dB, peak -22.7 dB, turned down 2.6 dB; cut 0.080 to 1.960 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/money.jacket.2.ogg` (28654 bytes, decodes to 1.88 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.jacket.2.mp3` (46676 bytes, decodes to 1.88 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `money.jacket.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.jacket.piece2.wav` (361004 bytes, sha256 9916b31cd175cf26); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
