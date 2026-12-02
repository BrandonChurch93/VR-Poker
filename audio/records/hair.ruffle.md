# hair.ruffle

- Row: `sound/sounds.json`, `hair.ruffle` (group hands, order 3, kind piece, 1.5 s, takes 2, keep 2)
- Source: the man's hair. When: the player messes up Donnie's or Vince's hair
- Sounds like (the spec, not edited in the build): fingers pushing through stiff sprayed hair: a dry crackly rustle
- Must not: straw, leaves

## Piece 1 (Dec 2, 2026, 2:29:05 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Fingers ruffling stiff hair-sprayed hair, dry crackly rustle. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 6419 of 25000. The account read 93957 before and null after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:29:03 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/hair.ruffle.piece1.wav` (284204 bytes, sha256 9c9497ea32e66fba); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.79 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -24.3 dB; true peak -24.3 dB; loudness -36.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -25.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.030 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1.5 s and one event: "fingers pushing through stiff sprayed hair: a dry crackly rustle". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (a crackly rustle: many small sounds; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 1.390 s; the call held 1 whole stretch; loudness -39.9 dB (the RMS of its loudest 0.05 s); brightness 6456 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:29:11 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Fingers ruffling stiff hair-sprayed hair, dry crackly rustle. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 6436 of 25000. The account read 93957 before and null after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:29:10 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/hair.ruffle.piece2.wav` (284204 bytes, sha256 1c4ba6b25d5e904f); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -22.8 dB; true peak -22.8 dB; loudness -36.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -25.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 3 sounding parts; the longest silence between two is 0.060 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1.5 s and one event: "fingers pushing through stiff sprayed hair: a dry crackly rustle". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (a crackly rustle: many small sounds; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.120 s, length 1.360 s; the call held 1 whole stretch; loudness -41.7 dB (the RMS of its loudest 0.05 s); brightness 6840 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `hair.ruffle.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Someone snoring." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Snoring." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A person snoring." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
- The row asks for: fingers pushing through stiff sprayed hair: a dry crackly rustle. It must not be: straw, leaves.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `hair.ruffle.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A short burst of aerosol spray." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Striking a match" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Scraping and scratching" (does not fail); asked Dec 2, 2026, 3:33 AM MT
- The row asks for: fingers pushing through stiff sprayed hair: a dry crackly rustle. It must not be: straw, leaves.
- The buyer's reading of the texts side by side: FAILED, two of three: description 3 names the row's thing or its kind of sound and nothing the row must not be; descriptions 1 and 2 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:48:34 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (a crackly rustle: many small sounds; the buyer's reading (it differs from the manager's list, which does not name the row)). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -41.7 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `hair.ruffle.1`: from `hair.ruffle.piece1.wav`; the piece starts 0.090 s and is 1.390 s long (the call held 1 whole stretch); brightness 6456 Hz (spectral centroid); loudness -39.9 dB, peak -25.1 dB, turned down 1.8 dB; cut 0.080 to 1.480 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/hair.ruffle.1.ogg` (22919 bytes, decodes to 1.4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/hair.ruffle.1.mp3` (35156 bytes, decodes to 1.4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `hair.ruffle.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/hair.ruffle.piece1.wav` (268844 bytes, sha256 34ca00e94ef5b9a7); both sets are encoded from it with no filter added
- `hair.ruffle.2`: from `hair.ruffle.piece2.wav`; the piece starts 0.120 s and is 1.360 s long (the call held 1 whole stretch); brightness 6840 Hz (spectral centroid); loudness -41.7 dB, peak -25.5 dB, not turned up or down; cut 0.110 to 1.480 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/hair.ruffle.2.ogg` (21352 bytes, decodes to 1.37 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/hair.ruffle.2.mp3` (34580 bytes, decodes to 1.37 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `hair.ruffle.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/hair.ruffle.piece2.wav` (263084 bytes, sha256 c5fb3d2bb13af994); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
