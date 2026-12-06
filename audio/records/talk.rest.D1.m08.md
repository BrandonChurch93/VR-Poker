# talk.rest.D1.m08: the exchange D1.m08, one scene (the lines without a voice)

- Unit: `rest.D1.m08` of `pipeline/sound/restplan.mjs` (the lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3)): 5 rows (D1.56, D1.57, D1.58, D1.59, D1.60), 280 characters, voiced as one scene (`kit/11-TALK.md`, section 7)
- Voices: Sal `KYrdQDcRTyzpYpK3dMOX` (Sal - VR Poker); Donnie `WnFy9dfFzwMz87nythQR` (Donnie - VR Poker); Vince `C9irrDLknTy8Zt3d9QPK` (Vince - VR Poker)

## Take 1 (bought Dec 5, 2026, 5:38:38 AM MT; measured Dec 5, 2026, 5:38:58 AM MT)

- Why this call: the lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3): take 1 of 1
- Its place in the order when it was bought: 0.0211 plays in a night for each credit, by its most played row D1.56 (`pipeline/sound/rest/voice-plays-by-line.json`, the mean of the three kinds of night)
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (MYbitb3fwUypahaCjJRZ, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - D1.56 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[complaining, blames him for it] Kid, your mother's got me on a diet."
  - D1.57 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[careful, already knows] How's that going?"
  - D1.58 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[indignant, as if it's obvious] I'm eating peanuts, aren't I? That's a vegetable."
  - D1.59 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[flat, a fact] It's a legume."
  - D1.60 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[mock stern, quick] Watch your mouth. This is a family bar."
- Credits: planned 124, charged 123 by the API's character-cost header (the ledger's row of Dec 5, 2026, 5:38:38 AM MT); running total 14717 of 25000; this job 3548 of 7500. The account read 80211 before and 80211 after (a drop of 0).
- Answer headers kept: date: Sat, 05 Dec 2026 12:38:37 GMT; request-id: mMMeWPQSwbp8WUJBpAD3; history-item-id: MYbitb3fwUypahaCjJRZ; character-cost: 123; content-type: application/json; content-length: 1445431
- Scene kept: `audio/voice/source/rest.D1.m08.take1.wav` (1075244 bytes, sha256 acccee406cf22650); raw 16-bit PCM at 48000 Hz, read as 1 channel: 11.200 s that way, and the timing data's last moment is at 11.201 s (as two channels it would be 5.600 s); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/rest.D1.m08.take1.json`
- Measured: 11.200 s, 48000 Hz, 1 channel; loudest sample -1.5 dB; true peak -1.5 dB; loudness -18.3 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - D1.56 (Sal): cut 0.150 to 2.730 (2.580 s); words 0.161 to 2.881; then a silence of 0.300 s, cut at 2.760; file `audio/voice/cuts/D1.56.wav`
  - D1.57 (Donnie): cut 2.880 to 4.170 (1.290 s); words 3.106 to 4.241; then a silence of 0.220 s, cut at 4.170; file `audio/voice/cuts/D1.57.wav`
  - D1.58 (Sal): cut 4.250 to 7.200 (2.950 s); words 4.321 to 7.369; then a silence of 0.320 s, cut at 7.240; file `audio/voice/cuts/D1.58.wav`
  - D1.59 (Vince): cut 7.370 to 8.650 (1.280 s); words 7.441 to 8.801; then a silence of 0.240 s, cut at 8.650; file `audio/voice/cuts/D1.59.wav`
  - D1.60 (Sal): cut 8.740 to 11.070 (2.330 s); words 9.019 to 11.201; file `audio/voice/cuts/D1.60.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.5 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 5 of 5 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 4 of 4 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.220 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: kit/addenda/009, section 3: every cut starts and ends in measured silence and what the cuts leave out is silence; the words heard in each cut file decide the rest, and the service's letters no longer pass or fail a cut. by the timing data every word of 5 of 5 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 55.7 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 130 of 130 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 11.200 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 5 of 5 rows (another voice named: none)
  - PASS: each boundary lies in a measured silence found by the words heard: 4 of 4 boundaries lie in a measured silence between the last heard word of one row and the first heard word of the next (no measured silence there, a fault of the scene: none); placed without proof by words, both rows to listen to first: none
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: A FLAG, it fails nothing by itself (kit/addenda/009, section 4): the words heard in each cut file say whether a direction is spoken; before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D1.56 0.00 s against 2.13 s; D1.57 0.20 s against 1.60 s; D1.58 0.04 s against 2.07 s; D1.59 0.04 s against 0.93 s; D1.60 0.25 s against 1.27 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 5 of 5 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.5 dB: 40 dB under the scene's peak) where the scene is not (D1.56 -2.4 dB against -2.4 dB; D1.57 -6.0 dB against -6.0 dB; D1.58 -2.1 dB against -2.1 dB; D1.59 -2.5 dB against -2.5 dB; D1.60 -1.5 dB against -1.5 dB); files that do not: none
  - PASS: the words heard in each cut file are the row's own words (speech-to-text, two hearings): STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en); the scene's words were placed by small.en, which heard 30 of the rows' 30 words in order. 5 of 5 cut files are heard as their row's words (or, a wordless row, with no word of a row beside it). A fault by both hearings: none. Not failed, to listen to first: none.
- Rows that failed a check: none
- KEPT under `audio/voice/cuts/` (16-bit WAV at the scene's own rate, a 5 ms fade at both ends placed in the silence): D1.56 (sha256 65cea78c453f0123), D1.57 (sha256 95e07c9aa74534c6), D1.58 (sha256 3172fc7d4c9bab88), D1.59 (sha256 c343d76806467a81), D1.60 (sha256 b34436793b5a9172)
- How the cuts were placed: by the scene's measured silences, found by the words small.en heard on the scene (`kit/addenda/009`, section 3, M22), with no hand; the join before a wordless sound by the rule M81. The scene as heard (STATED by a tool): "Kid, your mother's got me on a diet. How's that going? I'm eating peanuts, aren't I? That's a vegetable! It's a legume. Watch your mouth. This is a family bar."
  - after D1.56: the last measured silence before the next row's first word; silence 2.610 to 2.910
  - after D1.57: the last measured silence before the next row's first word; silence 4.060 to 4.280
  - after D1.58: the last measured silence before the next row's first word; silence 7.080 to 7.400
  - after D1.59: the last measured silence before the next row's first word; silence 8.530 to 8.770
- Wrong words by a speech-to-text check (`kit/addenda/009`, section 5, M24; faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en; a tool's word, not a hearing): no fault; a line voiced alone that both hearings hear with the same other word: none; to listen to first: none
- The timing that ships: checked against each file's own sound when the row is shipped (`kit/addenda/009`, section 4; `audio/records/TIMING.md`)
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)
