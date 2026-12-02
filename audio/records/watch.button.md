# watch.button

- Row: `sound/sounds.json`, `watch.button` (group small, order 2, kind piece, 0.5 s, takes 3, keep 3)
- Source: the watch on the player's wrist. When: the help button on the wrist is pressed
- Sounds like (the spec, not edited in the build): the pusher of a metal wristwatch pressed: a tiny mechanical click
- Must not: a beep, a chime, any interface sound

## Piece 1 (Dec 2, 2026, 2:05:54 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "The metal pusher button on a mechanical wristwatch pressed once, tiny mechanical click. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 0.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 6, charged 6 by the API's character-cost header; running total 5167 of 25000. The account read 95290 before and null after (a drop of 0). That is 12.00 credits a second asked for, 12.50 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:05:51 GMT; character-cost: 6; content-type: audio/pcm; content-length: 92160
- File kept: `audio/sfx/source/watch.button.piece1.wav` (92204 bytes, sha256 4e665d46b55b4fee); raw 16-bit PCM at 48000 Hz, read as 2 channels (0.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.07 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 0.480 s, 48000 Hz, 2 channels; loudest sample -6.2 dB; true peak -5.7 dB; loudness -24.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 0.480 s against the row's 0.5 s (off by 0.020 s; allowed 0.050 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -7.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.220 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 0.5 s and one event: "the pusher of a metal wristwatch pressed: a tiny mechanical click". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.220 s; the call held 1 whole stretch; loudness -25.6 dB (the RMS of its loudest 0.05 s); brightness 5049 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:06:00 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "The metal pusher button on a mechanical wristwatch pressed once, tiny mechanical click. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 0.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 6, charged 6 by the API's character-cost header; running total 5173 of 25000. The account read 95290 before and null after (a drop of 0). That is 12.00 credits a second asked for, 12.50 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:05:58 GMT; character-cost: 6; content-type: audio/pcm; content-length: 92160
- File kept: `audio/sfx/source/watch.button.piece2.wav` (92204 bytes, sha256 90c0693f47bb1ed7); raw 16-bit PCM at 48000 Hz, read as 2 channels (0.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.89 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 0.480 s, 48000 Hz, 2 channels; loudest sample -6.4 dB; true peak -6.4 dB; loudness -25.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 0.480 s against the row's 0.5 s (off by 0.020 s; allowed 0.050 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -10.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.020 s for 0.150 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 0.5 s and one event: "the pusher of a metal wristwatch pressed: a tiny mechanical click". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.020 s, length 0.150 s; the call held 1 whole stretch; loudness -24.6 dB (the RMS of its loudest 0.05 s); brightness 7260 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:06:06 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "The metal pusher button on a mechanical wristwatch pressed once, tiny mechanical click. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 0.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 6, charged 6 by the API's character-cost header; running total 5179 of 25000. The account read 95148 before and null after (a drop of 0). That is 12.00 credits a second asked for, 12.50 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:06:03 GMT; character-cost: 6; content-type: audio/pcm; content-length: 92160
- File kept: `audio/sfx/source/watch.button.piece3.wav` (92204 bytes, sha256 87ad5fd2344ad0da); raw 16-bit PCM at 48000 Hz, read as 2 channels (0.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.92 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 0.480 s, 48000 Hz, 2 channels; loudest sample -4.3 dB; true peak -3.4 dB; loudness -23.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 0.480 s against the row's 0.5 s (off by 0.020 s; allowed 0.050 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -7.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.220 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 0.5 s and one event: "the pusher of a metal wristwatch pressed: a tiny mechanical click". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.220 s; the call held 1 whole stretch; loudness -23.3 dB (the RMS of its loudest 0.05 s); brightness 5433 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `watch.button.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Rolling dice." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("No audio was provided. Please attach or upload the recording so I can tell you what is heard!"): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("No audio provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:29 AM MT
  - 4: no description came back ("No audio was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:30 AM MT
  - 5: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:30 AM MT
  - 6: "A person speaking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: the pusher of a metal wristwatch pressed: a tiny mechanical click. It must not be: a beep, a chime, any interface sound.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1 and 6 name another thing and miss what the row asks for; asks 2, 3, 4, 5 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `watch.button.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Zipping a zipper." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A click." (does not fail); asked Dec 2, 2026, 3:29 AM MT
  - 4: "Turning pages of a book." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: the pusher of a metal wristwatch pressed: a tiny mechanical click. It must not be: a beep, a chime, any interface sound.
- The buyer's reading of the texts side by side: FAILED, two of three: description 3 names the row's thing or its kind of sound and nothing the row must not be; descriptions 1 and 4 name another thing and miss what the row asks for; ask 2 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `watch.button.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("No audio was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:29 AM MT
  - 4: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:30 AM MT
  - 5: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 6: "Coins jingling" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
  - 7: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:29 AM MT
  - 8: no description came back ("Nothing. (There was no audio file provided in your prompt)."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:30 AM MT
  - 9: "Bacon frying." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: the pusher of a metal wristwatch pressed: a tiny mechanical click. It must not be: a beep, a chime, any interface sound.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 6 and 9 name another thing and miss what the row asks for; asks 1, 2, 3, 4, 5, 7, 8 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).



## Piece 1 (Dec 2, 2026, 1:33:07 PM MT)

- Why this call: on a note, new take for piece 1: Brandon's note, Dec 2, 2026, about 12:30 PM MT (kit/addenda/012, M56)
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "The tiny side button of a small wristwatch pressed gently with a fingertip, one very faint, light, high tick, delicate and barely audible. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 0.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 6, charged 6 by the API's character-cost header; running total 10749 of 25000. The account read 89572 before and 89572 after (a drop of 0). That is 12.00 credits a second asked for, 12.50 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 20:33:03 GMT; character-cost: 6; content-type: audio/pcm; content-length: 92160
- File kept: `audio/sfx/source/watch.button.piece1.note.wav` (92204 bytes, sha256 c51d899bb72708f4); raw 16-bit PCM at 48000 Hz, read as 2 channels (0.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.39 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 0.480 s, 48000 Hz, 2 channels; loudest sample -6.7 dB; true peak -6.7 dB; loudness -30.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 0.480 s against the row's 0.5 s (off by 0.020 s; allowed 0.050 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -7.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.110 s for 0.310 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 0.5 s and one event. The words are the row's own prompt as `sound/sounds.json` has it since kit/addenda/012, sent as written
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.110 s, length 0.310 s; the call held 1 whole stretch; loudness -27.9 dB (the RMS of its loudest 0.05 s); brightness 8111 Hz (spectral centroid)
- On a note from Brandon (`kit/addenda/012-his-answer-at-review-stop-2.md`, section 3.2, M56): Brandon's note, Dec 2, 2026, about 12:30 PM MT. The row's words are the addendum's: sounds like "the small side button of a wristwatch pressed with a fingertip: one tiny, light, high tick, barely there"; must not be "a big button, a keyboard key, a mouse click, a light switch, a camera shutter, a beep, a chime, any interface sound"
- The prompt is the row's own, sent as written: 223 characters, no word cut and none added (the addendum: "Each prompt is sent as written here; each already asks for one event"). model and prompt_influence are the row's
- The take's own level before any levelling: loudest sample -6.7 dB, true peak -6.7 dB, -30.0 LUFS; the piece's loudest sample -7.5 dB, its loudness -27.9 dB. A quiet take is turned up at no cost when it ships; it is not remade for being quiet (kit/addenda/007, section 3.1)
- The pass marks (the manager's starting numbers for checks that need no ears; measured on the piece as the ship step cuts it):
  - PASS: watch: a tick, not a click: 13 ms of the cut lie within 20 dB of its peak, in slices of 1 ms by each slice's loudest sample (no more than 25 ms asked)
  - MISS: watch: length: the cut is 0.350 s long (no longer than 0.2 s asked)
  - PASS: watch: energy under 500 Hz: 1% of the cut's energy lies under 500 Hz (under 10% asked)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Piece 1, the remake (Dec 2, 2026, 1:34:04 PM MT)

- Why this call: on a note, remake for piece 1: watch: length; Brandon's note, Dec 2, 2026, about 12:30 PM MT (kit/addenda/012, M56)
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "The tiny side button of a small wristwatch pressed gently with a fingertip, one very faint, light, high tick, delicate and barely audible. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 0.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 6, charged 6 by the API's character-cost header; running total 10755 of 25000. The account read 89566 before and 89566 after (a drop of 0). That is 12.00 credits a second asked for, 12.50 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 20:34:02 GMT; character-cost: 6; content-type: audio/pcm; content-length: 92160
- File kept: `audio/sfx/source/watch.button.piece1.note.remake.wav` (92204 bytes, sha256 a04ed87cf82d8b4c); raw 16-bit PCM at 48000 Hz, read as 2 channels (0.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.70 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 0.480 s, 48000 Hz, 2 channels; loudest sample -3.1 dB; true peak -3.1 dB; loudness -26.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 0.480 s against the row's 0.5 s (off by 0.020 s; allowed 0.050 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -5.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one event: the call holds 1 whole stretch at silences of 0.3 s or longer: 0.000 s for 0.270 s
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 3 s; this call asks for 0.5 s and one event. The words are the row's own prompt as `sound/sounds.json` has it since kit/addenda/012, sent as written
- Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). Where a call holds more than one stretch, the loudest whole stretch is kept
- The piece: starts 0.000 s, length 0.270 s; the call held 1 whole stretch; loudness -25.6 dB (the RMS of its loudest 0.05 s); brightness 7694 Hz (spectral centroid)
- On a note from Brandon (`kit/addenda/012-his-answer-at-review-stop-2.md`, section 3.2, M56): Brandon's note, Dec 2, 2026, about 12:30 PM MT. The row's words are the addendum's: sounds like "the small side button of a wristwatch pressed with a fingertip: one tiny, light, high tick, barely there"; must not be "a big button, a keyboard key, a mouse click, a light switch, a camera shutter, a beep, a chime, any interface sound"
- The prompt is the row's own, sent as written: 223 characters, no word cut and none added (the addendum: "Each prompt is sent as written here; each already asks for one event"). model and prompt_influence are the row's
- The take's own level before any levelling: loudest sample -3.1 dB, true peak -3.1 dB, -26.7 LUFS; the piece's loudest sample -5.2 dB, its loudness -25.6 dB. A quiet take is turned up at no cost when it ships; it is not remade for being quiet (kit/addenda/007, section 3.1)
- The pass marks (the manager's starting numbers for checks that need no ears; measured on the piece as the ship step cuts it):
  - PASS: watch: a tick, not a click: 15 ms of the cut lie within 20 dB of its peak, in slices of 1 ms by each slice's loudest sample (no more than 25 ms asked)
  - MISS: watch: length: the cut is 0.300 s long (no longer than 0.2 s asked)
  - PASS: watch: energy under 500 Hz: 4% of the cut's energy lies under 500 Hz (under 10% asked)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 2:09:44 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- THE ROW'S LEVEL IS THE MANAGER'S NUMBER (kit/addenda/012, section 3.2, (2): "in the game a piece plays 14 dB lower than the pieces do now (a shipped peak of about -20 dBFS)"): every piece is brought to -38.6 dB by the measure of the next line, which is -24.6 dB (the loudness the row's pieces shipped at before, MEASURED) less 14 dB, and no piece's loudest sample in its cut is above -20 dB. The number is fixed: a piece bought later is brought to the same number, and shipping again turns nothing down twice. The game and the offline mixer play the file as loud as it is.
- Bought one event a call (Decision B19). Kind of event: one sound (one event is one sound; the buyer's reading, the manager's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -38.6 dB by that measure (the row's own number, the line above; a piece whose peak would pass -20 dB comes down alone by the rest), so they are within 1 dB of each other where no peak is held
- `watch.button.1`: from `watch.button.piece1.wav`; the piece starts 0.000 s and is 0.220 s long (the call held 1 whole stretch); brightness 5049 Hz (spectral centroid); loudness -25.6 dB, peak -7.6 dB, turned down 13 dB; cut 0.000 to 0.250 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/watch.button.1.ogg` (6308 bytes, decodes to 0.25 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/watch.button.1.mp3` (7508 bytes, decodes to 0.25 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `watch.button.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/watch.button.piece1.wav` (48044 bytes, sha256 c345a2a87d4ef169); both sets are encoded from it with no filter added
- `watch.button.2`: from `watch.button.piece2.wav`; the piece starts 0.020 s and is 0.150 s long (the call held 1 whole stretch); brightness 7260 Hz (spectral centroid); loudness -24.6 dB, peak -10.2 dB, turned down 14 dB; cut 0.010 to 0.200 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/watch.button.2.ogg` (4364 bytes, decodes to 0.19 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/watch.button.2.mp3` (5780 bytes, decodes to 0.19 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `watch.button.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/watch.button.piece2.wav` (36524 bytes, sha256 a5b758f0f69cb669); both sets are encoded from it with no filter added
- `watch.button.3`: from `watch.button.piece3.wav`; the piece starts 0.000 s and is 0.220 s long (the call held 1 whole stretch); brightness 5433 Hz (spectral centroid); loudness -23.3 dB, peak -7.0 dB, turned down 15.3 dB; cut 0.000 to 0.250 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/watch.button.3.ogg` (5916 bytes, decodes to 0.25 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/watch.button.3.mp3` (7508 bytes, decodes to 0.25 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `watch.button.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/watch.button.piece3.wav` (48044 bytes, sha256 1e2c5a5d6ca116a8); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
