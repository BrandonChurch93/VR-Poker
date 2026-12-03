# fan.tick

- Row: `sound/sounds.json`, `fan.tick` (group beds, order 1, kind perf, 4 s, takes 1, keep 3)
- Source: the ceiling fan. When: once on every turn, in step with the blade the player can see wobble
- Sounds like (the spec, not edited in the build): a small dry metal tick from a loose fan mount
- Must not: a clock tick, a click with pitch, anything electronic

## Take 1 (Dec 1, 2026, 11:33:18 PM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A loose ceiling fan mount ticking once per turn, small dry metal ticks about one second apart. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 4, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 160, charged 44 by the API's character-cost header; running total 44 of 25000. The account read 100315 before and 100315 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 06:33:14 GMT; character-cost: 44; content-type: audio/pcm; content-length: 768000
- File kept: `audio/sfx/source/fan.tick.take1.wav` (768044 bytes, sha256 08fcfc3cb7f8b4dd); raw 16-bit PCM at 48000 Hz, read as 2 channels (4.000 s that way; raw sound carries no header, so the channel count is told from the length asked for)
- Measured: 4.000 s, 48000 Hz, 2 channels; loudest sample -8.5 dB; true peak -8.3 dB; loudness -31.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 4.000 s against the row's 4 s (off by 0.000 s; allowed 0.400 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -9.1 dB (must be above -30 dB)
  - FAIL: separate pieces: 2 pieces found at silences of 0.3 s or longer (the row keeps 3): 0.15 to 0.30 s, 0.66 to 3.82 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.15 to 0.30 s; 2: 0.66 to 3.82 s
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, the remake (Dec 1, 2026, 11:36:01 PM MT)

- Why this call: remake of take 1 of 1: separate pieces: 2 pieces found at silences of 0.3 s or longer, the row keeps 3 (eight ticks half a second apart over a floor about 40 dB under the peaks)
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "Three separate single ticks from a loose ceiling fan mount: one small dry metal tick, then complete silence for a full second, then the next tick. Close-up Foley recording, very dry, no room tone, no hum, no echo, no music, no voices." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Settings: duration_seconds 4, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 44, charged 44 by the API's character-cost header; running total 88 of 25000. The account read 100271 before and 100271 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 06:35:35 GMT; character-cost: 44; content-type: audio/pcm; content-length: 768000
- File kept: `audio/sfx/source/fan.tick.take1.remake.wav` (768044 bytes, sha256 efc3cc503da08352); raw 16-bit PCM at 48000 Hz, read as 2 channels (4.000 s that way; raw sound carries no header, so the channel count is told from the length asked for)
- Measured: 4.000 s, 48000 Hz, 2 channels; loudest sample -6.1 dB; true peak -6.1 dB; loudness -26.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 4.000 s against the row's 4 s (off by 0.000 s; allowed 0.400 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -6.2 dB (must be above -30 dB)
  - PASS: separate pieces: 4 pieces found at silences of 0.3 s or longer (the row keeps 3): 0.00 to 0.13 s, 0.98 to 1.13 s, 1.98 to 2.12 s, 2.98 to 3.57 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.00 to 0.13 s; 2: 0.98 to 1.13 s; 3: 1.98 to 2.12 s; 4: 2.98 to 3.57 s
- Blind description by a tool: not run. The reason (written Dec 2, 2026, 5:32 AM MT): this remake was bought before the blind descriptions of `kit/addenda/006` were made; the list of takes to describe (`node pipeline/sound/described.mjs --list`) names a take only where its ledger row says its checks passed, and this row's ledger line ends with the file kept and no such words, so the take was never on the list; and no describing tool can be called in the job that wrote this line. What the take's three shipped pieces sound like: UNKNOWN. Its checks that need no ears are above (MEASURED)
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `fan.tick.take1.wav` checked again with no call (Dec 2, 2026, 1:21:00 AM MT)

- Why: kit/addenda/007: a take at or above -45 dB is not silent (M13); a stretch under 0.05 s is not a piece (M14)
- The ledger's row said the checks were passed; they are now NOT PASSED. No call was made and no credits were spent
  - PASS: length: 4.000 s against the row's 4 s (off by 0.000 s; allowed 0.400 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -9.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: separate pieces: 2 pieces found at silences of 0.3 s or longer (the row keeps 3): 0.15 s for 0.15 s, 0.66 s for 3.16 s

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 3:29:59 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Take 1, piece 1 (0.00 to 0.13 s): not kept, it begins with the file, so its start may be cut off
- `fan.tick.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/fan.tick.piece1.wav` (36524 bytes, sha256 0c555fe595d3bf89); both sets are encoded from it with no filter added
- `fan.tick.1`: take 1, piece 2, its sounding part 0.980 to 1.130 s; cut 0.970 to 1.160 s (0.190 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down or up (true peak -6.1 dB); `public/audio/opus/sfx/fan.tick.1.ogg` (4214 bytes, decodes to 0.19 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/fan.tick.1.mp3` (5780 bytes, decodes to 0.19 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `fan.tick.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/fan.tick.piece2.wav` (34604 bytes, sha256 ef8736bf1bfc736d); both sets are encoded from it with no filter added
- `fan.tick.2`: take 1, piece 3, its sounding part 1.980 to 2.120 s; cut 1.970 to 2.150 s (0.180 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down or up (true peak -6.1 dB); `public/audio/opus/sfx/fan.tick.2.ogg` (4393 bytes, decodes to 0.18 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/fan.tick.2.mp3` (5780 bytes, decodes to 0.18 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `fan.tick.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/fan.tick.piece3.wav` (121004 bytes, sha256 e00838af0ac500b9); both sets are encoded from it with no filter added
- `fan.tick.3`: take 1, piece 4, its sounding part 2.980 to 3.570 s; cut 2.970 to 3.600 s (0.630 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down or up (true peak -6.1 dB); `public/audio/opus/sfx/fan.tick.3.ogg` (9631 bytes, decodes to 0.63 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/fan.tick.3.mp3` (16724 bytes, decodes to 0.63 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `fan.tick.1`: its loudness as the mix measures it (M31; `levelLufs` of tools/lib/mixer.mjs on the shipped file, decoded to one channel at 48 kHz): opus -26.9 LUFS (whole file, under one block), mp3 -27.3 LUFS (whole file, under one block). The row is a bed by the mix's rule (order 1, a loop, or the group beds).
- `fan.tick.2`: its loudness as the mix measures it (M31; `levelLufs` of tools/lib/mixer.mjs on the shipped file, decoded to one channel at 48 kHz): opus -25.9 LUFS (whole file, under one block), mp3 -26.3 LUFS (whole file, under one block). The row is a bed by the mix's rule (order 1, a loop, or the group beds).
- `fan.tick.3`: its loudness as the mix measures it (M31; `levelLufs` of tools/lib/mixer.mjs on the shipped file, decoded to one channel at 48 kHz): opus -27.7 LUFS (integrated, gated (BS.1770)), mp3 -28 LUFS (integrated, gated (BS.1770)). The row is a bed by the mix's rule (order 1, a loop, or the group beds).
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
