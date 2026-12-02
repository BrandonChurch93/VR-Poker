# pour.glug

- Row: `sound/sounds.json`, `pour.glug` (group drinks, order 2, kind piece, 1 s, takes 4, keep 4)
- Source: the bottle neck. When: over the stream, as air goes back into the bottle
- Sounds like (the spec, not edited in the build): single soft glugs from the neck of a full glass bottle
- Must not: water cooler bubbles

## Piece 1 (Dec 2, 2026, 1:53:54 AM MT)

- Why this call: piece 1 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One single soft glug from the neck of a full glass liquor bottle being poured. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4765 of 25000. The account read 95572 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:53:51 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/pour.glug.piece1.wav` (192044 bytes, sha256 cb91b9155b521d35); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.42 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -20.2 dB; true peak -20.2 dB; loudness -37.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -20.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.050 s for 0.830 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "single soft glugs from the neck of a full glass bottle". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.050 s, length 0.830 s; the call held 1 whole stretch; loudness -28.6 dB (the RMS of its loudest 0.05 s); brightness 378 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 1:54:00 AM MT)

- Why this call: piece 2 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One single soft glug from the neck of a full glass liquor bottle being poured. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4776 of 25000. The account read 95572 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:53:58 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/pour.glug.piece2.wav` (192044 bytes, sha256 8375340b1ad70907); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.38 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -15.6 dB; true peak -15.6 dB; loudness -39.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -15.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.770 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "single soft glugs from the neck of a full glass bottle". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.770 s; the call held 1 whole stretch; loudness -34.0 dB (the RMS of its loudest 0.05 s); brightness 2633 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 1:54:07 AM MT)

- Why this call: piece 3 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One single soft glug from the neck of a full glass liquor bottle being poured. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4787 of 25000. The account read 95572 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:54:05 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/pour.glug.piece3.wav` (192044 bytes, sha256 532b7a497d85d633); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.43 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -22.7 dB; true peak -22.7 dB; loudness -37.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -22.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.060 s for 0.940 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "single soft glugs from the neck of a full glass bottle". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.060 s, length 0.940 s; the call held 1 whole stretch; loudness -31.4 dB (the RMS of its loudest 0.05 s); brightness 519 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 4 (Dec 2, 2026, 1:54:13 AM MT)

- Why this call: piece 4 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "One single soft glug from the neck of a full glass liquor bottle being poured. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 4798 of 25000. The account read 95572 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:54:11 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/pour.glug.piece4.wav` (192044 bytes, sha256 f3aee05625d27011); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.49 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -24.9 dB; true peak -24.9 dB; loudness -39.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -25.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.130 s for 0.770 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "single soft glugs from the neck of a full glass bottle". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.130 s, length 0.770 s; the call held 1 whole stretch; loudness -32.9 dB (the RMS of its loudest 0.05 s); brightness 595 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `pour.glug.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A drop of water." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A single water drop." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Brushing teeth." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: single soft glugs from the neck of a full glass bottle. It must not be: water cooler bubbles.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `pour.glug.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A ticking clock." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Liquid pouring" (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Liquid pouring." (does not fail); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: single soft glugs from the neck of a full glass bottle. It must not be: water cooler bubbles.
- The buyer's reading of the texts side by side: not failed: one fail of three: descriptions 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; description 1 names another thing and misses what the row asks for
- Listening: UNKNOWN (nobody in the build can hear).

## `pour.glug.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("Nothing. (No audio file was provided or attached)."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("Nothing."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("No audio was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:28 AM MT
  - 4: "Scissors snipping" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
  - 5: "A glass clink." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 6: no description came back ("No audio was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:27 AM MT
  - 7: "Zipping a zipper." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:28 AM MT
- The row asks for: single soft glugs from the neck of a full glass bottle. It must not be: water cooler bubbles.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 4, 5 and 7 name another thing and miss what the row asks for; asks 1, 2, 3, 6 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `pour.glug.piece4.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A person speaking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A wooden block dropping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("No audio was provided. Please attach or play the audio file so I can tell you what is heard."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:28 AM MT
  - 4: no description came back ("Nothing is heard, as no audio file was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:29 AM MT
  - 5: "Scissors snipping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: single soft glugs from the neck of a full glass bottle. It must not be: water cooler bubbles.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 5 name another thing and miss what the row asks for; asks 3, 4 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:11:58 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -32.9 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `pour.glug.1`: from `pour.glug.piece1.wav`; the piece starts 0.050 s and is 0.830 s long (the call held 1 whole stretch); brightness 378 Hz (spectral centroid); loudness -28.6 dB, peak -20.2 dB, turned down 4.3 dB; cut 0.040 to 0.910 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/pour.glug.1.ogg` (13688 bytes, decodes to 0.87 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/pour.glug.1.mp3` (22484 bytes, decodes to 0.87 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `pour.glug.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/pour.glug.piece1.wav` (167084 bytes, sha256 4b429300bc29ce9a); both sets are encoded from it with no filter added
- `pour.glug.2`: from `pour.glug.piece2.wav`; the piece starts 0.000 s and is 0.770 s long (the call held 1 whole stretch); brightness 2633 Hz (spectral centroid); loudness -34.0 dB, peak -15.9 dB, turned up 1.1 dB; cut 0.000 to 0.800 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/pour.glug.2.ogg` (13788 bytes, decodes to 0.8 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/pour.glug.2.mp3` (20756 bytes, decodes to 0.8 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)). LISTEN TO FIRST at Review stop 2 (a number of the piece stands out; that buys no remake): its brightness 2633 Hz against the row's middle 519 Hz
- `pour.glug.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/pour.glug.piece2.wav` (153644 bytes, sha256 44fcd506ee1f541a); both sets are encoded from it with no filter added
- `pour.glug.3`: from `pour.glug.piece3.wav`; the piece starts 0.060 s and is 0.940 s long (the call held 1 whole stretch); brightness 519 Hz (spectral centroid); loudness -31.4 dB, peak -22.7 dB, turned down 1.5 dB; cut 0.050 to 1.000 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/pour.glug.3.ogg` (14899 bytes, decodes to 0.95 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/pour.glug.3.mp3` (24212 bytes, decodes to 0.95 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `pour.glug.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/pour.glug.piece3.wav` (182444 bytes, sha256 c239a309f0dc2d18); both sets are encoded from it with no filter added
- `pour.glug.4`: from `pour.glug.piece4.wav`; the piece starts 0.130 s and is 0.770 s long (the call held 1 whole stretch); brightness 595 Hz (spectral centroid); loudness -32.9 dB, peak -25.2 dB, not turned up or down; cut 0.120 to 0.930 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/pour.glug.4.ogg` (13607 bytes, decodes to 0.81 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/pour.glug.4.mp3` (20756 bytes, decodes to 0.81 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `pour.glug.4`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/pour.glug.piece4.wav` (155564 bytes, sha256 9d53d4c9f9ff35b6); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
