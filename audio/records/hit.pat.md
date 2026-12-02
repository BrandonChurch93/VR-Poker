# hit.pat

- Row: `sound/sounds.json`, `hit.pat` (group hands, order 2, kind piece, 1 s, takes 3, keep 3)
- Source: the man's shoulder or chest. When: the player pokes or pats a man through his jacket
- Sounds like (the spec, not edited in the build): a hand patting a clothed shoulder: dull and soft
- Must not: a punch

## Piece 1 (Dec 2, 2026, 2:07:53 AM MT)

- Why this call: piece 1 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A hand patting a man's shoulder through a thick jacket, dull soft pats. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5333 of 25000. The account read 94993 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:07:51 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/hit.pat.piece1.wav` (192044 bytes, sha256 ae8db7744c672855); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.86 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -11.0 dB; true peak -11.0 dB; loudness -34.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -11.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 10 sounding parts; the longest silence between two is 0.030 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a hand patting a clothed shoulder: dull and soft". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (patting: more than one pat, as hit.head_pat; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.110 s, length 0.810 s; the call held 1 whole stretch; loudness -23.7 dB (the RMS of its loudest 0.05 s); brightness 357 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:07:59 AM MT)

- Why this call: piece 2 of 3
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A hand patting a man's shoulder through a thick jacket, dull soft pats. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 12, charged 11 by the API's character-cost header; running total 5344 of 25000. The account read 94993 before and null after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:07:57 GMT; character-cost: 11; content-type: audio/pcm; content-length: 192000
- File kept: `audio/sfx/source/hit.pat.piece2.wav` (192044 bytes, sha256 ab2513ba48c9fbc1); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.69 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.000 s, 48000 Hz, 2 channels; loudest sample -5.4 dB; true peak -5.4 dB; loudness -31.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.000 s against the row's 1 s (off by 0.000 s; allowed 0.100 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -5.6 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 3 sounding parts; the longest silence between two is 0.210 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1 s and one event: "a hand patting a clothed shoulder: dull and soft". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (patting: more than one pat, as hit.head_pat; the buyer's reading (it differs from the manager's list, which does not name the row)). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.090 s, length 0.590 s; the call held 1 whole stretch; loudness -22.6 dB (the RMS of its loudest 0.05 s); brightness 507 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 2:07:59 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- NOTHING SHIPS: 2 of the 3 pieces the row keeps are bought and passed (one event a call, Decision B19): no row ships with fewer pieces than it keeps, and the game treats the row as a stand-in until then
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
