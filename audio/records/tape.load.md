# tape.load

- Row: `sound/sounds.json`, `tape.load` (group shop, order 3, kind one, 3 s, takes 1, keep 1)
- Source: the tape player. When: a cassette goes in
- Sounds like (the spec, not edited in the build): the cassette door opened, a cassette dropped in, the door pressed shut
- Must not: a VHS machine

## Take 1 (Dec 2, 2026, 10:28:14 AM MT)

- Why this call: take 1 of 1
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "The cassette door of a 1980s portable tape player opened, a cassette dropped in, and the door pressed shut. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices."
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 9361 of 25000. The account read 91031 before and 91031 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:28:10 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/tape.load.take1.wav` (576044 bytes, sha256 1ac8e516168fc74b); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -1.1 dB; true peak -0.9 dB; loudness -20.7 LUFS; over mix.truePeakMaxDb (-1 dB), so it is turned down at no cost before it ships (not a failed take)
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -3.2 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: one sound, no hole: 4 sounding parts; the longest silence between two is 1.190 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `tape.load.take1.wav`: the roads at no cost, tried with no call (Dec 2, 2026, 10:31:10 AM MT)

- The rule: `kit/addenda/008-no-cost-roads-before-a-remake.md`, section 3.2; the manager's calls M16, M44 and M47 (the row: M44); the lead's Decisions B22 and B141
- The row: its words name sounds that come apart in time (the manager's call M44). Sounds like (the spec, not edited): the cassette door opened, a cassette dropped in, the door pressed shut. Must not: a VHS machine
- MEASURED: 4 sounding parts; one silence over 0.75 s, of 1.19 s; the last sound stands at 2.19 s for 0.020 s. The config's oneSilenceMaxSeconds is 0.75 s; a row's own number may be 1.5 s at the most
  - FAIL: one sound, no hole, as the take came back: 4 sounding parts; the longest silence between two is 1.190 s (allowed 0.75 s)
- The first road (the row's own number): open by the measure; closed by the blind description. The take is not cut inside
- The blind descriptions, word for word (STATED by a tool, not a hearing): A car turn signal clicking.
- Why no road passes: the blind descriptions name none of the three sounds the row names (the door opened, a cassette dropped in, the door pressed shut). One ask, then two more, Dec 2, 2026, 10:31 AM MT, all three answers: 'A car turn signal clicking.', 'A cassette tape player fast forwarding.', 'A zipper being zipped.' None names a thing in must_not
- Written on the take's ledger row: check not passed: one sound, no hole; no cut of the take passes. Its one remake is due now. No call was made and no credits were spent
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)



## Take 1, the remake (Dec 2, 2026, 10:31:18 AM MT)

- Why this call: remake of take 1 of 1: failed check, one sound, no hole
- Tool and model: ElevenLabs sound effects, `POST /v1/sound-generation`, model `eleven_text_to_sound_v3` sent as `model_id`
- Prompt as sent: "The cassette door of a 1980s portable tape player opened, a cassette dropped in, and the door pressed shut. Close-up Foley recording, single clean take, dry, no room echo, no music, no voices. Every sound named here is heard, each closely after the one before, with no long silence between them." (the remake's own words, written here only; the row's prompt in `sound/sounds.json` is unchanged)
- Length of the prompt sent: 295 characters
- Settings: duration_seconds 3, prompt_influence 0.6, loop false, output_format pcm_48000
- Credits: planned 34, charged 33 by the API's character-cost header; running total 9842 of 25000. The account read 90715 before and 90715 after (a drop of 0). That is 11.00 credits a second asked for, 11.00 a second as measured; the stated price is 40
- Answer headers kept: date: Wed, 02 Dec 2026 17:31:14 GMT; character-cost: 33; content-type: audio/pcm; content-length: 576000
- File kept: `audio/sfx/source/tape.load.take1.remake.wav` (576044 bytes, sha256 b0fca33d3282099f); raw 16-bit PCM at 48000 Hz, read as 2 channels (3.000 s that way; raw sound carries no header, so the channel count is told from the length asked for); channel ratio 0.98 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1): UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it)
- Measured: 3.000 s, 48000 Hz, 2 channels; loudest sample -4.9 dB; true peak -3.6 dB; loudness -27.7 LUFS
- Checks that need no ears (`kit/12-SOUND.md`, section 6):
  - PASS: length: 3.000 s against the row's 3 s (off by 0.000 s; allowed 0.300 s)
  - PASS: no clipping: 0 runs of 3 or more samples at full scale in the worse of 2 channels
  - PASS: not silent: the loudest peak is -7.3 dB (silent is under -45 dB: kit/addenda/007, M13)
  - FAIL: one sound, no hole: 6 sounding parts; the longest silence between two is 1.750 s (allowed 0.75 s)
- Blind description by a tool: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `tape.load.take1.remake.wav`: the roads at no cost, tried with no call (Dec 2, 2026, 10:34:32 AM MT)

- The rule: `kit/addenda/008-no-cost-roads-before-a-remake.md`, section 3.2; the manager's calls M16, M44 and M47 (the row: M44); the lead's Decisions B22 and B141
- The row: its words name sounds that come apart in time (the manager's call M44). Sounds like (the spec, not edited): the cassette door opened, a cassette dropped in, the door pressed shut. Must not: a VHS machine
- MEASURED: 6 sounding parts; one silence over 0.75 s, of 1.75 s; the last sound stands at 2.66 s for 0.020 s. The config's oneSilenceMaxSeconds is 0.75 s; a row's own number may be 1.5 s at the most
  - FAIL: one sound, no hole, as the take came back: 6 sounding parts; the longest silence between two is 1.750 s (allowed 0.75 s)
- The first road (the row's own number): closed by the measure. The take is not cut inside
- Why no road passes: the remake's one hole is 1.75 s, longer than 1.5 s, the most a row's own number may be: the first road is closed by the measure, and the take is not cut inside. This was the row's one remake, there is no third buy (the lead, Dec 2, 2026, 10:32 AM MT)
- Written on the take's ledger row: check not passed: one sound, no hole; no cut of the take passes. This is the row's one remake: there is no second remake (kit/12-SOUND.md, section 4). No call was made and no credits were spent
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- shipped: written by `npm run sound -- ship`; made again each time -->
## What ships

- When: Dec 2, 2026, 10:31:18 AM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Take 1: NOTHING SHIPS: take 1 (`tape.load.take1.remake.wav`) and its one remake did not pass the machine checks: a take whose checks did not pass ships nothing, and the game treats the row as a stand-in
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->
