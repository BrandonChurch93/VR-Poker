# cigar.draw

- Row: `sound/sounds.json`, `cigar.draw` (group fire, order 2, kind piece, 1.5 s, takes 3, keep 3)
- Source: the tip of Sal's cigar. When: Sal draws on the cigar (the breath is his voice; this is the tobacco)
- Sounds like (the spec, not edited in the build): tobacco crackling faintly as the ember brightens
- Must not: a campfire crackle, paper burning

## Piece 1 (Dec 2, 2026, 1:55:33 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A lit cigar being drawn on, the ember crackling faintly, very close. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 4914 of 25000. The account read 95473 before and 95473 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:55:29 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/cigar.draw.piece1.wav` (284204 bytes, sha256 467fa84af73d85c8); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.24 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -25.2 dB; true peak -25.1 dB; loudness -53.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -26.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "tobacco crackling faintly as the ember brightens". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (crackling: many small sounds that may fall under the silence line between them; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 1.480 s; the call held 1 whole stretch; loudness -43.2 dB (the RMS of its loudest 0.05 s); brightness 4302 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 1:55:48 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A lit cigar being drawn on, the ember crackling faintly, very close. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 4931 of 25000. The account read 95473 before and 95473 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:55:43 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/cigar.draw.piece2.wav` (284204 bytes, sha256 9b05b3153e94ce19); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.94 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -13.2 dB; true peak -13.0 dB; loudness -43.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -14.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 3 sounding parts; the longest silence between two is 0.020 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "tobacco crackling faintly as the ember brightens". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (crackling: many small sounds that may fall under the silence line between them; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.290 s, length 1.110 s; the call held 1 whole stretch; loudness -32.4 dB (the RMS of its loudest 0.05 s); brightness 2004 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 1:55:53 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A lit cigar being drawn on, the ember crackling faintly, very close. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 4948 of 25000. The account read 95473 before and null after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:55:52 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/cigar.draw.piece3.wav` (284204 bytes, sha256 f7d96e17f639b4d0); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.24 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -38.5 dB; true peak -38.4 dB; loudness -56.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -38.6 dB (silent is under -45 dB: kit/addenda/007, M13); QUIET: under -30 dB, so it is turned up at no cost when it is kept, not remade
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1.5 s and one event: "tobacco crackling faintly as the ember brightens". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (crackling: many small sounds that may fall under the silence line between them; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.010 s, length 1.470 s; the call held 1 whole stretch; loudness -51.0 dB (the RMS of its loudest 0.05 s); brightness 3538 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `cigar.draw.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A mosquito buzzing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A golf club hitting a ball followed by rapid camera shutter clicks." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
  - 4: "Typing on a typewriter." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: tobacco crackling faintly as the ember brightens. It must not be: a campfire crackle, paper burning.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 3 and 4 name another thing and miss what the row asks for; ask 2 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cigar.draw.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Scissors snipping" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A zipper." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A lighter clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: tobacco crackling faintly as the ember brightens. It must not be: a campfire crackle, paper burning.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cigar.draw.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A clicking sound." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Velcro ripping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A zipper being zipped." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: tobacco crackling faintly as the ember brightens. It must not be: a campfire crackle, paper burning.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 5:35:14 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (crackling: many small sounds that may fall under the silence line between them; the buyer's reading (it differs from the manager's list, which does not name the row)). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -43.2 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `cigar.draw.1`: from `cigar.draw.piece1.wav`; the piece starts 0.000 s and is 1.480 s long (the call held 1 whole stretch); brightness 4302 Hz (spectral centroid); loudness -43.2 dB, peak -26.8 dB, not turned up or down; cut 0.000 to 1.480 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cigar.draw.1.ogg` (18719 bytes, decodes to 1.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cigar.draw.1.mp3` (36884 bytes, decodes to 1.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)). LISTEN TO FIRST at Review stop 2 (a number of the piece stands out; that buys no remake): its loudest sample is in its last 0.02 s, inside the fade out (0.0006 s before the end of the cut): the sound may be cut off by the end of the call's file, or end in a click
- `cigar.draw.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cigar.draw.piece1.wav` (284204 bytes, sha256 c6a86b3764f71f41); both sets are encoded from it with no filter added
- `cigar.draw.2`: from `cigar.draw.piece2.wav`; the piece starts 0.290 s and is 1.110 s long (the call held 1 whole stretch); brightness 2004 Hz (spectral centroid); loudness -32.4 dB, peak -14.3 dB, turned down 10.7 dB; cut 0.280 to 1.430 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cigar.draw.2.ogg` (19259 bytes, decodes to 1.15 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cigar.draw.2.mp3` (28820 bytes, decodes to 1.15 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cigar.draw.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cigar.draw.piece2.wav` (220844 bytes, sha256 0f08507701972c64); both sets are encoded from it with no filter added
- `cigar.draw.3`: from `cigar.draw.piece3.wav`; the piece starts 0.010 s and is 1.470 s long (the call held 1 whole stretch); brightness 3538 Hz (spectral centroid); loudness -51.0 dB, peak -38.6 dB, turned up 7.8 dB; cut 0.000 to 1.480 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cigar.draw.3.ogg` (20127 bytes, decodes to 1.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cigar.draw.3.mp3` (36884 bytes, decodes to 1.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cigar.draw.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cigar.draw.piece3.wav` (284204 bytes, sha256 4afd0c3ece32cc23); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
