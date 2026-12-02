# money.jacket

- Row: `sound/sounds.json`, `money.jacket` (group cards, order 3, kind piece, 2 s, takes 2, keep 2)
- Source: the man's jacket. When: a man pulls more cash from inside his jacket
- Sounds like (the spec, not edited in the build): a hand going inside a jacket, cloth and lining moving, paper coming out
- Must not: zippers, velcro

## Piece 1 (Dec 2, 2026, 2:10:17 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A man reaching inside his jacket and pulling out a folded wad of paper money, cloth rustle and paper. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 2, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 23, charged 22 by the API's character-cost header; running total 5543 of 25000. The account read 94827 before and 94827 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:10:13 GMT; character-cost: 22; content-type: audio/pcm; content-length: 384000
- File kept: `audio/sfx/source/money.jacket.piece1.wav` (384044 bytes, sha256 5ab06d65552650dd); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 2.000 s, 48000 Hz, 2 channels; loudest sample -24.7 dB; true peak -24.6 dB; loudness -39.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.000 s against the row's 2 s (off by 0.000 s; allowed 0.200 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -26.9 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.030 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 5 s; this call asks for 2 s and one event: "a hand going inside a jacket, cloth and lining moving, paper coming out". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.120 s, length 1.880 s; the call held 1 whole stretch; loudness -37.8 dB (the RMS of its loudest 0.05 s); brightness 2244 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 2:10:18 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- NOTHING SHIPS: 1 of the 2 pieces the row keeps are bought and passed (one event a call, Decision B19): no row ships with fewer pieces than it keeps, and the game treats the row as a stand-in until then
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
