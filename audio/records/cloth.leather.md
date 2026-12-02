# cloth.leather

- Row: `sound/sounds.json`, `cloth.leather` (group room, order 3, kind piece, 1 s, takes 4, keep 4)
- Source: Vince's jacket. When: Vince moves
- Sounds like (the spec, not edited in the build): an old leather jacket creaking softly at the elbow
- Must not: a saddle, a squeaky toy

## Piece 1 (Dec 2, 2026, 2:25:31 AM MT)

- Why this call: piece 1 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A soft old leather jacket creaking gently as the wearer moves an arm. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6149 of 25000. The account read 94177 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:25:29 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cloth.leather.piece1.wav` (192044 bytes, sha256 30955197c071cdbe); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.96 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -23.5 dB; true peak -23.5 dB; loudness -39.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -23.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "an old leather jacket creaking softly at the elbow". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (soft creaks: more than one; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.110 s, length 0.820 s; the call held 1 whole stretch; loudness -40.5 dB (the RMS of its loudest 0.05 s); brightness 1151 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:25:40 AM MT)

- Why this call: piece 2 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A soft old leather jacket creaking gently as the wearer moves an arm. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6160 of 25000. The account read 94177 before and 94177 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:25:37 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cloth.leather.piece2.wav` (192044 bytes, sha256 b347331841385abf); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -22.8 dB; true peak -22.8 dB; loudness -39.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -24.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "an old leather jacket creaking softly at the elbow". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (soft creaks: more than one; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.100 s, length 0.820 s; the call held 1 whole stretch; loudness -37.7 dB (the RMS of its loudest 0.05 s); brightness 786 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:25:47 AM MT)

- Why this call: piece 3 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A soft old leather jacket creaking gently as the wearer moves an arm. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6171 of 25000. The account read 94177 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:25:45 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cloth.leather.piece3.wav` (192044 bytes, sha256 5cdafc37e33fe762); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.91 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -21.4 dB; true peak -21.4 dB; loudness -38.0 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -22.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.010 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "an old leather jacket creaking softly at the elbow". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (soft creaks: more than one; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 0.860 s; the call held 1 whole stretch; loudness -35.8 dB (the RMS of its loudest 0.05 s); brightness 1056 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 4 (Dec 2, 2026, 2:25:59 AM MT)

- Why this call: piece 4 of 4
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A soft old leather jacket creaking gently as the wearer moves an arm. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 6182 of 25000. The account read 94177 before and 94177 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:25:52 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/cloth.leather.piece4.wav` (192044 bytes, sha256 a0ab3d87ae334f06); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -22.6 dB; true peak -22.5 dB; loudness -41.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -26.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 1 sounding parts; the longest silence between two is 0.000 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 1 s and one event: "an old leather jacket creaking softly at the elbow". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (soft creaks: more than one; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.100 s, length 0.830 s; the call held 1 whole stretch; loudness -40.7 dB (the RMS of its loudest 0.05 s); brightness 1206 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `cloth.leather.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Finger snapping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: no description came back ("No audio was provided."): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A person speaking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
  - 4: no description came back ("No audio was provided with your request, so nothing is heard. Please attach or upload the audio file!"): not run, the tool's fault, neither a pass nor a fail; asked Dec 2, 2026, 3:33 AM MT
  - 5: "A train engine humming and clanking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
- The row asks for: an old leather jacket creaking softly at the elbow. It must not be: a saddle, a squeaky toy.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 3 and 5 name another thing and miss what the row asks for; asks 2, 4 came back with no description and are written not run. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cloth.leather.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A click or tap." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A pig squealing and grunting" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Liquid spraying." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
- The row asks for: an old leather jacket creaking softly at the elbow. It must not be: a saddle, a squeaky toy.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cloth.leather.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A clicking sound." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A clicking sound." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A bell ringing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
- The row asks for: an old leather jacket creaking softly at the elbow. It must not be: a saddle, a squeaky toy.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `cloth.leather.piece4.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A guiro being played." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A squeaking swing" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Wind blowing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:33 AM MT
- The row asks for: an old leather jacket creaking softly at the elbow. It must not be: a saddle, a squeaky toy.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 5:16:02 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (soft creaks: more than one; the buyer's reading (it differs from the manager's list, which does not name the row)). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -40.5 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `cloth.leather.1`: from `cloth.leather.piece1.wav`; the piece starts 0.110 s and is 0.820 s long (the call held 1 whole stretch); brightness 1151 Hz (spectral centroid); loudness -40.5 dB, peak -23.9 dB, not turned up or down; cut 0.100 to 0.960 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cloth.leather.1.ogg` (15055 bytes, decodes to 0.86 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cloth.leather.1.mp3` (21908 bytes, decodes to 0.86 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cloth.leather.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cloth.leather.piece1.wav` (165164 bytes, sha256 67a9d849dbb40bd9); both sets are encoded from it with no filter added
- `cloth.leather.2`: from `cloth.leather.piece2.wav`; the piece starts 0.100 s and is 0.820 s long (the call held 1 whole stretch); brightness 786 Hz (spectral centroid); loudness -37.7 dB, peak -24.7 dB, turned down 2.8 dB; cut 0.090 to 0.950 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cloth.leather.2.ogg` (13809 bytes, decodes to 0.86 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cloth.leather.2.mp3` (21908 bytes, decodes to 0.86 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cloth.leather.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cloth.leather.piece2.wav` (165164 bytes, sha256 0c7e7ee2982f6536); both sets are encoded from it with no filter added
- `cloth.leather.3`: from `cloth.leather.piece3.wav`; the piece starts 0.090 s and is 0.860 s long (the call held 1 whole stretch); brightness 1056 Hz (spectral centroid); loudness -35.8 dB, peak -22.0 dB, turned down 4.8 dB; cut 0.080 to 0.980 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cloth.leather.3.ogg` (13758 bytes, decodes to 0.9 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cloth.leather.3.mp3` (23060 bytes, decodes to 0.9 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cloth.leather.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cloth.leather.piece3.wav` (172844 bytes, sha256 b02a855f424edb6e); both sets are encoded from it with no filter added
- `cloth.leather.4`: from `cloth.leather.piece4.wav`; the piece starts 0.100 s and is 0.830 s long (the call held 1 whole stretch); brightness 1206 Hz (spectral centroid); loudness -40.7 dB, peak -26.1 dB, turned up 0.2 dB; cut 0.090 to 0.960 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/cloth.leather.4.ogg` (13897 bytes, decodes to 0.87 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/cloth.leather.4.mp3` (22484 bytes, decodes to 0.87 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `cloth.leather.4`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/cloth.leather.piece4.wav` (167084 bytes, sha256 015be9bea40433e6); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
