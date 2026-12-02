# peanut.ashtray

- Row: `sound/sounds.json`, `peanut.ashtray` (group small, order 3, kind piece, 1 s, takes 2, keep 2)
- Source: the ashtray. When: a peanut lands in the ashtray
- Sounds like (the spec, not edited in the build): a peanut tinking into a heavy glass ashtray
- Must not: a coin

## Piece 1 (Dec 2, 2026, 2:24:15 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single unshelled peanut dropped into a heavy glass ashtray, small tink. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6038 of 25000. The account read 94332 before and 94332 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:24:12 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.ashtray.piece1.wav` (192044 bytes, sha256 0a784934cdeba42b); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.1 dB; true peak -1.0 dB; loudness -24.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.640 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1 s and one event: "a peanut tinking into a heavy glass ashtray". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.640 s; the call held 1 whole stretch; loudness -16.9 dB (the RMS of its loudest 0.05 s); brightness 1993 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:24:29 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single unshelled peanut dropped into a heavy glass ashtray, small tink. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6049 of 25000. The account read 94332 before and 94332 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:24:26 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.ashtray.piece2.wav` (192044 bytes, sha256 8a381896cb99370a); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.96 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -0.9 dB; true peak -0.9 dB; loudness -23.0 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.130 s for 0.230 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1 s and one event: "a peanut tinking into a heavy glass ashtray". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.130 s, length 0.230 s; the call held 1 whole stretch; loudness -18.3 dB (the RMS of its loudest 0.05 s); brightness 3293 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `peanut.ashtray.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A small bell dinging." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A bell ringing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A stapler being used." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:32 AM MT
- The row asks for: a peanut tinking into a heavy glass ashtray. It must not be: a coin.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `peanut.ashtray.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A person typing on a keyboard." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A zipper being zipped." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A coin dropping." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, 3:32 AM MT
- The row asks for: a peanut tinking into a heavy glass ashtray. It must not be: a coin.
- The buyer's reading of the texts side by side: FAILED, two of three: description 3 names something the row must not be; descriptions 1 and 2 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).



## Piece 1 (Dec 2, 2026, 1:36:08 PM MT)

- Why this call: on a note, new take for piece 1: Brandon's note, Dec 2, 2026, about 12:30 PM MT (kit/addenda/012, M56)
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single peanut in its shell dropped once into a heavy, empty glass ashtray, one light, dry tick on thick glass with a short glassy ring. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 10766 of 25000. The account read 89560 before and 89560 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 20:36:05 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.ashtray.piece1.note.wav` (192044 bytes, sha256 3a723cc13539a64c); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.77 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -0.8 dB; loudness -23.7 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.070 s for 0.610 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1 s and one event. The words are the row's own prompt as `sound/sounds.json` has it since kit/addenda/012, sent as written
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.070 s, length 0.610 s; the call held 1 whole stretch; loudness -16.4 dB (the RMS of its loudest 0.05 s); brightness 2674 Hz (spectral centroid)
- On a note from Brandon (`kit/addenda/012-his-answer-at-review-stop-2.md`, section 3.2, M56): Brandon's note, Dec 2, 2026, about 12:30 PM MT. The row's words are the addendum's: sounds like "one peanut in its shell dropped into a heavy glass ashtray: one light, dry tick on thick glass with a short glassy ring; heard to be glass"; must not be "a coin, a marble, a pebble, metal, a knock on wood, two hits"
- The prompt is the row's own, sent as written: 222 characters, no word cut and none added (the addendum: "Each prompt is sent as written here; each already asks for one event"). model and prompt_influence are the row's
- The take's own level before any levelling: loudest sample -1.0 dB, true peak -0.8 dB, -23.7 LUFS; the piece's loudest sample -1.4 dB, its loudness -16.4 dB. A quiet take is turned up at no cost when it ships; it is not remade for being quiet (kit/addenda/007, section 3.1)
- The pass marks (the manager's starting numbers for checks that need no ears; measured on the piece as the ship step cuts it):
  - MISS: peanut: one hit only: 3 sounds parted by a silence of 0.1 s or more (one asked): 0.03 to 0.12 s (0.09 s); 0.24 to 0.29 s (0.05 s); 0.60 to 0.61 s (0.01 s); counted in slices of 10 ms within 25 dB of the loudest slice
  - MISS: peanut: length: the cut is 0.650 s long (0.1 to 0.5 s asked)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Piece 1, the remake (Dec 2, 2026, 1:37:03 PM MT)

- Why this call: on a note, remake for piece 1: peanut: one hit only + peanut: length; Brandon's note, Dec 2, 2026, about 12:30 PM MT (kit/addenda/012, M56)
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single peanut in its shell dropped once into a heavy, empty glass ashtray, one light, dry tick on thick glass with a short glassy ring. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 10777 of 25000. The account read 89549 before and 89549 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 20:37:00 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/peanut.ashtray.piece1.note.remake.wav` (192044 bytes, sha256 0f7b511a542f54d2); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.90 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -0.5 dB; loudness -22.0 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.020 s for 0.420 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 1 s and one event. The words are the row's own prompt as `sound/sounds.json` has it since kit/addenda/012, sent as written
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.020 s, length 0.420 s; the call held 1 whole stretch; loudness -14.7 dB (the RMS of its loudest 0.05 s); brightness 1837 Hz (spectral centroid)
- On a note from Brandon (`kit/addenda/012-his-answer-at-review-stop-2.md`, section 3.2, M56): Brandon's note, Dec 2, 2026, about 12:30 PM MT. The row's words are the addendum's: sounds like "one peanut in its shell dropped into a heavy glass ashtray: one light, dry tick on thick glass with a short glassy ring; heard to be glass"; must not be "a coin, a marble, a pebble, metal, a knock on wood, two hits"
- The prompt is the row's own, sent as written: 222 characters, no word cut and none added (the addendum: "Each prompt is sent as written here; each already asks for one event"). model and prompt_influence are the row's
- The take's own level before any levelling: loudest sample -1.0 dB, true peak -0.5 dB, -22.0 LUFS; the piece's loudest sample -2.6 dB, its loudness -14.7 dB. A quiet take is turned up at no cost when it ships; it is not remade for being quiet (kit/addenda/007, section 3.1)
- The pass marks (the manager's starting numbers for checks that need no ears; measured on the piece as the ship step cuts it):
  - MISS: peanut: one hit only: 2 sounds parted by a silence of 0.1 s or more (one asked): 0.02 to 0.13 s (0.11 s); 0.35 to 0.41 s (0.06 s); counted in slices of 10 ms within 25 dB of the loudest slice
  - PASS: peanut: length: the cut is 0.460 s long (0.1 to 0.5 s asked)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 3:58:07 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -18.3 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `peanut.ashtray.1`: A CUT BY THE MANAGER'S WORD, at no cost (kit/addenda/013, section 3.3 (M63)), in place of the old piece. From the take `audio/sfx/source/peanut.ashtray.piece1.note.remake.wav` (sha256 0f7b511a542f54d2, bought on Brandon's note of Dec 2, 2026, about 12:30 PM MT). How: the first hit alone, from 0.02 to 0.29 s of the take, the last 0.03 s faded out; the second sound is left out; no filter. The stretch 0.02 to 0.29 s of the take (0.270 s), faded in over 0.005 s and out over 0.03 s.
- `peanut.ashtray.1`: the marks of kit/addenda/012 on the cut, MEASURED before its fades on the mean of the two channels: PASS: peanut: one hit only: 1 sound parted by a silence of 0.1 s or more (one asked): 0.01 to 0.12 s (0.11 s); counted in slices of 10 ms within 25 dB of the loudest slice; PASS: peanut: length: the cut is 0.270 s long (0.1 to 0.5 s asked). The kit's own lines on the cut as it ships: PASS: a piece, not a blip: the longest stretch over the silence line (40 dB under the cut's own peak, slices of 0.01 s) is 0.160 s (at least 0.05 s asked); PASS: no clipping: 0 runs of 3 or more samples at full scale; PASS: not silent: the loudest sample is -4.4 dB (silent is under -45 dB). Its 10 ms slices spread by 19.09 dB (standard deviation).
- `peanut.ashtray.1`: the level, a starting number: it is brought to the level piece 2 of the row ships at, -24.34 dB by the K-weighted mean level over the whole cut with no gate (MEASURED on `audio/sfx/cuts/peanut.ashtray.piece2.wav`). As cut it read -20.91 dB by that measure with a peak of -2.63 dBFS; it is turned down 3.43 dB; as it ships the cut reads -24.34 dB with a peak of -6.06 dBFS (the louder channel -4.42 dBFS). MEASURED. `public/audio/opus/sfx/peanut.ashtray.1.ogg` (6652 bytes, decodes to 0.27 s, loudest decoded sample -4.3 dB; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.ashtray.1.mp3` (8084 bytes, decodes to 0.27 s, loudest decoded sample -3.9 dB; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)).
- `peanut.ashtray.1`: described blind by a tool, with no ElevenLabs credit and no ledger row; what the listening tool itself costs the account is UNKNOWN (STATED by evaluate_audio, Dec 2, 2026, 3:00 PM MT; not a hearing; it fails nothing): a copy of the cut, byte for byte (sha256 7ff19600dea09704), under a name that says nothing, with the one question "In a few words, what is heard in this recording? Say only what is heard.". Its words: "A person speaking.". Asked 1 time; every answer in the order asked: "A person speaking." (Dec 2, 2026, 3:00 PM MT). The answer in force describes a sound (the manager's call M76). How it sounds: UNKNOWN until Brandon has heard it.
- `peanut.ashtray.1`: its own lossless cut, holding what ships (the filter where the row has one, the stretch, the two fades, the level): `audio/sfx/cuts/peanut.ashtray.piece1.wav` (51884 bytes, sha256 7ff19600dea09704); both sets are encoded from it with no filter added
- `peanut.ashtray.1`: the card's line (the list's field `cardLine`): Cut from a longer take (peanut.ashtray.piece1.note.remake.wav, 0.02 to 0.29 s of 1.00 s). kit/addenda/013, section 3.3 (M63).
- `peanut.ashtray.2`: from `peanut.ashtray.piece2.wav`; the piece starts 0.130 s and is 0.230 s long (the call held 1 whole stretch); brightness 3293 Hz (spectral centroid); loudness -18.3 dB, peak -2.7 dB, not turned up or down; cut 0.120 to 0.390 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/peanut.ashtray.2.ogg` (6619 bytes, decodes to 0.27 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/peanut.ashtray.2.mp3` (8084 bytes, decodes to 0.27 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `peanut.ashtray.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/peanut.ashtray.piece2.wav` (51884 bytes, sha256 e82670ce9c128097); both sets are encoded from it with no filter added
- `peanut.ashtray.2`: held to the peak on the file that ships (Decision B59), at no cost: the shipped files' loudest decoded samples were opus -0.8 dB, mp3 -0.9 dB against the limit -1 dB; the lossless cut was turned down 0.3 dB in 1 step (each step: the overshoot then measured and 0.1 dB) and both sets encoded again; now opus -1.1 dB, mp3 -1.1 dB.
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
