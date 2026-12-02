# felt.brush

- Row: `sound/sounds.json`, `felt.brush` (group room, order 3, kind piece, 1 s, takes 3, keep 3)
- Source: the player's sleeve on the felt. When: a hand or forearm drags on the felt
- Sounds like (the spec, not edited in the build): a denim sleeve brushing across felt
- Must not: sandpaper

## Piece 1 (Dec 2, 2026, 2:27:57 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A denim sleeve brushing lightly across a felt table top. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6325 of 25000. The account read 94012 before and 94012 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:27:54 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/felt.brush.piece1.wav` (192044 bytes, sha256 224ff281fb3bf6ed); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.95 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -28.3 dB; true peak -28.3 dB; loudness -43.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -28.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.140 s for 0.860 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a denim sleeve brushing across felt". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.140 s, length 0.860 s; the call held 1 whole stretch; loudness -37.9 dB (the RMS of its loudest 0.05 s); brightness 1853 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:28:11 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A denim sleeve brushing lightly across a felt table top. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6336 of 25000. The account read 94012 before and 94012 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:28:08 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/felt.brush.piece2.wav` (192044 bytes, sha256 8943ccd4921f168e); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.64 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -22.2 dB; true peak -22.1 dB; loudness -38.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -22.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.100 s for 0.830 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a denim sleeve brushing across felt". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.100 s, length 0.830 s; the call held 1 whole stretch; loudness -31.7 dB (the RMS of its loudest 0.05 s); brightness 1471 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:28:18 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A denim sleeve brushing lightly across a felt table top. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6347 of 25000. The account read 94012 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:28:15 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/felt.brush.piece3.wav` (192044 bytes, sha256 7239b2278b39ef3d); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.51 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -27.9 dB; true peak -27.8 dB; loudness -42.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -28.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.110 s for 0.830 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a denim sleeve brushing across felt". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.110 s, length 0.830 s; the call held 1 whole stretch; loudness -37.2 dB (the RMS of its loudest 0.05 s); brightness 2229 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `felt.brush.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A sneeze." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A grandfather clock ticking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A lighter sparking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
- The row asks for: a denim sleeve brushing across felt. It must not be: sandpaper.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `felt.brush.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A zipper zipping" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Zipping a zipper" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Rapid ratcheting clicks." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
- The row asks for: a denim sleeve brushing across felt. It must not be: sandpaper.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `felt.brush.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Scratching." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A zipper being zipped." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A zipper being zipped." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
- The row asks for: a denim sleeve brushing across felt. It must not be: sandpaper.
- The buyer's reading of the texts side by side: not failed: description 1 names the row's thing or its kind of sound and nothing the row must not be; descriptions 2 and 3 name another thing and miss what the row asks for; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 3:45:49 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -37.2 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `felt.brush.1`: from `felt.brush.piece1.wav`; the piece starts 0.140 s and is 0.860 s long (the call held 1 whole stretch); brightness 1853 Hz (spectral centroid); loudness -37.9 dB, peak -28.6 dB, turned up 0.7 dB; cut 0.130 to 1.000 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/felt.brush.1.ogg` (13214 bytes, decodes to 0.87 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/felt.brush.1.mp3` (22484 bytes, decodes to 0.87 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `felt.brush.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/felt.brush.piece1.wav` (167084 bytes, sha256 f968c1919e5e8a8b); both sets are encoded from it with no filter added
- `felt.brush.2`: from `felt.brush.piece2.wav`; the piece starts 0.100 s and is 0.830 s long (the call held 1 whole stretch); brightness 1471 Hz (spectral centroid); loudness -31.7 dB, peak -22.2 dB, turned down 5.4 dB; cut 0.090 to 0.960 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/felt.brush.2.ogg` (12182 bytes, decodes to 0.87 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/felt.brush.2.mp3` (22484 bytes, decodes to 0.87 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `felt.brush.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/felt.brush.piece2.wav` (167084 bytes, sha256 86d77ba8118b8d67); both sets are encoded from it with no filter added
- `felt.brush.3`: from `felt.brush.piece3.wav`; the piece starts 0.110 s and is 0.830 s long (the call held 1 whole stretch); brightness 2229 Hz (spectral centroid); loudness -37.2 dB, peak -28.0 dB, not turned up or down; cut 0.100 to 0.970 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/felt.brush.3.ogg` (11893 bytes, decodes to 0.87 s; READ BACK FROM DISK NOT PASSED: FAIL: the shipped file sounds where its source does: the loudest sample on disk is -28.2 dB against -28.0 dB in the source (allowed 3 dB under); read in 10 parts, the part that lost most is 6.6 dB under its source (allowed 6 dB); SILENT OR TOO QUIET where the source is not: 0.70 to 0.78 s: -50.8 dB on disk against -44.2 dB in the source); `public/audio/mp3/sfx/felt.brush.3.mp3` (22484 bytes, decodes to 0.87 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)). LISTEN TO FIRST at Review stop 2 (a number of the piece stands out; that buys no remake): the read-back of its opus file from disk did not pass (FAIL: the shipped file sounds where its source does: the loudest sample on disk is -28.2 dB against -28.0 dB in the source (allowed 3 dB under); read in 10 parts, the part that lost most is 6.6 dB under its source (allowed 6 dB); SILENT OR TOO QUIET where the source is not: 0.70 to 0.78 s: -50.8 dB on disk against -44.2 dB in the source); the take itself passed the kit's machine checks
- `felt.brush.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/felt.brush.piece3.wav` (167084 bytes, sha256 9f3cfdeba5c30f3d); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
