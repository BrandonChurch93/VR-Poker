# drop.plastic_floor

- Row: `sound/sounds.json`, `drop.plastic_floor` (group room, order 3, kind piece, 1 s, takes 2, keep 2)
- Source: where it lands. When: a heavy plastic thing hits the floor (camera, tape player)
- Sounds like (the spec, not edited in the build): a heavy plastic case hitting a wood floor: a hollow knock
- Must not: breaking

## Piece 1 (Dec 2, 2026, 2:28:26 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A heavy plastic case dropped onto a wooden floor, hollow knock. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6358 of 25000. The account read 94012 before and 94012 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:28:23 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/drop.plastic_floor.piece1.wav` (192044 bytes, sha256 5d4f9eab54b09d84); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -1.0 dB; loudness -22.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.090 s for 0.310 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a heavy plastic case hitting a wood floor: a hollow knock". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.090 s, length 0.310 s; the call held 1 whole stretch; loudness -17.6 dB (the RMS of its loudest 0.05 s); brightness 877 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:28:39 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A heavy plastic case dropped onto a wooden floor, hollow knock. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6369 of 25000. The account read 94012 before and 93957 after (a drop of 55). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:28:36 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/drop.plastic_floor.piece2.wav` (192044 bytes, sha256 324e5687329febe8); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.1 dB; true peak -1.1 dB; loudness -24.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.090 s for 0.480 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a heavy plastic case hitting a wood floor: a hollow knock". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.090 s, length 0.480 s; the call held 1 whole stretch; loudness -15.9 dB (the RMS of its loudest 0.05 s); brightness 801 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `drop.plastic_floor.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A dog barking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("No audio was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:34 AM MT
  - 4: "A dart hitting a dartboard." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
  - 5: "A mousetrap snapping" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
- The row asks for: a heavy plastic case hitting a wood floor: a hollow knock. It must not be: breaking.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 4 and 5 name another thing and miss what the row asks for; asks 2, 3 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `drop.plastic_floor.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("Nothing."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A mechanical click." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A book dropping." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 4: "A door sliding open." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
- The row asks for: a heavy plastic case hitting a wood floor: a hollow knock. It must not be: breaking.
- The buyer's reading of the texts side by side: FAILED, two of three: description 3 names the row's thing or its kind of sound and nothing the row must not be; descriptions 2 and 4 name another thing and miss what the row asks for; ask 1 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 1:59:52 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -18.0 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `drop.plastic_floor.1`: from `drop.plastic_floor.piece1.wav`; the piece starts 0.090 s and is 0.310 s long (the call held 1 whole stretch); brightness 877 Hz (spectral centroid); loudness -17.6 dB, peak -1.5 dB, turned down 0.5 dB; cut 0.080 to 0.430 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/drop.plastic_floor.1.ogg` (6065 bytes, decodes to 0.35 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/drop.plastic_floor.1.mp3` (9812 bytes, decodes to 0.35 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `drop.plastic_floor.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/drop.plastic_floor.piece1.wav` (67244 bytes, sha256 4df52e336ad779ee); both sets are encoded from it with no filter added
- `drop.plastic_floor.2`: from `drop.plastic_floor.piece2.wav`; the piece starts 0.090 s and is 0.480 s long (the call held 1 whole stretch); brightness 801 Hz (spectral centroid); loudness -15.9 dB, peak -1.9 dB, turned down 2.1 dB; cut 0.080 to 0.600 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/drop.plastic_floor.2.ogg` (9522 bytes, decodes to 0.52 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/drop.plastic_floor.2.mp3` (13844 bytes, decodes to 0.52 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `drop.plastic_floor.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/drop.plastic_floor.piece2.wav` (99884 bytes, sha256 5b6905b4eaf10126); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
