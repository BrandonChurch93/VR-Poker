# glass.bounce

- Row: `sound/sounds.json`, `glass.bounce` (group drinks, order 3, kind piece, 1.5 s, takes 2, keep 2)
- Source: where the glass lands. When: a tumbler lands without breaking
- Sounds like (the spec, not edited in the build): a thick tumbler hitting a wood floor and rolling
- Must not: breaking glass

## Piece 1 (Dec 2, 2026, 2:21:39 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A thick whiskey tumbler dropped on a wooden floor without breaking, a knock and a short roll. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5834 of 25000. The account read 94520 before and 94520 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:21:36 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/glass.bounce.piece1.wav` (284204 bytes, sha256 ceed530eb8dd2a62); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.60 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -1.2 dB; true peak -1.2 dB; loudness -19.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1.5 s and one event: "a thick tumbler hitting a wood floor and rolling". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.070 s, length 0.720 s; the call held 1 whole stretch; loudness -17.0 dB (the RMS of its loudest 0.05 s); brightness 1061 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:21:47 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A thick whiskey tumbler dropped on a wooden floor without breaking, a knock and a short roll. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5851 of 25000. The account read 94520 before and 94520 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:21:43 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/glass.bounce.piece2.wav` (284204 bytes, sha256 ab4cd9dc05db9ae4); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.39 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -1.0 dB; loudness -18.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1.5 s and one event: "a thick tumbler hitting a wood floor and rolling". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 0.630 s; the call held 1 whole stretch; loudness -14.6 dB (the RMS of its loudest 0.05 s); brightness 871 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `glass.bounce.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Dice rolling." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A die rolling" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Rolling dice." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:31 AM MT
- The row asks for: a thick tumbler hitting a wood floor and rolling. It must not be: breaking glass.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `glass.bounce.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A die rolling on a wooden table." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A die rolling." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A coin spinning." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:31 AM MT
- The row asks for: a thick tumbler hitting a wood floor and rolling. It must not be: breaking glass.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:47:15 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -17.6 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `glass.bounce.1`: from `glass.bounce.piece1.wav`; the piece starts 0.070 s and is 0.720 s long (the call held 1 whole stretch); brightness 1061 Hz (spectral centroid); loudness -17.0 dB, peak -1.4 dB, turned down 0.6 dB; cut 0.060 to 0.820 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/glass.bounce.1.ogg` (13502 bytes, decodes to 0.76 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/glass.bounce.1.mp3` (19604 bytes, decodes to 0.76 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `glass.bounce.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/glass.bounce.piece1.wav` (145964 bytes, sha256 815e65e8be340f28); both sets are encoded from it with no filter added
- `glass.bounce.2`: from `glass.bounce.piece2.wav`; the piece starts 0.000 s and is 0.630 s long (the call held 1 whole stretch); brightness 871 Hz (spectral centroid); loudness -14.6 dB, peak -1.0 dB, turned down 2.9 dB; cut 0.000 to 0.660 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/glass.bounce.2.ogg` (11785 bytes, decodes to 0.66 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/glass.bounce.2.mp3` (17300 bytes, decodes to 0.66 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `glass.bounce.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/glass.bounce.piece2.wav` (126764 bytes, sha256 2d5013d648a43381); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
