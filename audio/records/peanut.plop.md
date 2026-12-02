# peanut.plop

- Row: `sound/sounds.json`, `peanut.plop` (group small, order 2, kind piece, 1.5 s, takes 2, keep 2)
- Source: Sal's glass. When: a peanut lands in a glass of whiskey
- Sounds like (the spec, not edited in the build): a peanut dropping into a tumbler of whiskey: a small plop and a tick on the glass
- Must not: a stone into a pond

## Piece 1 (Dec 2, 2026, 2:04:47 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single peanut dropped into a glass tumbler half full of whiskey, small plop and a tick on the glass. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5042 of 25000. The account read 95290 before and 95290 after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:04:43 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/peanut.plop.piece1.wav` (284204 bytes, sha256 78dcbb55fd920c2c); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.41 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -4.3 dB; true peak -4.0 dB; loudness -28.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.210 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1.5 s and one event: "a peanut dropping into a tumbler of whiskey: a small plop and a tick on the glass". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.020 s, length 0.790 s; the call held 1 whole stretch; loudness -22.3 dB (the RMS of its loudest 0.05 s); brightness 3207 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 2:04:48 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- NOTHING SHIPS: 1 of the 2 pieces the row keeps are bought and passed (one event a call, Decision B19): no row ships with fewer pieces than it keeps, and the game treats the row as a stand-in until then
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
