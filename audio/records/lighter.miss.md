# lighter.miss

- Row: `sound/sounds.json`, `lighter.miss` (group fire, order 3, kind piece, 1 s, takes 2, keep 2)
- Source: the lighter. When: the wheel is struck and nothing catches
- Sounds like (the spec, not edited in the build): a flint wheel rasping with sparks and no flame
- Must not: a click

## Piece 1 (Dec 2, 2026, 2:21:55 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A flint wheel on a petrol lighter struck with sparks but no flame, dry rasp. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5862 of 25000. The account read 94520 before and 94520 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:21:51 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/lighter.miss.piece1.wav` (192044 bytes, sha256 ee2ceb10e6b5cd2a); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.30 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -4.2 dB; true peak -3.7 dB; loudness -26.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 2 whole stretches at silences of 0.3 s or longer; the loudest is kept (Decision B19): 0.040 s for 0.130 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1 s and one event: "a flint wheel rasping with sparks and no flame". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.040 s, length 0.130 s; the call held 2 whole stretches; loudness -20.6 dB (the RMS of its loudest 0.05 s); brightness 7108 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:22:02 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A flint wheel on a petrol lighter struck with sparks but no flame, dry rasp. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5873 of 25000. The account read 94520 before and 94520 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:21:58 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/lighter.miss.piece2.wav` (192044 bytes, sha256 74bf2e827a1c6709); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.23 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -5.5 dB; true peak -5.4 dB; loudness -23.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -5.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.230 s for 0.440 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1 s and one event: "a flint wheel rasping with sparks and no flame". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.230 s, length 0.440 s; the call held 1 whole stretch; loudness -20.9 dB (the RMS of its loudest 0.05 s); brightness 6781 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `lighter.miss.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A lighter clicking" (FAILS, (a) names something the row must not be); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Opening a soda can" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A lighter igniting." (does not fail); asked Dec 2, 2026, 3:31 AM MT
- The row asks for: a flint wheel rasping with sparks and no flame. It must not be: a click.
- The buyer's reading of the texts side by side: FAILED, two of three: description 3 names the row's thing or its kind of sound and nothing the row must not be; description 1 names something the row must not be; description 2 names another thing and misses what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `lighter.miss.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A lighter striking." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A cigarette lighter being struck." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Striking a match." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:31 AM MT
- The row asks for: a flint wheel rasping with sparks and no flame. It must not be: a click.
- The buyer's reading of the texts side by side: not failed: descriptions 1 and 2 name the row's thing or its kind of sound and nothing the row must not be; description 3 names another thing and misses what the row asks for; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:31:21 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -20.9 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `lighter.miss.1`: from `lighter.miss.piece1.wav`; the piece starts 0.040 s and is 0.130 s long (the call held 2 whole stretches; the loudest is kept); brightness 7108 Hz (spectral centroid); loudness -20.6 dB, peak -4.4 dB, turned down 0.3 dB; cut 0.030 to 0.200 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/lighter.miss.1.ogg` (4183 bytes, decodes to 0.17 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/lighter.miss.1.mp3` (5780 bytes, decodes to 0.17 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `lighter.miss.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/lighter.miss.piece1.wav` (32684 bytes, sha256 76b4be16e604fe65); both sets are encoded from it with no filter added
- `lighter.miss.2`: from `lighter.miss.piece2.wav`; the piece starts 0.230 s and is 0.440 s long (the call held 1 whole stretch); brightness 6781 Hz (spectral centroid); loudness -20.9 dB, peak -5.7 dB, not turned up or down; cut 0.220 to 0.700 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/lighter.miss.2.ogg` (7934 bytes, decodes to 0.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/lighter.miss.2.mp3` (12692 bytes, decodes to 0.48 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)). LISTEN TO FIRST at Review stop 2 (a number of the piece stands out; that buys no remake): its length 0.44 s against the row's middle 0.13 s
- `lighter.miss.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/lighter.miss.piece2.wav` (92204 bytes, sha256 998b8713a369ea30); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
