# talk.rest.D1.m03: the exchange D1.m03, one scene (the lines without a voice)

- Unit: `rest.D1.m03` of `pipeline/sound/restplan.mjs` (the lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3)): 3 rows (D1.08, D1.09, D1.10), 123 characters, voiced as one scene (`kit/11-TALK.md`, section 7)
- Voices: Sal `KYrdQDcRTyzpYpK3dMOX` (Sal - VR Poker); Donnie `WnFy9dfFzwMz87nythQR` (Donnie - VR Poker); Vince `C9irrDLknTy8Zt3d9QPK` (Vince - VR Poker)

## Take 1 (bought Dec 5, 2026, 11:16:06 AM MT; measured Dec 5, 2026, 11:16:20 AM MT)

- Why this call: the lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3): take 1 of 1
- Its place in the order when it was bought: 0.0096 plays in a night for each credit, by its most played row D1.08 (`pipeline/sound/rest/voice-plays-by-line.json`, the mean of the three kinds of night)
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (JhTPlRY97nn1QkA5kpYl, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - D1.08 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[plain, appraising] Kid, your friend doesn't say much."
  - D1.09 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[quick, covering for you] He's shy."
  - D1.10 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[dry, serious] I like him already."
- Credits: planned 55, charged 54 by the API's character-cost header (the ledger's row of Dec 5, 2026, 11:16:06 AM MT); running total 19088 of 25000; this job 7908 of 11800. The account read 75747 before and 75747 after (a drop of 0).
- Answer headers kept: date: Sat, 05 Dec 2026 18:16:05 GMT; request-id: lI5oMbajpKFZ3NRBfm81; history-item-id: JhTPlRY97nn1QkA5kpYl; character-cost: 54; content-type: application/json; content-length: 691251
- Scene kept: `audio/voice/source/rest.D1.m03.take1.wav` (514604 bytes, sha256 e28645acadb92d61); raw 16-bit PCM at 48000 Hz, read as 1 channel: 5.360 s that way, and the timing data's last moment is at 4.960 s (as two channels it would be 2.680 s); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/rest.D1.m03.take1.json`
- Measured: 5.360 s, 48000 Hz, 1 channel; loudest sample -1.4 dB; true peak -1.4 dB; loudness -18.1 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - D1.08 (Sal): cut 0.050 to 2.485 (2.435 s); words 0.160 to 2.572; then a silence of 0.170 s, cut at 2.485; file `audio/voice/cuts/D1.08.wav`
  - D1.09 (Donnie): cut 2.540 to 3.540 (1.000 s); words 2.708 to 3.320; then a silence of 0.260 s, cut at 3.550; file `audio/voice/cuts/D1.09.wav`
  - D1.10 (Vince): cut 3.650 to 5.150 (1.500 s); words 3.520 to 4.960; file `audio/voice/cuts/D1.10.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.4 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 3 of 3 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 2 of 2 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.170 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: kit/addenda/009, section 3: every cut starts and ends in measured silence and what the cuts leave out is silence; the words heard in each cut file decide the rest, and the service's letters no longer pass or fail a cut. by the timing data every word of 3 of 3 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 49.3 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 53 of 53 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 5.360 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 3 of 3 rows (another voice named: none)
  - PASS: each boundary lies in a measured silence found by the words heard: 2 of 2 boundaries lie in a measured silence between the last heard word of one row and the first heard word of the next (no measured silence there, a fault of the scene: none); placed without proof by words, both rows to listen to first: none
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: A FLAG, it fails nothing by itself (kit/addenda/009, section 4): the words heard in each cut file say whether a direction is spoken; before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D1.08 0.08 s against 1.27 s; D1.09 0.14 s against 1.67 s; D1.10 0.00 s against 0.93 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 3 of 3 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.4 dB: 40 dB under the scene's peak) where the scene is not (D1.08 -2.8 dB against -2.8 dB; D1.09 -3.8 dB against -3.8 dB; D1.10 -1.4 dB against -1.4 dB); files that do not: none
  - PASS: the words heard in each cut file are the row's own words (speech-to-text, two hearings): STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en); the scene's words were placed by small.en, which heard 12 of the rows' 12 words in order. 3 of 3 cut files are heard as their row's words (or, a wordless row, with no word of a row beside it). A fault by both hearings: none. Not failed, to listen to first: none.
- Rows that failed a check: none
- KEPT under `audio/voice/cuts/` (16-bit WAV at the scene's own rate, a 5 ms fade at both ends placed in the silence): D1.08 (sha256 0f02f6f3db474995), D1.09 (sha256 69d5f6d9077ca3a2), D1.10 (sha256 06bc04c5ee31a1f7)
- How the cuts were placed: by the scene's measured silences, found by the words small.en heard on the scene (`kit/addenda/009`, section 3, M22), with no hand; the join before a wordless sound by the rule M81. The scene as heard (STATED by a tool): "Kid, your friend doesn't say much. He's shy. I like him already."
  - after D1.08: the last measured silence before the next row's first word; silence 2.400 to 2.570
  - after D1.09: the last measured silence before the next row's first word; silence 3.420 to 3.680
- Wrong words by a speech-to-text check (`kit/addenda/009`, section 5, M24; faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en; a tool's word, not a hearing): no fault; a line voiced alone that both hearings hear with the same other word: none; to listen to first: none
- The timing that ships: checked against each file's own sound when the row is shipped (`kit/addenda/009`, section 4; `audio/records/TIMING.md`)
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)
