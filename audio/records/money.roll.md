# money.roll

- Row: `sound/sounds.json`, `money.roll` (group cards, order 3, kind piece, 1 s, takes 3, keep 3)
- Source: the roll. When: a roll of bills set down or tossed in
- Sounds like (the spec, not edited in the build): a fat rubber-banded roll of bills landing on felt with a soft heavy thud
- Must not: coins

## Piece 1 (Dec 2, 2026, 2:09:24 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A fat roll of paper banknotes held by a rubber band set down on a felt table with a soft heavy thud. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5466 of 25000. The account read 94927 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:09:22 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/money.roll.piece1.wav` (192044 bytes, sha256 9c95ea922ceab504); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.57 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -10.0 dB; true peak -9.8 dB; loudness -34.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -10.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.110 s for 0.330 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a fat rubber-banded roll of bills landing on felt with a soft heavy thud". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.110 s, length 0.330 s; the call held 1 whole stretch; loudness -26.2 dB (the RMS of its loudest 0.05 s); brightness 1203 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:09:30 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A fat roll of paper banknotes held by a rubber band set down on a felt table with a soft heavy thud. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5477 of 25000. The account read 94927 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:09:29 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/money.roll.piece2.wav` (192044 bytes, sha256 6e5f5d50705a3e76); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.45 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -11.9 dB; true peak -11.9 dB; loudness -32.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -11.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.130 s for 0.530 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a fat rubber-banded roll of bills landing on felt with a soft heavy thud". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.130 s, length 0.530 s; the call held 1 whole stretch; loudness -25.1 dB (the RMS of its loudest 0.05 s); brightness 572 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:09:39 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A fat roll of paper banknotes held by a rubber band set down on a felt table with a soft heavy thud. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5488 of 25000. The account read 94927 before and 94827 after (a drop of 100). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:09:36 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/money.roll.piece3.wav` (192044 bytes, sha256 2c9f24ccece46a58); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.29 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -8.8 dB; true peak -8.6 dB; loudness -31.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -8.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.090 s for 0.720 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a fat rubber-banded roll of bills landing on felt with a soft heavy thud". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.090 s, length 0.720 s; the call held 1 whole stretch; loudness -28.2 dB (the RMS of its loudest 0.05 s); brightness 3569 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `money.roll.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A page turning" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A printer printing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Someone using a stapler." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: a fat rubber-banded roll of bills landing on felt with a soft heavy thud. It must not be: coins.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `money.roll.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Scissors cutting." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A coin dropping on a hard surface." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A ratchet clicking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: a fat rubber-banded roll of bills landing on felt with a soft heavy thud. It must not be: coins.
- The buyer's reading of the texts side by side: FAILED, two of three: description 2 names something the row must not be; descriptions 1 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `money.roll.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("No audio was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:31 AM MT
  - 4: "A zipper zipping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:31 AM MT
  - 5: "Typing on a manual typewriter." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 6: no description came back ("No audio was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:30 AM MT
  - 7: no description came back ("Silence. No audio was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:31 AM MT
  - 8: "Scissors cutting" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:32 AM MT
- The row asks for: a fat rubber-banded roll of bills landing on felt with a soft heavy thud. It must not be: coins.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 4, 5 and 8 name another thing and miss what the row asks for; asks 1, 2, 3, 6, 7 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:30:21 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -26.2 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `money.roll.1`: from `money.roll.piece1.wav`; the piece starts 0.110 s and is 0.330 s long (the call held 1 whole stretch); brightness 1203 Hz (spectral centroid); loudness -26.2 dB, peak -10.0 dB, not turned up or down; cut 0.100 to 0.470 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/money.roll.1.ogg` (5896 bytes, decodes to 0.37 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.roll.1.mp3` (10388 bytes, decodes to 0.37 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `money.roll.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.roll.piece1.wav` (71084 bytes, sha256 9b422c21642fd7a3); both sets are encoded from it with no filter added
- `money.roll.2`: from `money.roll.piece2.wav`; the piece starts 0.130 s and is 0.530 s long (the call held 1 whole stretch); brightness 572 Hz (spectral centroid); loudness -25.1 dB, peak -11.9 dB, turned down 1.1 dB; cut 0.120 to 0.690 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/money.roll.2.ogg` (7630 bytes, decodes to 0.57 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.roll.2.mp3` (14996 bytes, decodes to 0.57 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)). LISTEN TO FIRST at Review stop 2 (a number of the piece stands out; that buys no remake): its brightness 572 Hz against the row's middle 1203 Hz
- `money.roll.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.roll.piece2.wav` (109484 bytes, sha256 121accda27375532); both sets are encoded from it with no filter added
- `money.roll.3`: from `money.roll.piece3.wav`; the piece starts 0.090 s and is 0.720 s long (the call held 1 whole stretch); brightness 3569 Hz (spectral centroid); loudness -28.2 dB, peak -8.8 dB, turned up 2.1 dB; cut 0.080 to 0.840 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/money.roll.3.ogg` (10579 bytes, decodes to 0.76 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.roll.3.mp3` (19604 bytes, decodes to 0.76 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)). LISTEN TO FIRST at Review stop 2 (a number of the piece stands out; that buys no remake): its brightness 3569 Hz against the row's middle 1203 Hz
- `money.roll.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.roll.piece3.wav` (145964 bytes, sha256 998c2fb4f2a8ca8f); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
