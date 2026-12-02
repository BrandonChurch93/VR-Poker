# dice.floor

- Row: `sound/sounds.json`, `dice.floor` (group small, order 3, kind one, 2.5 s, takes 2, keep 1)
- Source: the die on the floor. When: a die leaves the table
- Sounds like (the spec, not edited in the build): one die bouncing on a wood floor and rolling off into a corner
- Must not: marbles

## Take 1 (Dec 2, 2026, 1:35:31 AM MT)

- Why this call: take 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single small die bouncing on a wooden floor and rolling away. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 2.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 28, charged 28 by the API's character-cost header; running total 4043 of 25000. The account read 96553 before and 96553 after (a drop of 0). That is 11.20 credits a second asked for, 11.29 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:35:26 GMT; character-cost: 28; content-type: audio/pcm; content-length: 476160
- File kept: `audio/sfx/source/dice.floor.take1.wav` (476204 bytes, sha256 7baa5c7a32775b4c); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.60 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 2.480 s, 48000 Hz, 2 channels; loudest sample -8.7 dB; true peak -8.7 dB; loudness -33.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.480 s against the row's 2.5 s (off by 0.020 s; allowed 0.250 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -9.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: one sound, no hole: 4 sounding parts; the longest silence between two is 1.110 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 1, the remake (Dec 2, 2026, 1:35:39 AM MT)

- Why this call: remake of take 1 of 2: failed check, one sound, no hole
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single small die bouncing on a wooden floor and rolling away. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices. One single continuous sound from start to finish, with no pause in it." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Settings: duration_seconds 2.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 28, charged 28 by the API's character-cost header; running total 4071 of 25000. The account read 96553 before and 96244 after (a drop of 309). That is 11.20 credits a second asked for, 11.29 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:35:35 GMT; character-cost: 28; content-type: audio/pcm; content-length: 476160
- File kept: `audio/sfx/source/dice.floor.take1.remake.wav` (476204 bytes, sha256 d468eb745dbf0a8f); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.54 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 2.480 s, 48000 Hz, 2 channels; loudest sample -3.7 dB; true peak -3.7 dB; loudness -33.6 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.480 s against the row's 2.5 s (off by 0.020 s; allowed 0.250 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: one sound, no hole: 8 sounding parts; the longest silence between two is 1.160 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2 (Dec 2, 2026, 1:35:46 AM MT)

- Why this call: take 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single small die bouncing on a wooden floor and rolling away. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 2.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 28, charged 28 by the API's character-cost header; running total 4099 of 25000. The account read 96244 before and 96244 after (a drop of 0). That is 11.20 credits a second asked for, 11.29 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:35:43 GMT; character-cost: 28; content-type: audio/pcm; content-length: 476160
- File kept: `audio/sfx/source/dice.floor.take2.wav` (476204 bytes, sha256 c29fc06a5516a0fe); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.50 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 2.480 s, 48000 Hz, 2 channels; loudest sample -5.0 dB; true peak -5.0 dB; loudness -29.3 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.480 s against the row's 2.5 s (off by 0.020 s; allowed 0.250 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -5.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: one sound, no hole: 2 sounding parts; the longest silence between two is 1.430 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2, the remake (Dec 2, 2026, 1:35:53 AM MT)

- Why this call: remake of take 2 of 2: failed check, one sound, no hole
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A single small die bouncing on a wooden floor and rolling away. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices. One single continuous sound from start to finish, with no pause in it." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Settings: duration_seconds 2.5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 28, charged 28 by the API's character-cost header; running total 4127 of 25000. The account read 96244 before and null after (a drop of 0). That is 11.20 credits a second asked for, 11.29 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:35:51 GMT; character-cost: 28; content-type: audio/pcm; content-length: 476160
- File kept: `audio/sfx/source/dice.floor.take2.remake.wav` (476204 bytes, sha256 809ad0a2f66781ea); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.480 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.96 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 2.480 s, 48000 Hz, 2 channels; loudest sample -5.6 dB; true peak -5.6 dB; loudness -32.1 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.480 s against the row's 2.5 s (off by 0.020 s; allowed 0.250 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -6.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: one sound, no hole: 5 sounding parts; the longest silence between two is 1.300 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `dice.floor.take1.wav` checked again with no call (Dec 2, 2026, 1:48:13 AM MT)

- Why: kit/addenda/008, section 3.2 (the manager's call M16): a stray tick after the main sound is trimmed away with the tail and is not a second sound; the takes already bought are tried again at no cost
- The ledger's row said the checks were not passed; they are now PASSED. No call was made and no credits were spent
  - PASS: length: 2.480 s against the row's 2.5 s (off by 0.020 s; allowed 0.250 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -9.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.090 s (allowed 0.75 s), with 2 stray ticks after the main sound trimmed away with the tail (1.97 s for 0.020 s, 2.04 s for 0.020 s; the main sound ends at 0.86 s and 1.11 s of silence follow; a tick is not a second sound: kit/addenda/008, section 3.2); as the take came back: 4 sounding parts; the longest silence between two is 1.110 s (allowed 0.75 s)

## `dice.floor.take1.remake.wav` checked again with no call (Dec 2, 2026, 1:48:13 AM MT)

- Why: kit/addenda/008, section 3.2 (the manager's call M16): a stray tick after the main sound is trimmed away with the tail and is not a second sound; the takes already bought are tried again at no cost
- The ledger's row said the checks were not passed; they are now PASSED. No call was made and no credits were spent
  - PASS: length: 2.480 s against the row's 2.5 s (off by 0.020 s; allowed 0.250 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.050 s (allowed 0.75 s), with 4 stray ticks after the main sound trimmed away with the tail (1.72 s for 0.010 s, 2.00 s for 0.020 s, 2.08 s for 0.020 s, 2.16 s for 0.020 s; the main sound ends at 0.56 s and 1.16 s of silence follow; a tick is not a second sound: kit/addenda/008, section 3.2); as the take came back: 8 sounding parts; the longest silence between two is 1.160 s (allowed 0.75 s)

## `dice.floor.take2.remake.wav` checked again with no call (Dec 2, 2026, 1:48:13 AM MT)

- Why: kit/addenda/008, section 3.2 (the manager's call M16): a stray tick after the main sound is trimmed away with the tail and is not a second sound; the takes already bought are tried again at no cost
- The ledger's row said the checks were not passed; they are now PASSED. No call was made and no credits were spent
  - PASS: length: 2.480 s against the row's 2.5 s (off by 0.020 s; allowed 0.250 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -6.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.020 s (allowed 0.75 s), with 1 stray tick after the main sound trimmed away with the tail (2.06 s for 0.020 s; the main sound ends at 0.76 s and 1.30 s of silence follow; a tick is not a second sound: kit/addenda/008, section 3.2); as the take came back: 5 sounding parts; the longest silence between two is 1.300 s (allowed 0.75 s)

## The one take that no road passes (Dec 2, 2026, 2:24 AM MT)

- `dice.floor.take2.wav` (MEASURED): sound 0.00 to 0.65 s (peak -5 dB), then a hole of 1.43 s, then 2.08 to 2.15 s (peak -39 dB). It was replaced by its remake at 1:35:53 AM MT before kit/addenda/008 was written, so it is a take not kept (28 credits); take 1's first file (28 credits) is the other, replaced by its remake the same way. Both remakes ship, each cut at the end of its main sound (below).
- Listening: UNKNOWN (nobody in the build can hear).

## `dice.floor.take1.remake.wav` described blind by a tool (Dec 2, 2026, 2:42 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Rolling dice"
- The row asks for: one die bouncing on a wood floor and rolling off into a corner. It must not be: marbles.
- The buyer's reading of the texts side by side: not failed: names dice rolling and nothing the row must not be
- Listening: UNKNOWN (nobody in the build can hear).

## `dice.floor.take2.remake.wav` described blind by a tool (Dec 2, 2026, 2:42 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Dice rolling"
- The row asks for: one die bouncing on a wood floor and rolling off into a corner. It must not be: marbles.
- The buyer's reading of the texts side by side: not failed: names dice rolling and nothing the row must not be
- Listening: UNKNOWN (nobody in the build can hear).

## `dice.floor.take1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Dice rolling." (does not fail); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Rolling dice." (does not fail); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Rolling dice." (does not fail); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: one die bouncing on a wood floor and rolling off into a corner. It must not be: marbles.
- The buyer's reading of the texts side by side: not failed: descriptions 1, 2 and 3 name the row's thing or its kind of sound and nothing the row must not be; the first description passes, which is all the rule asks; the others were asked beyond it and are on the record
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 5:35:35 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- LISTEN TO FIRST at Review stop 2: `dice.floor.1` cut again at no cost (kit/addenda/008, section 3.2): 4 stray ticks after the main sound trimmed away with the tail (1.72 s for 0.010 s, 2.00 s for 0.020 s, 2.08 s for 0.020 s, 2.16 s for 0.020 s); the main sound ends at 0.56 s, 1.16 s of silence follow, and the file ships as 0 to 0.59 s of the take's 2.48 s
- `dice.floor.1`: take 1, the whole take (2.480 s; its sound runs 0.02 to 2.18 s); not turned down or up (true peak -3.7 dB); `public/audio/opus/sfx/dice.floor.1.ogg` (13146 bytes, decodes to 0.59 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/dice.floor.1.mp3` (15572 bytes, decodes to 0.59 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `dice.floor.1`: its own lossless cut, holding what ships (the stretch, the fade out, the level): `audio/sfx/cuts/dice.floor.piece1.wav` (113324 bytes, sha256 151c97178667cf88); both sets are encoded from it with no filter added
- LISTEN TO FIRST at Review stop 2: `dice.floor.2` cut again at no cost (kit/addenda/008, section 3.2): 1 stray tick after the main sound trimmed away with the tail (2.06 s for 0.020 s); the main sound ends at 0.76 s, 1.30 s of silence follow, and the file ships as 0 to 0.79 s of the take's 2.48 s
- `dice.floor.2`: take 2, the whole take (2.480 s; its sound runs 0.11 to 2.08 s); not turned down or up (true peak -5.6 dB); `public/audio/opus/sfx/dice.floor.2.ogg` (17629 bytes, decodes to 0.79 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/dice.floor.2.mp3` (20180 bytes, decodes to 0.79 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `dice.floor.2`: its own lossless cut, holding what ships (the stretch, the fade out, the level): `audio/sfx/cuts/dice.floor.piece2.wav` (151724 bytes, sha256 e84fa83ea090d657); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
