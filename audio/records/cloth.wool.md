# cloth.wool

- Row: `sound/sounds.json`, `cloth.wool` (group room, order 3, kind piece, 1 s, takes 4, keep 4)
- Source: Sal's suit. When: Sal moves
- Sounds like (the spec, not edited in the build): a heavy wool suit sleeve brushing its own lining
- Must not: a nylon windbreaker

## Piece 1 (Dec 2, 2026, 2:26:09 AM MT)

- Why this call: piece 1 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A heavy wool suit rustling softly as the wearer moves an arm. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6193 of 25000. The account read 94177 before and 94133 after (a drop of 44). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:26:05 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cloth.wool.piece1.wav` (192044 bytes, sha256 ed01f3b1e8c30f47); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -23.0 dB; true peak -22.9 dB; loudness -39.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -26.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a heavy wool suit sleeve brushing its own lining". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (a soft brushing that may break into parts; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.110 s, length 0.800 s; the call held 1 whole stretch; loudness -37.2 dB (the RMS of its loudest 0.05 s); brightness 1441 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:26:22 AM MT)

- Why this call: piece 2 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A heavy wool suit rustling softly as the wearer moves an arm. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6204 of 25000. The account read 94133 before and 94133 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:26:19 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cloth.wool.piece2.wav` (192044 bytes, sha256 b064733545229627); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -25.2 dB; true peak -25.1 dB; loudness -41.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -28.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.040 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a heavy wool suit sleeve brushing its own lining". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (a soft brushing that may break into parts; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.100 s, length 0.900 s; the call held 1 whole stretch; loudness -39.8 dB (the RMS of its loudest 0.05 s); brightness 1555 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:26:29 AM MT)

- Why this call: piece 3 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A heavy wool suit rustling softly as the wearer moves an arm. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6215 of 25000. The account read 94133 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:26:27 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cloth.wool.piece3.wav` (192044 bytes, sha256 06e42dd36a242d45); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.02 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -20.2 dB; true peak -20.2 dB; loudness -39.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -25.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a heavy wool suit sleeve brushing its own lining". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (a soft brushing that may break into parts; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.100 s, length 0.830 s; the call held 1 whole stretch; loudness -37.5 dB (the RMS of its loudest 0.05 s); brightness 1748 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 4 (Dec 2, 2026, 2:26:35 AM MT)

- Why this call: piece 4 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A heavy wool suit rustling softly as the wearer moves an arm. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6226 of 25000. The account read 94133 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:26:33 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cloth.wool.piece4.wav` (192044 bytes, sha256 e78d8dd41ccc51c4); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -21.1 dB; true peak -21.1 dB; loudness -38.2 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -27.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a heavy wool suit sleeve brushing its own lining". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (a soft brushing that may break into parts; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 0.850 s; the call held 1 whole stretch; loudness -36.7 dB (the RMS of its loudest 0.05 s); brightness 1743 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `cloth.wool.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Typing on a computer keyboard." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("Nothing."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 4: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:33 AM MT
  - 5: "Keyboard typing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
  - 6: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:33 AM MT
  - 7: "A person speaking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: a heavy wool suit sleeve brushing its own lining. It must not be: a nylon windbreaker.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 2, 5 and 7 name another thing and miss what the row asks for; asks 1, 3, 4, 6 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cloth.wool.piece4.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A short beep." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A zipper." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 4: "A zipper zipping" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
- The row asks for: a heavy wool suit sleeve brushing its own lining. It must not be: a nylon windbreaker.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 2, 3 and 4 name another thing and miss what the row asks for; ask 1 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cloth.wool.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A zipper being zipped." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
  - 4: "A person clearing their throat." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 5: "A single bell chime." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
- The row asks for: a heavy wool suit sleeve brushing its own lining. It must not be: a nylon windbreaker.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 3, 4 and 5 name another thing and miss what the row asks for; asks 1, 2 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cloth.wool.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A person swallowing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
  - 4: "A person speaking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 5: "A person clearing their throat." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
- The row asks for: a heavy wool suit sleeve brushing its own lining. It must not be: a nylon windbreaker.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 3, 4 and 5 name another thing and miss what the row asks for; asks 1, 2 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 3:31:52 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (a soft brushing that may break into parts; the buyer's reading (it differs from the manager's list, which does not name the row)). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -37.5 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `cloth.wool.1`: from `cloth.wool.piece1.wav`; the piece starts 0.110 s and is 0.800 s long (the call held 1 whole stretch); brightness 1441 Hz (spectral centroid); loudness -37.2 dB, peak -26.5 dB, turned down 0.3 dB; cut 0.100 to 0.940 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cloth.wool.1.ogg` (12670 bytes, decodes to 0.84 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cloth.wool.1.mp3` (21332 bytes, decodes to 0.84 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cloth.wool.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cloth.wool.piece1.wav` (161324 bytes, sha256 6a5a715303119a5b); both sets are encoded from it with no filter added
- `cloth.wool.2`: from `cloth.wool.piece2.wav`; the piece starts 0.100 s and is 0.900 s long (the call held 1 whole stretch); brightness 1555 Hz (spectral centroid); loudness -39.8 dB, peak -28.9 dB, turned up 2.3 dB; cut 0.090 to 1.000 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cloth.wool.2.ogg` (13872 bytes, decodes to 0.91 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cloth.wool.2.mp3` (23060 bytes, decodes to 0.91 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cloth.wool.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cloth.wool.piece2.wav` (174764 bytes, sha256 d362f1d630c3962c); both sets are encoded from it with no filter added
- `cloth.wool.3`: from `cloth.wool.piece3.wav`; the piece starts 0.100 s and is 0.830 s long (the call held 1 whole stretch); brightness 1748 Hz (spectral centroid); loudness -37.5 dB, peak -25.0 dB, not turned up or down; cut 0.090 to 0.960 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cloth.wool.3.ogg` (12964 bytes, decodes to 0.87 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cloth.wool.3.mp3` (22484 bytes, decodes to 0.87 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cloth.wool.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cloth.wool.piece3.wav` (167084 bytes, sha256 f943abc436cdbedc); both sets are encoded from it with no filter added
- `cloth.wool.4`: from `cloth.wool.piece4.wav`; the piece starts 0.090 s and is 0.850 s long (the call held 1 whole stretch); brightness 1743 Hz (spectral centroid); loudness -36.7 dB, peak -27.5 dB, turned down 0.8 dB; cut 0.080 to 0.970 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cloth.wool.4.ogg` (13535 bytes, decodes to 0.89 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cloth.wool.4.mp3` (23060 bytes, decodes to 0.89 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cloth.wool.4`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cloth.wool.piece4.wav` (170924 bytes, sha256 e4e6e6ca99f211e9); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
