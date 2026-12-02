# money.drop

- Row: `sound/sounds.json`, `money.drop` (group cards, order 2, kind perf, 5 s, takes 1, keep 4)
- Source: the pile in the middle. When: stacks dropped or tossed onto the pot
- Sounds like (the spec, not edited in the build): a banded stack of bills landing on other bills: a dull papery pat
- Must not: coins, chips clattering

## Take 1 (Dec 2, 2026, 1:08:41 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A banded stack of paper banknotes dropped onto a pile of banknotes on a felt table, dull papery pat, several separate drops. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 55, charged 55 by the API's character-cost header; running total 2710 of 25000. The account read 97726 before and 97726 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:08:36 GMT; character-cost: 55; content-type: audio/pcm; content-length: 960000
- File kept: `audio/sfx/source/money.drop.take1.wav` (960044 bytes, sha256 b0d25ce005a08d24); raw 16-bit PCM at 48000 Hz, read as 2 channels (5.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.48 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 5.000 s, 48000 Hz, 2 channels; loudest sample -1.1 dB; true peak -1.0 dB; loudness -25.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 5.000 s against the row's 5 s (off by 0.000 s; allowed 0.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.4 dB (must be above -30 dB)
  - PASS: separate pieces: 4 pieces found at silences of 0.3 s or longer (the row keeps 4): 0.24 to 0.81 s, 1.13 to 2.23 s, 2.90 to 3.27 s, 3.78 to 4.56 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.24 to 0.81 s; 2: 1.13 to 2.23 s; 3: 2.90 to 3.27 s; 4: 3.78 to 4.56 s
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `money.drop.take1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Paper tearing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Tearing paper." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Paper tearing." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a banded stack of bills landing on other bills: a dull papery pat. It must not be: coins, chips clattering.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## Whole events counted with no call (Dec 2, 2026, 6:21:32 AM MT)

- Why: Decision B82. By M32 a piece that is not a whole event is not a piece. The stretch 2.90 to 3.27 s of take 1 leaves the shipped set at no cost; the first cut's four files stay on file under audio/sfx/cuts/first-cut/. Take 1's whole events stay; the row is filled from its one remake.
- `money.drop.take1.wav`: 3 whole events of the 4 the row keeps: three whole events in take 1, keep asks 4
- No remake of the take is on disk
  - `money.drop.take1.wav`, stretch 3: not shipped: not a whole event: MEASURED (the manager, M32; the sound owner, audio/records/money.drop.second-cut.md): peak 24.5 dB under the take's peak where the take's three events peak 0, 4.1 and 7.0 dB under it; its body lies 35 to 49 dB under the peak, the level of the take between its events, with two spikes one slice long; no rise and fall as the events have. Ruled not a piece by the lead (B82)
- The row now has 3 of 4: 1 short. No call was made and no credits were spent by this count
- money.drop.take1.wav: the ledger's row now says the checks are not passed

## Whole events counted with no call (Dec 2, 2026, 6:23:31 AM MT)

- Why: Decision B82. By M32 a piece that is not a whole event is not a piece. The stretch 2.90 to 3.27 s of take 1 leaves the shipped set at no cost; the first cut's four files stay on file under audio/sfx/cuts/first-cut/. Take 1's whole events stay; the row is filled from its one remake.
- `money.drop.take1.wav`: 3 whole events of the 4 the row keeps: three whole events in take 1, keep asks 4
- `money.drop.take1.remake.wav` (the one remake): 3 stretches at silences of 0.3 s or longer; 1 taken to fill the row
  - `money.drop.take1.wav`, stretch 3: not shipped: not a whole event: MEASURED (the manager, M32; the sound owner, audio/records/money.drop.second-cut.md): peak 24.5 dB under the take's peak where the take's three events peak 0, 4.1 and 7.0 dB under it; its body lies 35 to 49 dB under the peak, the level of the take between its events, with two spikes one slice long; no rise and fall as the events have. Ruled not a piece by the lead (B82)
  - `money.drop.take1.remake.wav`, stretch 2: not shipped: a whole event by the measures, not needed: the row lacked 1 and the loudest one is kept (Decision B19)
  - `money.drop.take1.remake.wav`, stretch 3: not shipped: a whole event by the measures, not needed: the row lacked 1 and the loudest one is kept (Decision B19)
- The row now has 4 of 4. No call was made and no credits were spent by this count
- money.drop.take1.remake.wav: the ledger's row now says the checks are passed



## Take 1, the remake (Dec 2, 2026, 6:22:57 AM MT)

- Why this call: remake of take 1 of 1: separate pieces: three whole events in take 1 where the row keeps 4 (Decision B82, the lead, Dec 2, 2026, 6:12 AM MT)
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A banded stack of paper banknotes dropped onto a pile of banknotes on a felt table, dull papery pat, several separate drops. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 5, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 56, charged 55 by the API's character-cost header; running total 8556 of 25000. The account read 91814 before and 91814 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 13:22:53 GMT; character-cost: 55; content-type: audio/pcm; content-length: 960000
- File kept: `audio/sfx/source/money.drop.take1.remake.wav` (960044 bytes, sha256 e337db4caacae978); raw 16-bit PCM at 48000 Hz, read as 2 channels (5.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.74 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 5.000 s, 48000 Hz, 2 channels; loudest sample -3.4 dB; true peak -3.1 dB; loudness -27.8 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 5.000 s against the row's 5 s (off by 0.000 s; allowed 0.500 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: separate pieces: 3 pieces found at silences of 0.3 s or longer (the row keeps 4): 0.09 s for 1.19 s, 1.61 s for 0.95 s, 3.39 s for 1.09 s
- Pieces (cut at silences of 0.3 s or longer): 1: 0.09 to 1.28 s; 2: 1.61 to 2.56 s; 3: 3.39 to 4.48 s
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `money.drop.take1.remake.wav` described blind by a tool (Dec 2, 2026, 7:06 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A zipper being zipped." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 6:24 to 6:26 AM MT, on a nameless copy of the stretch 0.09 to 1.28 s of the file, the stretch that ships as money.drop.4
  - 2: "Typing on a computer keyboard." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 6:24 to 6:26 AM MT, on the same copy
  - 3: "A zipper zipping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 6:24 to 6:26 AM MT, on the same copy
- The row asks for: a banded stack of bills landing on other bills: a dull papery pat. It must not be: coins, chips clattering.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, and it is in `audio/records/DESCRIBED.md`. kit/addenda/009, section 6 (M25): a blind description fails no take and buys no remake by itself
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 7:07:02 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- The row's pieces are counted as whole events (Decision B82; `pipeline/sound/whole-events.json`): `money.drop.take1.wav` holds 3 of the 4 the row keeps; 1 is taken from its one remake `money.drop.take1.remake.wav`, the loudest whole stretch first (Decision B19); a stretch of the remake counts only where its peak lies no more than 15 dB under that take's loudest stretch (the build's number, not the kit's: the lead's ruling B88)
- `money.drop.take1.wav`, stretch 1: 0.24 to 0.81 s, peak -5.5 dB (4.1 dB under the take's peak): ships
- `money.drop.take1.wav`, stretch 2: 1.13 to 2.23 s, peak -8.4 dB (7 dB under the take's peak): ships
- `money.drop.take1.wav`, stretch 3: 2.90 to 3.27 s, peak -25.9 dB (24.5 dB under the take's peak): NOT SHIPPED, not a whole event: MEASURED (the manager, M32; the sound owner, audio/records/money.drop.second-cut.md): peak 24.5 dB under the take's peak where the take's three events peak 0, 4.1 and 7.0 dB under it; its body lies 35 to 49 dB under the peak, the level of the take between its events, with two spikes one slice long; no rise and fall as the events have. Ruled not a piece by the lead (B82)
- `money.drop.take1.wav`, stretch 4: 3.78 to 4.56 s, peak -1.4 dB (0 dB under the take's peak): ships
- `money.drop.take1.remake.wav`, stretch 1: 0.09 to 1.28 s, peak -4.4 dB (0 dB under the take's peak): ships
- `money.drop.take1.remake.wav`, stretch 2: 1.61 to 2.56 s, peak -5.9 dB (1.5 dB under the take's peak): NOT SHIPPED, a whole event by the measures, not needed: the row lacked 1 and the loudest one is kept (Decision B19)
- `money.drop.take1.remake.wav`, stretch 3: 3.39 to 4.48 s, peak -9.9 dB (5.5 dB under the take's peak): NOT SHIPPED, a whole event by the measures, not needed: the row lacked 1 and the loudest one is kept (Decision B19)
- `money.drop.1`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.drop.piece1.wav` (117164 bytes, sha256 14125fb244d56d3e); both sets are encoded from it with no filter added
- `money.drop.1`: take 1, piece 1, its sounding part 0.240 to 0.810 s; cut 0.230 to 0.840 s (0.610 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down or up (true peak -1 dB); `public/audio/opus/sfx/money.drop.1.ogg` (9947 bytes, decodes to 0.61 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.drop.1.mp3` (16148 bytes, decodes to 0.61 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `money.drop.2`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.drop.piece2.wav` (218924 bytes, sha256 357f26727ce9bc24); both sets are encoded from it with no filter added
- `money.drop.2`: take 1, piece 2, its sounding part 1.130 to 2.230 s; cut 1.120 to 2.260 s (1.140 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down or up (true peak -1 dB); `public/audio/opus/sfx/money.drop.2.ogg` (17316 bytes, decodes to 1.14 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.drop.2.mp3` (28820 bytes, decodes to 1.14 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `money.drop.3`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.drop.piece3.wav` (157484 bytes, sha256 6b96ef02b4ec3314); both sets are encoded from it with no filter added
- `money.drop.3`: take 1, piece 4, its sounding part 3.780 to 4.560 s; cut 3.770 to 4.590 s (0.820 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down or up (true peak -1 dB); `public/audio/opus/sfx/money.drop.3.ogg` (12936 bytes, decodes to 0.82 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.drop.3.mp3` (21332 bytes, decodes to 0.82 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- LISTEN TO FIRST at Review stop 2: `money.drop.4` a piece from the row's remake, beside the first take's (Decision B82): `money.drop.take1.remake.wav`, stretch 1, 0.09 to 1.28 s, peak -4.4 dB; the first take's whole events peak -5.5, -8.4, -1.4 dB. It comes from another call than the row's other pieces and is not brought to their level. UNKNOWN whether it is heard as the same kind of event. STATED by a tool on a nameless copy, three asks (a model's text, not a hearing; evidence only, it decided nothing: kit/addenda/009, section 6): "A zipper being zipped."; "Typing on a computer keyboard."; "A zipper zipping." MEASURED: after its loudest hit this stretch holds 14 later bumps over 1.07 s; the first take's three whole events hold 3, 3 and 7; the remake's two other whole stretches, not shipped, hold 0 and 1. The numbers of all three stretches: audio/records/money.drop.remake.md
- `money.drop.4`: its own lossless cut, holding what ships (the stretch, the two fades, the level): `audio/sfx/cuts/money.drop.piece4.wav` (236204 bytes, sha256 2ba2d10ad1010ebf); both sets are encoded from it with no filter added
- `money.drop.4`: the remake of take 1, piece 1, its sounding part 0.090 to 1.280 s; cut 0.080 to 1.310 s (1.230 s: 0.01 s of the silence before it and 0.03 s after), faded in over 0.005 s and out over 0.02 s; not turned down or up (true peak -3.1 dB); `public/audio/opus/sfx/money.drop.4.ogg` (21047 bytes, decodes to 1.23 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/money.drop.4.mp3` (31124 bytes, decodes to 1.23 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
