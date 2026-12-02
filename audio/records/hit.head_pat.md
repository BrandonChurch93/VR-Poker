# hit.head_pat

- Row: `sound/sounds.json`, `hit.head_pat` (group hands, order 2, kind piece, 1 s, takes 3, keep 3)
- Source: Sal's head. When: the player pats or rubs Sal's bald head
- Sounds like (the spec, not edited in the build): a palm patting a bald head: small flat smacks
- Must not: a drum, a bonk

## Piece 1 (Dec 2, 2026, 2:08:14 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A palm patting a bald head lightly, small flat pats. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5366 of 25000. The account read 94993 before and 94993 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:08:11 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/hit.head_pat.piece1.wav` (192044 bytes, sha256 aec4481f1cdde1df); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.56 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -5.5 dB; true peak -5.4 dB; loudness -30.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -5.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.400 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a palm patting a bald head: small flat smacks". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 0.660 s; the call held 2 whole stretches; loudness -20.5 dB (the RMS of its loudest 0.05 s); brightness 411 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:08:28 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A palm patting a bald head lightly, small flat pats. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5377 of 25000. The account read 94993 before and 94993 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:08:25 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/hit.head_pat.piece2.wav` (192044 bytes, sha256 609ec796afad690b); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.55 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -12.4 dB; true peak -12.3 dB; loudness -35.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -12.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.180 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a palm patting a bald head: small flat smacks". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.120 s, length 0.420 s; the call held 1 whole stretch; loudness -28.4 dB (the RMS of its loudest 0.05 s); brightness 941 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 3 (Dec 2, 2026, 2:08:34 AM MT)

- Why this call: piece 3 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A palm patting a bald head lightly, small flat pats. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5388 of 25000. The account read 94993 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:08:33 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/hit.head_pat.piece3.wav` (192044 bytes, sha256 5ea06720e6049527); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.59 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -10.6 dB; true peak -10.6 dB; loudness -31.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -10.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.160 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a palm patting a bald head: small flat smacks". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 0.880 s; the call held 1 whole stretch; loudness -22.7 dB (the RMS of its loudest 0.05 s); brightness 545 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `hit.head_pat.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A clock ticking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A clock ticking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A clock ticking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:29 AM MT
- The row asks for: a palm patting a bald head: small flat smacks. It must not be: a drum, a bonk.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `hit.head_pat.piece3.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Clapping." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Finger tapping" (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Finger tapping." (does not fail); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: a palm patting a bald head: small flat smacks. It must not be: a drum, a bonk.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

## `hit.head_pat.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A heartbeat." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A heartbeat." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A heartbeat." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: a palm patting a bald head: small flat smacks. It must not be: a drum, a bonk.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 1:59:58 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -22.7 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `hit.head_pat.1`: from `hit.head_pat.piece1.wav`; the piece starts 0.000 s and is 0.660 s long (the call held 2 whole stretches); brightness 411 Hz (spectral centroid); loudness -20.5 dB, peak -5.7 dB, turned down 2.3 dB; cut 0.000 to 0.690 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/hit.head_pat.1.ogg` (9720 bytes, decodes to 0.69 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/hit.head_pat.1.mp3` (17876 bytes, decodes to 0.69 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `hit.head_pat.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/hit.head_pat.piece1.wav` (132524 bytes, sha256 03526eabc85ef77d); both sets are encoded from it with no filter added
- `hit.head_pat.2`: from `hit.head_pat.piece2.wav`; the piece starts 0.120 s and is 0.420 s long (the call held 1 whole stretch); brightness 941 Hz (spectral centroid); loudness -28.4 dB, peak -12.5 dB, turned up 5.7 dB; cut 0.110 to 0.570 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/hit.head_pat.2.ogg` (7268 bytes, decodes to 0.46 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/hit.head_pat.2.mp3` (12692 bytes, decodes to 0.46 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `hit.head_pat.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/hit.head_pat.piece2.wav` (88364 bytes, sha256 ab1de5e32849207d); both sets are encoded from it with no filter added
- `hit.head_pat.3`: from `hit.head_pat.piece3.wav`; the piece starts 0.000 s and is 0.880 s long (the call held 1 whole stretch); brightness 545 Hz (spectral centroid); loudness -22.7 dB, peak -10.7 dB, not turned up or down; cut 0.000 to 0.910 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/hit.head_pat.3.ogg` (14288 bytes, decodes to 0.91 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/hit.head_pat.3.mp3` (23060 bytes, decodes to 0.91 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `hit.head_pat.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/hit.head_pat.piece3.wav` (174764 bytes, sha256 52c3d4c165637a82); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
