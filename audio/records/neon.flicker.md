# neon.flicker

- Row: `sound/sounds.json`, `neon.flicker` (group beds, order 3, kind piece, 1.5 s, takes 2, keep 2)
- Source: the pink neon behind the beads. When: when the neon visibly stutters, a few times a night
- Sounds like (the spec, not edited in the build): the buzz catching and stuttering for half a second, then steady
- Must not: zaps, lasers, electric shocks

## Piece 1 (Dec 2, 2026, 2:09:11 AM MT)

- Why this call: piece 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A neon sign stuttering briefly, the buzz cutting in and out for half a second, then steady. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5438 of 25000. The account read 94927 before and null after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:09:08 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/neon.flicker.piece1.wav` (284204 bytes, sha256 41d5d2c7d891a2a5); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.74 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -9.9 dB; true peak -9.9 dB; loudness -22.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -11.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.190 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1.5 s and one event: "the buzz catching and stuttering for half a second, then steady". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.060 s, length 1.350 s; the call held 1 whole stretch; loudness -24.1 dB (the RMS of its loudest 0.05 s); brightness 6963 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Piece 2 (Dec 2, 2026, 2:09:17 AM MT)

- Why this call: piece 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A neon sign stuttering briefly, the buzz cutting in and out for half a second, then steady. One time only: a single event, then silence. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 1.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 17, charged 17 by the API's character-cost header; running total 5455 of 25000. The account read 94927 before and null after (a drop of 0). That is 11.33 credits a second asked for, 11.49 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:09:15 GMT; character-cost: 17; content-type: audio/pcm; content-length: 284160
- File kept: `audio/sfx/source/neon.flicker.piece2.wav` (284204 bytes, sha256 03e4543bd1eac06b); raw 16-bit PCM at 48000 Hz, read as 2 channels (1.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.31 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 1.480 s, 48000 Hz, 2 channels; loudest sample -1.1 dB; true peak -0.5 dB; loudness -16.1 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 1.480 s against the row's 1.5 s (off by 0.020 s; allowed 0.150 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.100 s (allowed 0.75 s)
- One event a call (Decision B19; `kit/addenda/007`, sections 3.3 to 3.6). The row's planned take is 4 s; this call asks for 1.5 s and one event: "the buzz catching and stuttering for half a second, then steady". The words are the row's own made to ask for one event; `sound/sounds.json` is not edited
- Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). Nothing is cut at a silence inside the call: only its head and tail are trimmed, and it is checked as a `one` take
- The piece: starts 0.000 s, length 1.130 s; the call held 1 whole stretch; loudness -13.7 dB (the RMS of its loudest 0.05 s); brightness 5530 Hz (spectral centroid)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `neon.flicker.piece2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Tape rewinding" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Static crackling" (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A train moving on tracks." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: the buzz catching and stuttering for half a second, then steady. It must not be: zaps, lasers, electric shocks.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `neon.flicker.piece1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Zipper." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "A train on the railroad tracks." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "An electric spark." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:30 AM MT
- The row asks for: the buzz catching and stuttering for half a second, then steady. It must not be: zaps, lasers, electric shocks.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 1:57:47 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Bought one event a call (Decision B19). Kind of event: several sounds (one event is more than one sound; the manager's reading (M15), the buyer's too). The pieces are brought to one loudness at no cost (kit/addenda/007, section 3.6): the measure is the RMS of a piece's loudest 0.05 s (a whole-file loudness does not hold for a sound this short); every piece is set to -24.1 dB by that measure (the middle piece's, or lower where a peak would pass -2 dB), so they are within 1 dB of each other
- `neon.flicker.1`: from `neon.flicker.piece1.wav`; the piece starts 0.060 s and is 1.350 s long (the call held 1 whole stretch); brightness 6963 Hz (spectral centroid); loudness -24.1 dB, peak -11.7 dB, not turned up or down; cut 0.050 to 1.440 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/neon.flicker.1.ogg` (26750 bytes, decodes to 1.39 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/neon.flicker.1.mp3` (34580 bytes, decodes to 1.39 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `neon.flicker.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/neon.flicker.piece1.wav` (266924 bytes, sha256 491a87f7fdc6192f); both sets are encoded from it with no filter added
- `neon.flicker.2`: from `neon.flicker.piece2.wav`; the piece starts 0.000 s and is 1.130 s long (the call held 1 whole stretch); brightness 5530 Hz (spectral centroid); loudness -13.7 dB, peak -1.1 dB, turned down 10.4 dB; cut 0.000 to 1.160 s, faded in over 0.005 s and out over 0.02 s; `public/audio/opus/sfx/neon.flicker.2.ogg` (21102 bytes, decodes to 1.16 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/neon.flicker.2.mp3` (29396 bytes, decodes to 1.16 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `neon.flicker.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/neon.flicker.piece2.wav` (222764 bytes, sha256 d53afa391ee4cbb2); both sets are encoded from it with no filter added
- `neon.flicker.1`: its loudness as the mix measures it (M31; `levelLufs` of tools/lib/mixer.mjs on the shipped file, decoded to one channel at 48 kHz): opus -26.7 LUFS (integrated, gated (BS.1770)), mp3 -27 LUFS (integrated, gated (BS.1770)). The row is a bed by the mix's rule (order 1, a loop, or the group beds).
- `neon.flicker.2`: its loudness as the mix measures it (M31; `levelLufs` of tools/lib/mixer.mjs on the shipped file, decoded to one channel at 48 kHz): opus -30.3 LUFS (integrated, gated (BS.1770)), mp3 -30.7 LUFS (integrated, gated (BS.1770)). The row is a bed by the mix's rule (order 1, a loop, or the group beds).
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
