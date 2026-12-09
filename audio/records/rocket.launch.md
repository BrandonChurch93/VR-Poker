# rocket.launch

- Row: `sound/sounds.json`, `rocket.launch` (group shop, order 2, kind one, 3 s, takes 2, keep 1)
- Source: the bottle rocket. When: a bottle rocket goes
- Sounds like (the spec, not edited in the build): a bottle rocket: fuse, a thin rising whistle, a sharp pop
- Must not: a missile, a big firework boom

## Take 1 (Dec 2, 2026, 10:32:17 AM MT)

- Why this call: take 1 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small bottle rocket firework: fuse hiss, a thin rising whistle, then one sharp pop, indoors. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 9996 of 25000. The account read 90429 before and 90429 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:32:12 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/rocket.launch.take1.wav` (576044 bytes, sha256 4606d74fd81a5730); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -0.3 dB; true peak -0.2 dB; loudness -25.7 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.4 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: one sound, no hole: 4 sounding parts; the longest silence between two is 1.820 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2 (Dec 2, 2026, 10:32:28 AM MT)

- Why this call: take 2 of 2
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small bottle rocket firework: fuse hiss, a thin rising whistle, then one sharp pop, indoors. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 10029 of 25000. The account read 90429 before and 90429 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:32:23 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/rocket.launch.take2.wav` (576044 bytes, sha256 89e359116dacb388); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.74 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): two channels
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -0.9 dB; loudness -29.4 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.7 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: one sound, no hole: 6 sounding parts; the longest silence between two is 1.270 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `rocket.launch.take1.wav`: the roads at no cost, tried with no call (Dec 2, 2026, 10:34:32 AM MT)

- The rule: `kit/addenda/008-no-cost-roads-before-a-remake.md`, section 3.2; the manager's calls M16, M44 and M47 (the row: M47); the lead's Decisions B22 and B141
- The row: its words name sounds that come apart in time (the manager's call M47). Sounds like (the spec, not edited): a bottle rocket: fuse, a thin rising whistle, a sharp pop. Must not: a missile, a big firework boom
- MEASURED: 4 sounding parts; one silence over 0.75 s, of 1.82 s; the last sound stands at 2.24 s for 0.150 s. The config's oneSilenceMaxSeconds is 0.75 s; a row's own number may be 1.5 s at the most
  - FAIL: one sound, no hole, as the take came back: 4 sounding parts; the longest silence between two is 1.820 s (allowed 0.75 s)
- The first road (the row's own number): closed by the measure. The take is not cut inside
- Why no road passes: the one hole is 1.82 s, longer than 1.5 s, the most a row's own number may be: the first road is closed by the measure, and the take is not cut inside
- Written on the take's ledger row: check not passed: one sound, no hole; no cut of the take passes. Its one remake is due now. No call was made and no credits were spent
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `rocket.launch.take2.wav`: the roads at no cost, tried with no call (Dec 2, 2026, 10:34:32 AM MT)

- The rule: `kit/addenda/008-no-cost-roads-before-a-remake.md`, section 3.2; the manager's calls M16, M44 and M47 (the row: M47); the lead's Decisions B22 and B141
- The row: its words name sounds that come apart in time (the manager's call M47). Sounds like (the spec, not edited): a bottle rocket: fuse, a thin rising whistle, a sharp pop. Must not: a missile, a big firework boom
- MEASURED: 6 sounding parts; one silence over 0.75 s, of 1.27 s; the last sound stands at 2.19 s for 0.050 s. The config's oneSilenceMaxSeconds is 0.75 s; a row's own number may be 1.5 s at the most
  - FAIL: one sound, no hole, as the take came back: 6 sounding parts; the longest silence between two is 1.270 s (allowed 0.75 s)
- The first road (the row's own number): open by the measure; closed by the blind description. The take is not cut inside
- The blind descriptions, word for word (STATED by a tool, not a hearing): A firecracker being lit and popping.
- Why no road passes: the blind descriptions miss one of the three sounds the row names (the thin rising whistle). One ask, then two more, Dec 2, 2026, 10:34 AM MT, all three answers: 'A firecracker being lit and popping.', 'Striking a match followed by a clapperboard.', 'A match being struck and igniting.' None names a thing in must_not
- Written on the take's ledger row: check not passed: one sound, no hole; no cut of the take passes. Its one remake is due now. No call was made and no credits were spent
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 1, the remake (Dec 2, 2026, 10:35:01 AM MT)

- Why this call: remake of take 1 of 2: failed check, one sound, no hole
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small bottle rocket firework: fuse hiss, a thin rising whistle, then one sharp pop, indoors. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices. Every sound named here is heard, each closely after the one before, with no long silence between them." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Length of the prompt sent: 282 characters
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 10262 of 25000. The account read 90086 before and 90086 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:34:57 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/rocket.launch.take1.remake.wav` (576044 bytes, sha256 2b43115f11092f36); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -1.0 dB; true peak -1.0 dB; loudness -31.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -1.0 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: one sound, no hole: 3 sounding parts; the longest silence between two is 2.070 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 2, the remake (Dec 2, 2026, 10:35:11 AM MT)

- Why this call: remake of take 2 of 2: failed check, one sound, no hole
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small bottle rocket firework: fuse hiss, a thin rising whistle, then one sharp pop, indoors. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices. Every sound named here is heard, each closely after the one before, with no long silence between them." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Length of the prompt sent: 282 characters
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 10295 of 25000. The account read 90086 before and 90086 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:35:07 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/rocket.launch.take2.remake.wav` (576044 bytes, sha256 c89c8107c0e62915); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.96 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -1.7 dB; true peak -1.7 dB; loudness -28.4 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.1 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: one sound, no hole: 3 sounding parts; the longest silence between two is 1.480 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `rocket.launch.take1.remake.wav`: the roads at no cost, tried with no call (Dec 2, 2026, 10:38:15 AM MT)

- The rule: `kit/addenda/008-no-cost-roads-before-a-remake.md`, section 3.2; the manager's calls M16, M44 and M47 (the row: M47); the lead's Decisions B22 and B141
- The row: its words name sounds that come apart in time (the manager's call M47). Sounds like (the spec, not edited): a bottle rocket: fuse, a thin rising whistle, a sharp pop. Must not: a missile, a big firework boom
- MEASURED: 3 sounding parts; one silence over 0.75 s, of 2.07 s; the last sound stands at 2.49 s for 0.070 s. The config's oneSilenceMaxSeconds is 0.75 s; a row's own number may be 1.5 s at the most
  - FAIL: one sound, no hole, as the take came back: 3 sounding parts; the longest silence between two is 2.070 s (allowed 0.75 s)
- The first road (the row's own number): closed by the measure. The take is not cut inside
- Why no road passes: the remake's one hole is 2.07 s, longer than 1.5 s, the most a row's own number may be: the first road is closed by the measure, and the take is not cut inside. This was the take's one remake, there is no third buy
- Written on the take's ledger row: check not passed: one sound, no hole; no cut of the take passes. This is the row's one remake: there is no second remake (kit/12-SOUND.md, section 4). No call was made and no credits were spent
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `rocket.launch.take2.remake.wav`: the roads at no cost, tried with no call (Dec 2, 2026, 10:38:15 AM MT)

- The rule: `kit/addenda/008-no-cost-roads-before-a-remake.md`, section 3.2; the manager's calls M16, M44 and M47 (the row: M47); the lead's Decisions B22 and B141
- The row: its words name sounds that come apart in time (the manager's call M47). Sounds like (the spec, not edited): a bottle rocket: fuse, a thin rising whistle, a sharp pop. Must not: a missile, a big firework boom
- MEASURED: 3 sounding parts; one silence over 0.75 s, of 1.48 s; the last sound stands at 1.84 s for 0.190 s. The config's oneSilenceMaxSeconds is 0.75 s; a row's own number may be 1.5 s at the most
  - FAIL: one sound, no hole, as the take came back: 3 sounding parts; the longest silence between two is 1.480 s (allowed 0.75 s)
- The first road (the row's own number): open by the measure; closed by the blind description. The take is not cut inside
- The blind descriptions, word for word (STATED by a tool, not a hearing): A clapperboard clapping.
- Why no road passes: the blind descriptions name none of the three sounds the row names (fuse, a thin rising whistle, a sharp pop). One ask, then two more, Dec 2, 2026, 10:38 AM MT, all three answers: 'A clapperboard clapping.', 'A clapperboard clapping.', 'Baseball bat hitting a ball.' None names a thing in must_not. This was the take's one remake, there is no third buy
- Written on the take's ledger row: check not passed: one sound, no hole; no cut of the take passes. This is the row's one remake: there is no second remake (kit/12-SOUND.md, section 4). No call was made and no credits were spent
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 1, the third take (Dec 8, 2026, 5:53:49 AM MT)

- Why this call: third take of the row: one lasting sound from the start to the pop, where the four buys before listed three sounds apart; the lead's B3601 (2) and B3616 (3), Dec 8, 2026: the third buy under M48; other words than the takes and their remakes sent (303 characters)
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "A small bottle rocket firework flying off indoors: the fuse hisses and at once a thin whistle rises in pitch, hiss and whistle sounding together without a break for more than two seconds, ending in one sharp small pop. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices." (the third take's own words, of pipeline/sound/lib/thirdword.mjs; the row's prompt in `sound/sounds.json` is unchanged. What differs from the buys before: the words alone: one lasting sound (the fuse's hiss and the whistle together, without a break) from the start to the pop, where the four buys before listed three sounds apart; seconds, prompt_influence, loop and model are the row's. The terms: one take; the hole is measured before anything ships; a take with a hole does not ship, the row stays not met by name, and there is no fourth buy)
- Length of the prompt sent: 303 characters
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 25290 of 26400. The account read 61122 before and 61122 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Tue, 08 Dec 2026 12:53:45 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/rocket.launch.take1.third.wav` (576044 bytes, sha256 8d718036776d0eb1); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -1.2 dB; true peak -1.2 dB; loudness -16.9 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -2.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - PASS: one sound, no hole: 11 sounding parts; the longest silence between two is 0.730 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 8, 2026, 7:04:54 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- LISTEN TO FIRST at Review stop 2: `rocket.launch.1` IS A CUT, not the take as it was bought (the lead's ruling B3654 B, Dec 8, 2026): the one third take `rocket.launch.take1.third.wav` (sha256 8d718036776d0eb1) was held by the lead's ruling B3628, Dec 8, 2026, and by the check as it stands since the lead's B3641 (1) the take as bought FAILS "one sound, no hole". What ships is made from it at no call: the take's samples from 0 to 1.675 s, then its samples from 2.255 s to its end; the 0.580 s between, all inside the take's own silence, are taken out; a straight fade down to nothing over the 0.05 s before the join and a straight fade up from nothing over the 0.05 s after it; then 0.580 s of digital silence (every sample 0) after the cut's end, to the row's 3 s. The take's file is not changed; there is no fourth buy. How the cut sounds is UNKNOWN: nobody in the build can hear
- Take 1: the take as it was bought, by the check as it stands: FAIL: one sound, no hole: 3 sounding parts count; 8 slivers do not (a part counts only if it lasts at least 0.05 s or stands within 30 dB of the take's loudest peak; a sliver bounds no silence, at the head, at the tail or between two parts); the longest silence between two that count is 0.980 s (allowed 0.75 s)
- Take 1: the kit's checks on the cut (3.000 s): PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s); PASS: no clipping: 0 runs of 3 or more samples at full scale; PASS: not silent: the loudest peak is -2.2 dB (silent is under -45 dB: kit/addenda/007, M13); PASS: one sound, no hole: 3 sounding parts count; 8 slivers do not (a part counts only if it lasts at least 0.05 s or stands within 30 dB of the take's loudest peak; a sliver bounds no silence, at the head, at the tail or between two parts); the longest silence between two that count is 0.430 s (allowed 0.75 s)
- `rocket.launch.1`: take 1, the cut of the take (3.000 s; its sound runs 0.11 to 1.93 s); not turned down or up (true peak -1.2 dB); `public/audio/opus/sfx/rocket.launch.1.ogg` (39561 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does)); `public/audio/mp3/sfx/rocket.launch.1.mp3` (73172 bytes, decodes to 3 s; read back from disk: PASS (3 checks: decodes, length, sounds where its source does))
- `rocket.launch.1`: its own lossless cut, holding what ships (the cut of the take, with its silence after it, at the level that ships): `audio/sfx/cuts/rocket.launch.piece1.wav` (576044 bytes, sha256 92d62292773ce605); both sets are encoded from it with no filter added
- Take 2: NOTHING SHIPS: take 2 (`rocket.launch.take2.remake.wav`) and its one remake did not pass the machine checks: a take whose checks did not pass ships nothing, and the game treats the row as a stand-in
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
