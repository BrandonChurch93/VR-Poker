# glass.tip

- Row: `sound/sounds.json`, `glass.tip` (group drinks, order 2, kind one, 4 s, takes 2, keep 1)
- Source: the glass. When: a glass is knocked over
- Sounds like (the spec, not edited in the build): a tumbler tipping onto felt, its drink spilling, the glass rolling a short arc and stopping
- Must not: breaking glass

## Take 1 (Dec 2, 2026, 1:27:14 AM MT)

- Why this call: take 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A whiskey tumbler knocked over on a felt table, the drink spilling, the glass rolling a short arc and stopping. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 4, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 44, charged 44 by the API's character-cost header; running total 3084 of 25000. The account read 97495 before and 97495 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:27:10 GMT; character-cost: 44; content-type: audio/pcm; content-length: 768000
- File kept: `audio/sfx/source/glass.tip.take1.wav` (768044 bytes, sha256 98b0222545598e78); raw 16-bit PCM at 48000 Hz, read as 2 channels (4.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.62 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 4.000 s, 48000 Hz, 2 channels; loudest sample -1.2 dB; true peak -1.0 dB; loudness -23.5 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 4.000 s against the row's 4 s (off by 0.000 s; allowed 0.400 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 15 sounding parts; the longest silence between two is 0.190 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2 (Dec 2, 2026, 1:27:21 AM MT)

- Why this call: take 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A whiskey tumbler knocked over on a felt table, the drink spilling, the glass rolling a short arc and stopping. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 4, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 44, charged 44 by the API's character-cost header; running total 3128 of 25000. The account read 97495 before and 97495 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 08:27:18 GMT; character-cost: 44; content-type: audio/pcm; content-length: 768000
- File kept: `audio/sfx/source/glass.tip.take2.wav` (768044 bytes, sha256 284d9c89550c9ce4); raw 16-bit PCM at 48000 Hz, read as 2 channels (4.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.47 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 4.000 s, 48000 Hz, 2 channels; loudest sample -0.9 dB; true peak -0.8 dB; loudness -19.9 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 4.000 s against the row's 4 s (off by 0.000 s; allowed 0.400 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 18 sounding parts; the longest silence between two is 0.180 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `glass.tip.take1.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A coin spinning, followed by glass breaking." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Coin spinning and glass breaking." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "A coin spinning followed by glass breaking." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a tumbler tipping onto felt, its drink spilling, the glass rolling a short arc and stopping. It must not be: breaking glass.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name something the row must not be. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `glass.tip.take2.wav` described blind by a tool (Dec 2, 2026, 3:37 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Liquid bubbling and glass breaking." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, between 3:11 and 3:16 AM MT
  - 2: "Slurping and a glass clinking." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, between 3:19 and 3:27 AM MT
  - 3: "Glass being wiped, then shattering." (FAILS, (a) names something the row must not be); asked Dec 2, 2026, 3:27 AM MT
- The row asks for: a tumbler tipping onto felt, its drink spilling, the glass rolling a short arc and stopping. It must not be: breaking glass.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1 and 3 name something the row must not be; description 2 names another thing and misses what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen `audio/records/DESCRIBED.md`. The letter of the rule is one command away: `node pipeline/sound/described.mjs --apply-held`
- Listening: UNKNOWN (nobody in the build can hear).

## `glass.tip.take1.remake.wav` described blind by a tool (Dec 2, 2026, 4:02 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "Shaking a pill bottle." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 4:02 AM MT
  - 2: "Ice cubes rattling in a glass, then the glass is set down." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 4:02 AM MT
  - 3: "Ice clinking in a glass." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 4:02 AM MT
- The row asks for: a tumbler tipping onto felt, its drink spilling, the glass rolling a short arc and stopping. It must not be: breaking glass.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, and it is in `audio/records/DESCRIBED.md`. kit/addenda/009, section 6 (M25): a blind description fails no take and buys no remake by itself
- Listening: UNKNOWN (nobody in the build can hear).

## `glass.tip.take2.remake.wav` described blind by a tool (Dec 2, 2026, 4:02 AM MT)

- No call was made and no credits were spent. STATED by a tool (`evaluate_audio`), on a copy under `out/work/` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "In a few words, what is heard in this recording? Say only what is heard."
  - 1: "A coin spinning and stopping." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 4:02 AM MT
  - 2: "A coin spinning." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 4:02 AM MT
  - 3: "A spinning top." (FAILS, (b) misses the thing the row asks for); asked Dec 2, 2026, 4:02 AM MT
- The row asks for: a tumbler tipping onto felt, its drink spilling, the glass rolling a short arc and stopping. It must not be: breaking glass.
- The buyer's reading of the texts side by side: FAILED, two of three: descriptions 1, 2 and 3 name another thing and miss what the row asks for. The mark is HELD by Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT): the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, and it is in `audio/records/DESCRIBED.md`. kit/addenda/009, section 6 (M25): a blind description fails no take and buys no remake by itself
- Listening: UNKNOWN (nobody in the build can hear).



## Take 1, the remake (Dec 2, 2026, 4:00:58 AM MT)

- Why this call: remake of take 1 of 2: the manager's written answer M28 (kit/addenda/009, section 6; Decision B38): the row's own words with his added, 353 characters
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A whiskey tumbler knocked over on a felt table, the drink spilling, the glass rolling a short arc and stopping. It opens at once with the dull clunk of the thick glass landing on its side on the felt, then the spill, then the short roll to rest. The glass stays whole. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Length of the prompt sent: 353 characters
- Settings: duration_seconds 4, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 45, charged 44 by the API's character-cost header; running total 8437 of 25000. The account read 91922 before and 91922 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 11:00:55 GMT; character-cost: 44; content-type: audio/pcm; content-length: 768000
- File kept: `audio/sfx/source/glass.tip.take1.remake.wav` (768044 bytes, sha256 67f1a0d07fb4b432); raw 16-bit PCM at 48000 Hz, read as 2 channels (4.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.76 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 4.000 s, 48000 Hz, 2 channels; loudest sample -0.9 dB; true peak -0.9 dB; loudness -29.8 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 4.000 s against the row's 4 s (off by 0.000 s; allowed 0.400 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 10 sounding parts; the longest silence between two is 0.040 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 2, the remake (Dec 2, 2026, 4:01:49 AM MT)

- Why this call: remake of take 2 of 2: the manager's written answer M28 (kit/addenda/009, section 6; Decision B38): the row's own words with his added, 353 characters
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A whiskey tumbler knocked over on a felt table, the drink spilling, the glass rolling a short arc and stopping. It opens at once with the dull clunk of the thick glass landing on its side on the felt, then the spill, then the short roll to rest. The glass stays whole. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Length of the prompt sent: 353 characters
- Settings: duration_seconds 4, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 45, charged 44 by the API's character-cost header; running total 8481 of 25000. The account read 91922 before and 91922 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 11:01:46 GMT; character-cost: 44; content-type: audio/pcm; content-length: 768000
- File kept: `audio/sfx/source/glass.tip.take2.remake.wav` (768044 bytes, sha256 918309a0309bbc50); raw 16-bit PCM at 48000 Hz, read as 2 channels (4.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.88 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 4.000 s, 48000 Hz, 2 channels; loudest sample -4.7 dB; true peak -4.7 dB; loudness -30.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 4.000 s against the row's 4 s (off by 0.000 s; allowed 0.400 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -4.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 8 sounding parts; the longest silence between two is 0.070 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## The remakes by the manager's answer M28, judged (Dec 2, 2026, 4:02:39 AM MT)

- The rule (`kit/addenda/009`, section 6; M28; Decision B38; `pipeline/sound/remake-words.json`): each remake is judged by its measured checks, by where its sounds lie (the first within 0.3 s of the start, the loudest in the first 1 s) and by three descriptions (at most 1 names breaking glass). The row ships the remakes that pass, and only them; if none passes the first takes ship as before, the row heads the list of those to listen to first and goes back to the manager. No third buy.
- How the two places are measured: the file as one channel, in slices of 10 ms, each by its loudest sample. Silence as `kit/12-SOUND.md`, section 6, has it: under 40 dB below the file's own peak. The first sound: the start of the first slice that is not silent. The loudest: the start of the slice that holds the file's loudest sample.
- Remake of take 1, `glass.tip.take1.remake.wav` (charged 44): DOES NOT PASS. First sound at 0.24 s; loudest slice at 2.85 s.
  - PASS: its measured checks pass
  - PASS: its first sound lies within 0.3 s of the start: 0.24 s
  - FAIL: its loudest slice lies in the first 1 s: 2.85 s
  - PASS: at most 1 of 3 descriptions names breaking glass: 0 of 3
  - The three descriptions (STATED by a tool, not a hearing): "Shaking a pill bottle."; "Ice cubes rattling in a glass, then the glass is set down."; "Ice clinking in a glass."
- Remake of take 2, `glass.tip.take2.remake.wav` (charged 44): DOES NOT PASS. First sound at 0.23 s; loudest slice at 2.57 s.
  - PASS: its measured checks pass
  - PASS: its first sound lies within 0.3 s of the start: 0.23 s
  - FAIL: its loudest slice lies in the first 1 s: 2.57 s
  - PASS: at most 1 of 3 descriptions names breaking glass: 0 of 3
  - The three descriptions (STATED by a tool, not a hearing): "A coin spinning and stopping."; "A coin spinning."; "A spinning top."
- What ships: no remake passed: take 1: the first take; take 2: the first take. All the files are kept for Brandon.
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard them)



## The remakes by the manager's answer M28, judged (Dec 2, 2026, 4:24:27 AM MT)

- The rule (`kit/addenda/009`, section 6; M28; Decision B38; `pipeline/sound/remake-words.json`): each remake is judged by its measured checks, by where its sounds lie (the first within 0.3 s of the start, the loudest in the first 1 s) and by three descriptions (at most 1 names breaking glass). The row ships the remakes that pass, and only them; if none passes the first takes ship as before, the row heads the list of those to listen to first and goes back to the manager. No third buy.
- How the two places are measured: the file as one channel, in slices of 10 ms, each by its loudest sample. Silence as `kit/12-SOUND.md`, section 6, has it: under 40 dB below the file's own peak. The first sound: the start of the first slice that is not silent. The loudest: the start of the slice that holds the file's loudest sample.
- Remake of take 1, `glass.tip.take1.remake.wav` (charged 44): DOES NOT PASS. First sound at 0.24 s; loudest slice at 2.85 s.
  - PASS: its measured checks pass
  - PASS: its first sound lies within 0.3 s of the start: 0.24 s
  - FAIL: its loudest slice lies in the first 1 s: 2.85 s
  - PASS: at most 1 of 3 descriptions names breaking glass: 0 of 3
  - The three descriptions (STATED by a tool, not a hearing): "Shaking a pill bottle."; "Ice cubes rattling in a glass, then the glass is set down."; "Ice clinking in a glass."
- Remake of take 2, `glass.tip.take2.remake.wav` (charged 44): DOES NOT PASS. First sound at 0.23 s; loudest slice at 2.57 s.
  - PASS: its measured checks pass
  - PASS: its first sound lies within 0.3 s of the start: 0.23 s
  - FAIL: its loudest slice lies in the first 1 s: 2.57 s
  - PASS: at most 1 of 3 descriptions names breaking glass: 0 of 3
  - The three descriptions (STATED by a tool, not a hearing): "A coin spinning and stopping."; "A coin spinning."; "A spinning top."
- The first take 1, `glass.tip.take1.wav`, by the same measures: first sound at 0.22 s; loudest slice at 2.57 s. Its descriptions (STATED by a tool, not a hearing): "A coin spinning, followed by glass breaking."; "Coin spinning and glass breaking."; "A coin spinning followed by glass breaking." (3 of 3 name breaking glass)
- The first take 2, `glass.tip.take2.wav`, by the same measures: first sound at 0.35 s; loudest slice at 2.16 s. Its descriptions (STATED by a tool, not a hearing): "Liquid bubbling and glass breaking."; "Slurping and a glass clinking."; "Glass being wiped, then shattering." (2 of 3 name breaking glass)
- The manager's call M30 (Dec 2, 2026, 4:21 AM MT; it replaces the last two sentences of M28's point on this row and nothing else): the two remakes ship as glass.tip.1 and glass.tip.2 in place of the first takes, checked as every shipped file is, until Brandon has heard the row at Review stop 2. The row stays at the head of those to listen to first; its note gives where the loudest sound lies and the tool's words for all four files; all four are kept and offered to him at Review stop 2. No third buy, no trim and no other edit of these files, beyond what the kit does to every shipped file, before he has heard them. The first takes' 88 credits become the takes not kept, in place of the remakes' 88.
- What ships: the remakes ship by the manager's call M30: take 1: its remake; take 2: its remake. All the files are kept for Brandon.
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard them)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 6:46:58 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Take 1: the remakes ship by the manager's call (M30, in place of the last two sentences of M28 on this row): the remake `glass.tip.take1.remake.wav` ships in place of the first take until Brandon has heard the row at Review stop 2; no trim and no edit beyond what every shipped file gets; no third buy. The remake: first sound at 0.24 s, loudest at 2.85 s; the tool's words (STATED by a tool, not a hearing): "Shaking a pill bottle.", "Ice cubes rattling in a glass, then the glass is set down.", "Ice clinking in a glass.". The first take `glass.tip.take1.wav`, kept and offered to Brandon beside it, is a take not kept: first sound at 0.22 s, loudest at 2.57 s; the tool's words (STATED by a tool, not a hearing): "A coin spinning, followed by glass breaking.", "Coin spinning and glass breaking.", "A coin spinning followed by glass breaking.". By the measures of M28 the remake: PASS: its measured checks pass; PASS: its first sound lies within 0.3 s of the start (0.24 s); FAIL: its loudest slice lies in the first 1 s (2.85 s); PASS: at most 1 of 3 descriptions names breaking glass (0 of 3)
- `glass.tip.1`: PEAK OVER THE LIMIT AND LEFT (Decision B59): its shipped files' loudest decoded samples are opus -0.9 dB, mp3 -1.3 dB against -1 dB; not edited in any way (the manager's call M30); its shipped file stays over the limit.
- `glass.tip.1`: take 1, the whole take (4.000 s; its sound runs 0.24 to 3.13 s); turned down 0.1 dB (true peak -0.9 dB, over -1 dB); `public/audio/opus/sfx/glass.tip.1.ogg` (63763 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/glass.tip.1.mp3` (97364 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `glass.tip.1`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/glass.tip.piece1.wav` (768044 bytes, sha256 b42df1d59658637d); both sets are encoded from it with no filter added
- Take 2: the remakes ship by the manager's call (M30, in place of the last two sentences of M28 on this row): the remake `glass.tip.take2.remake.wav` ships in place of the first take until Brandon has heard the row at Review stop 2; no trim and no edit beyond what every shipped file gets; no third buy. The remake: first sound at 0.23 s, loudest at 2.57 s; the tool's words (STATED by a tool, not a hearing): "A coin spinning and stopping.", "A coin spinning.", "A spinning top.". The first take `glass.tip.take2.wav`, kept and offered to Brandon beside it, is a take not kept: first sound at 0.35 s, loudest at 2.16 s; the tool's words (STATED by a tool, not a hearing): "Liquid bubbling and glass breaking.", "Slurping and a glass clinking.", "Glass being wiped, then shattering.". By the measures of M28 the remake: PASS: its measured checks pass; PASS: its first sound lies within 0.3 s of the start (0.23 s); FAIL: its loudest slice lies in the first 1 s (2.57 s); PASS: at most 1 of 3 descriptions names breaking glass (0 of 3)
- `glass.tip.2`: take 2, the whole take (4.000 s; its sound runs 0.23 to 3.06 s); not turned down or up (true peak -4.7 dB); `public/audio/opus/sfx/glass.tip.2.ogg` (65576 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/glass.tip.2.mp3` (97364 bytes, decodes to 4 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `glass.tip.2`: its own lossless cut, holding what ships (the whole take at the level that ships): `audio/sfx/cuts/glass.tip.piece2.wav` (768044 bytes, sha256 918309a0309bbc50); both sets are encoded from it with no filter added
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
