# beer.cap

- Row: `sound/sounds.json`, `beer.cap` (group drinks, order 2, kind one, 2 s, takes 2, keep 1)
- Source: the beer bottle and the opener. When: the cap comes off
- Sounds like (the spec, not edited in the build): a crown cap pried off with a steel opener: a short hiss and the cap tinking down
- Must not: a can tab, a champagne cork

## Take 1 (Dec 2, 2026, 1:27:31 AM MT)

- Why this call: take 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A crown cap pried off a cold glass beer bottle with a steel opener, short hiss, the cap tinking onto wood. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 2, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 22, charged 22 by the API's character-cost header; running total 3150 of 25000. The account read 97495 before and 97495 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:27:27 GMT; character-cost: 22; content-type: audio/pcm; content-length: 384000
- File kept: `audio/sfx/source/beer.cap.take1.wav` (384044 bytes, sha256 f50f2299bfc20819); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.20 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 2.000 s, 48000 Hz, 2 channels; loudest sample -0.6 dB; true peak -0.2 dB; loudness -18.7 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.000 s against the row's 2 s (off by 0.000 s; allowed 0.200 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -0.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 4 sounding parts; the longest silence between two is 0.550 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2 (Dec 2, 2026, 1:27:39 AM MT)

- Why this call: take 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A crown cap pried off a cold glass beer bottle with a steel opener, short hiss, the cap tinking onto wood. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 2, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 22, charged 22 by the API's character-cost header; running total 3172 of 25000. The account read 97495 before and 97165 after (a drop of 330). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:27:35 GMT; character-cost: 22; content-type: audio/pcm; content-length: 384000
- File kept: `audio/sfx/source/beer.cap.take2.wav` (384044 bytes, sha256 f092c996d5270223); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.21 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 2.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -0.8 dB; loudness -18.8 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.000 s against the row's 2 s (off by 0.000 s; allowed 0.200 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: one sound, no hole: 2 sounding parts; the longest silence between two is 0.860 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2, the remake (Dec 2, 2026, 1:27:47 AM MT)

- Why this call: remake of take 2 of 2: failed check, one sound, no hole
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A crown cap pried off a cold glass beer bottle with a steel opener, short hiss, the cap tinking onto wood. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices. One single continuous sound from start to finish, with no pause in it." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Settings: duration_seconds 2, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 22, charged 22 by the API's character-cost header; running total 3194 of 25000. The account read 97165 before and 97165 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:27:44 GMT; character-cost: 22; content-type: audio/pcm; content-length: 384000
- File kept: `audio/sfx/source/beer.cap.take2.remake.wav` (384044 bytes, sha256 951bc26bccce8493); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.26 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 2.000 s, 48000 Hz, 2 channels; loudest sample -0.0 dB; true peak 0.0 dB; loudness -16.5 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.000 s against the row's 2 s (off by 0.000 s; allowed 0.200 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -0.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: one sound, no hole: 2 sounding parts; the longest silence between two is 0.990 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 2 tried by the no-cost roads, with no call (Dec 2, 2026, 1:40 to 2:24 AM MT; Decisions B20 and B22, the manager's call M16, kit/addenda/008)

- No call was made and no credits were spent. Take 2 and its one remake both failed "one sound, no hole" (allowed 0.75 s).
- The stretches of sound (MEASURED; silence is 40 dB under the take's peak):
  - `beer.cap.take2.wav`: 0.12 to 0.42 s (peak -8 dB) and 1.28 to 1.62 s (peak -1 dB); the hole between them is 0.86 s
  - `beer.cap.take2.remake.wav`: 0.08 to 0.40 s (peak -2 dB) and 1.39 to 1.63 s (peak 0 dB); the hole between them is 0.99 s
- Stray ticks trimmed with the tail (kit/addenda/008, section 3.2): does not apply. The second stretch is 0.34 s and 0.24 s long and as loud as the first or louder: it is a second sound, not a tick.
- The row's own silence (Decision B22): both holes are under the 1.5 s the decision allows, so each take was described blind, three times, by a tool on a copy under `out/work/` (kit/addenda/006). The descriptions failed for both files: at least two of the three for each named something the row's `must_not` forbids or missed what `sounds_like` asks for; one names a can (STATED by a tool; the word-for-word answers went to the lead in the 2:03 AM MT report and were not kept in a file: a fault of this record). So no number was written for the row in `pipeline/sound/one-silence.json`.
- Result: failed twice and no road passes. Nothing of take 2 ships, take 1 ships, and no further call is made for it (kit/addenda/008, section 3.4; confirmed by the lead Dec 2, 2026, 2:06 AM MT, who takes it to the manager). 44 credits went to the two files not kept.
- Listening: UNKNOWN (nobody in the build can hear).

## `beer.cap.take1.wav` described blind by a tool (Dec 2, 2026, 2:31 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Opening a bottle." (does not fail)
  - 2: "Opening a soda can." (FAILS)
  - 3: "Opening a beverage can." (FAILS)
- The row asks for: a crown cap pried off with a steel opener: a short hiss and the cap tinking down. It must not be: a can tab, a champagne cork.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 2 and 3 name a can and the row must not be a can tab (before these three, three asked at once came back run together and unreadable past the words Opening a glass bottle and were asked again one at a time). The take's one remake is due (kit/addenda/006; M19)
- Listening: UNKNOWN (nobody in the build can hear).



## Take 1, the remake (Dec 2, 2026, 2:36:28 AM MT)

- Why this call: remake of take 1 of 2: failed check, the blind description (two of three fail, descriptions 2 and 3 name a can and the row must not be a can tab (before these three, three asked at once came back run together and unreadable past the words Opening a glass bottle and were asked again one at a time))
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A crown cap pried off a cold glass beer bottle with a steel opener, short hiss, the cap tinking onto wood. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices. One short metallic pop of the cap before a brief hiss." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Settings: duration_seconds 2, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 23, charged 22 by the API's character-cost header; running total 7641 of 25000. The account read 92696 before and 92696 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 09:36:25 GMT; character-cost: 22; content-type: audio/pcm; content-length: 384000
- File kept: `audio/sfx/source/beer.cap.take1.remake.wav` (384044 bytes, sha256 dac5cb933e11df5e); raw 16-bit PCM at 48000 Hz, read as 2 channels (2.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.66 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 2.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak 0.7 dB; loudness -17.5 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 2.000 s against the row's 2 s (off by 0.000 s; allowed 0.200 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.5 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 2 sounding parts; the longest silence between two is 0.710 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `beer.cap.take1.remake.wav` described blind by a tool (Dec 2, 2026, 2:42 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Opening a soda can." (FAILS)
  - 2: "A fart followed by a click." (FAILS)
  - 3: "Opening a bottle." (does not fail)
- The row asks for: a crown cap pried off with a steel opener: a short hiss and the cap tinking down. It must not be: a can tab, a champagne cork.
- The buyer's reading of the texts side by side: FAILED, two of three: description 1 names a can and description 2 misses the cap coming off a bottle (the second ask first came back as broken text and was asked again). This file was the one remake: the row ships nothing of this take and is with the manager; no further call is made for it (kit/12-SOUND.md, section 6; kit/addenda/008)
- Listening: UNKNOWN (nobody in the build can hear).

## The lead's ruling B: take 1 is marked failed and the row ships nothing (Dec 2, 2026, 3:04 AM MT)

- No call was made and no credits were spent.
- What was wrong (MEASURED in `audio/LEDGER.csv`): the ledger row of `beer.cap.take1.remake.wav` (22 credits, Dec 2, 2026, 2:36 AM MT) still ended in "checks passed" after its three blind descriptions failed two of three at 2:42 AM MT. The remake's own reason holds the words "blind description", and the step that marks a failed description took those words for its mark and wrote nothing. So the plan counted take 1 bought and `beer.cap.1` shipped from the remake.
- What changed: the mark is now the words "described blind with no call", the row carries "check not passed: blind description (two of three fail, ...)", and `node pipeline/sound/described.mjs` writes the mark of every failed entry of `audio/records/sounds-heard.json` on each run. A check made again at no cost (`recheck`) never lifts a description's verdict.
- Where the row stands: take 1 and its one remake failed two of three blind descriptions; take 2 and its one remake failed "one sound, no hole". Nothing of the row ships (kit/12-SOUND.md, section 6; kit/addenda/008), `beer.cap.1` is gone from both sets, the row is named in the manifest's `notShipped`, and the game treats it as a stand-in. The row is with the manager. No further call is made for beer.cap. The four files stay under `audio/sfx/source/` for Brandon to hear at Review stop 2.
- Credits of the row, all to takes not kept: 88 in 4 calls.
- Listening: UNKNOWN (nobody in the build can hear).

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 5:15:07 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Take 1: the first take ships: `beer.cap.take1.wav` passed its measured checks and ships; its remake `beer.cap.take1.remake.wav`, bought on a blind description alone, is a take not kept (kit/addenda/009, sections 6 and 7, M25 and M26)
- `beer.cap.1`: take 1, the whole take (2.000 s; its sound runs 0.17 to 1.61 s); turned down 0.8 dB (true peak -0.2 dB, over -1 dB); `public/audio/opus/sfx/beer.cap.1.ogg` (28066 bytes, decodes to 2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/beer.cap.1.mp3` (49556 bytes, decodes to 2 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `beer.cap.1`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/beer.cap.piece1.wav` (384044 bytes, sha256 cd5a9b99578dcbf7); both sets are encoded from it with no filter added
- Take 2: NOTHING SHIPS: take 2 (`beer.cap.take2.remake.wav`) and its one remake did not pass the machine checks: a take whose checks did not pass ships nothing, and the game treats the row as a stand-in
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
