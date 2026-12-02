# cloth.satin

- Row: `sound/sounds.json`, `cloth.satin` (group room, order 3, kind piece, 1 s, takes 4, keep 4)
- Source: Donnie's jacket. When: Donnie moves
- Sounds like (the spec, not edited in the build): a satin bomber jacket swishing
- Must not: plastic bag crinkle

## Piece 1 (Dec 2, 2026, 2:26:45 AM MT)

- Why this call: piece 1 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A satin bomber jacket swishing softly as the wearer moves an arm. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6237 of 25000. The account read 94133 before and 94078 after (a drop of 55). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:26:41 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cloth.satin.piece1.wav` (192044 bytes, sha256 2f2b539d973dd5df); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -23.5 dB; true peak -23.4 dB; loudness -41.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -27.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.060 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a satin bomber jacket swishing". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (a swish that may break into parts; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 0.910 s; the call held 1 whole stretch; loudness -36.5 dB (the RMS of its loudest 0.05 s); brightness 1004 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:26:59 AM MT)

- Why this call: piece 2 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A satin bomber jacket swishing softly as the wearer moves an arm. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6248 of 25000. The account read 94078 before and 94078 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:26:55 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cloth.satin.piece2.wav` (192044 bytes, sha256 ff5eb6ea5963a97e); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -25.5 dB; true peak -25.4 dB; loudness -41.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -29.8 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 3 sounding parts; the longest silence between two is 0.050 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a satin bomber jacket swishing". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (a swish that may break into parts; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.100 s, length 0.900 s; the call held 1 whole stretch; loudness -37.3 dB (the RMS of its loudest 0.05 s); brightness 721 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:27:05 AM MT)

- Why this call: piece 3 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A satin bomber jacket swishing softly as the wearer moves an arm. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6259 of 25000. The account read 94078 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:27:03 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cloth.satin.piece3.wav` (192044 bytes, sha256 fb5953d0ff920e9e); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -22.5 dB; true peak -22.5 dB; loudness -40.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -28.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.050 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a satin bomber jacket swishing". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (a swish that may break into parts; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.120 s, length 0.880 s; the call held 1 whole stretch; loudness -37.5 dB (the RMS of its loudest 0.05 s); brightness 970 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 4 (Dec 2, 2026, 2:27:11 AM MT)

- Why this call: piece 4 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A satin bomber jacket swishing softly as the wearer moves an arm. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6270 of 25000. The account read 94078 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:27:10 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cloth.satin.piece4.wav` (192044 bytes, sha256 7b704635fae5fe5f); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -24.3 dB; true peak -24.1 dB; loudness -42.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -30.5 dB (silent is under -45 dB: kit/addenda/007, M13); QUIET: under -30 dB, so it is turned up at no cost when it is kept, not remade
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.060 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "a satin bomber jacket swishing". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (a swish that may break into parts; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.130 s, length 0.870 s; the call held 1 whole stretch; loudness -40.7 dB (the RMS of its loudest 0.05 s); brightness 1185 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `cloth.satin.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A ticking clock." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A coin flipping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:33 AM MT
  - 4: "Typing on a computer keyboard." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
- The row asks for: a satin bomber jacket swishing. It must not be: plastic bag crinkle.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 4 name another thing and miss what the row asks for; ask 3 came back with no description and is written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cloth.satin.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Water pouring." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Electric hair clippers buzzing" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
  - 4: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:33 AM MT
  - 5: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:34 AM MT
  - 6: "A metallic clink." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: a satin bomber jacket swishing. It must not be: plastic bag crinkle.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 3 and 6 name another thing and miss what the row asks for; asks 2, 4, 5 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cloth.satin.piece4.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A ping pong ball being hit." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:34 AM MT
  - 4: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:34 AM MT
  - 5: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:34 AM MT
  - 6: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:33 AM MT
  - 7: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:33 AM MT
  - 8: "A single bell chime." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:34 AM MT
- The row asks for: a satin bomber jacket swishing. It must not be: plastic bag crinkle.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1 and 8 name another thing and miss what the row asks for; asks 2, 3, 4, 5, 6, 7 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cloth.satin.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: no description came back ("Nothing. (No audio was provided or attached to this prompt.)"): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Water running from a faucet." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: no description came back ("Silence."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 4: "Typing on a typewriter" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
  - 5: "A person breathing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
- The row asks for: a satin bomber jacket swishing. It must not be: plastic bag crinkle.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 2, 4 and 5 name another thing and miss what the row asks for; asks 1, 3 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 5:35:50 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (a swish that may break into parts; the buyer's reading (it differs from the manager's list, which does not name the row)). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -37.5 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `cloth.satin.1`: from `cloth.satin.piece1.wav`; the piece starts 0.090 s and is 0.910 s long (the call held 1 whole stretch); brightness 1004 Hz (spectral centroid); loudness -36.5 dB, peak -27.2 dB, turned down 1.1 dB; cut 0.080 to 1.000 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cloth.satin.1.ogg` (14017 bytes, decodes to 0.92 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cloth.satin.1.mp3` (23636 bytes, decodes to 0.92 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cloth.satin.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cloth.satin.piece1.wav` (176684 bytes, sha256 b2a7231674251e1a); both sets are encoded from it with no filter added
- `cloth.satin.2`: from `cloth.satin.piece2.wav`; the piece starts 0.100 s and is 0.900 s long (the call held 1 whole stretch); brightness 721 Hz (spectral centroid); loudness -37.3 dB, peak -29.8 dB, turned down 0.3 dB; cut 0.090 to 1.000 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cloth.satin.2.ogg` (13874 bytes, decodes to 0.91 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cloth.satin.2.mp3` (23060 bytes, decodes to 0.91 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cloth.satin.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cloth.satin.piece2.wav` (174764 bytes, sha256 a9d1d524718de20a); both sets are encoded from it with no filter added
- `cloth.satin.3`: from `cloth.satin.piece3.wav`; the piece starts 0.120 s and is 0.880 s long (the call held 1 whole stretch); brightness 970 Hz (spectral centroid); loudness -37.5 dB, peak -28.7 dB, not turned up or down; cut 0.110 to 1.000 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cloth.satin.3.ogg` (13586 bytes, decodes to 0.89 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cloth.satin.3.mp3` (23060 bytes, decodes to 0.89 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cloth.satin.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cloth.satin.piece3.wav` (170924 bytes, sha256 bc5e6b056e8a9b47); both sets are encoded from it with no filter added
- `cloth.satin.4`: from `cloth.satin.piece4.wav`; the piece starts 0.130 s and is 0.870 s long (the call held 1 whole stretch); brightness 1185 Hz (spectral centroid); loudness -40.7 dB, peak -30.5 dB, turned up 3.1 dB; cut 0.120 to 1.000 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cloth.satin.4.ogg` (13556 bytes, decodes to 0.88 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cloth.satin.4.mp3` (22484 bytes, decodes to 0.88 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cloth.satin.4`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cloth.satin.piece4.wav` (169004 bytes, sha256 0ce4cf2ee42166a9); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
