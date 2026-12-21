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

- When: Dec 2, 2026, 3:32:40 PM MT. No call was made and no credits were spent: the kept take is encoded with ffmpeg into the two sets of `audio/FORMAT.json` (key `game`; road A of `kit/addenda/005`). The source WAV stays under `audio/` and does not ship
- Decoder used for every number here: ffmpeg (MEASURED). The same files in a browser: UNKNOWN beyond the measurement of `pipeline/format/` on other files
- Take 1: NOTHING SHIPS: take 1 (`tape.load.take1.remake.wav`) and its one remake did not pass the machine checks: a take whose checks did not pass ships nothing, and the game treats the row as a stand-in
- Listening: UNKNOWN (nobody in the build can hear)
<!-- end of shipped -->


## Dec 21, 2026 (MT): B16968, cassette actions

STATED by evaluate_audio on unnamed copies, not a human hearing. Question: “What do you hear?” Three real replies per file; “b” means the answer missed the requested cassette action, not that it named VHS. All four sets cross the two-of-three flag. Under [addendum 009, section 6](https://github.com/BrandonChurch93/VR-Poker/blob/fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3/kit/addenda/009-cuts-by-the-sound-and-the-words-heard.md#6-a-blind-description-is-evidence-not-a-verdict-m25) this calls for listening first, not a rejection or remake. The earlier attempts without audio remain recorded; no unavailable reply counts toward three.

### joined: Three parts joined

Source WAV SHA256: 2c56d7cf1b9333b2ee62686472ea0b5674f501fdb034a0c0adf31490d04b708d.

Three of three: b. Zero name the forbidden sound. Listen first.

Attempt 1 (b, misses sounds_like):

> A person is clicking a pen.

Attempt 2 (b, misses sounds_like):

> A stapler being pressed and released.

Attempt 3 (b, misses sounds_like):

> I can hear someone typing on a computer keyboard.

MEASURED: [joined checks](https://github.com/BrandonChurch93/VR-Poker/commit/427d176b242fb04f8c6f4ba9ed1a6be7a55a4f18). PCM and Opus cleared the measured balance rule; the MP3 mono fold gives the closing click a 3.091352 dB lead over the opening (limit 3 dB). With the whole sequence started on the close command it starts 1.120 s after the door finishes. The joined file remains out of playback. No new purchase, shipped sound, ledger change or listening verdict.

[Machine record](tape.load.B16968.json) with exact text, source hashes and excluded attempts. Human assessment: UNKNOWN.
