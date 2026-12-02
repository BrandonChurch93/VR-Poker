# talk.debt: The debt

- Piece: `script/review_set.json`, `debt`: 5 rows (D1.01, D1.02, D1.03, D1.04, D1.r01), 248 characters, voiced as one scene (`kit/11-TALK.md`, section 7)
- Voices: Donnie `WnFy9dfFzwMz87nythQR` (Donnie - VR Poker); Vince `C9irrDLknTy8Zt3d9QPK` (Vince - VR Poker); Sal `KYrdQDcRTyzpYpK3dMOX` (Sal - VR Poker)

## Take 1 (Dec 2, 2026, 2:29:49 AM MT)

- Why this call: take 1 of 1
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (CkIJtOi0WPJ9yThwZOLX, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - D1.01 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[breezy on top, nervous under it] Vince, about that forty I owe you."
  - D1.02 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[flat, a correction] Sixty."
  - D1.03 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[quick, caught, eager to please] Sixty, right, I'm working on it."
  - D1.04 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[dry, in no hurry] I know. I'm watching you lose it."
  - D1.r01 (Sal, `KYrdQDcRTyzpYpK3dMOX`, cue): "[a short laugh through the nose] ..."
- Credits: planned 110, charged 109 by the API's character-cost header; running total 6575 of 25000. The account read 93957 before and 93740 after (a drop of 217). That is 0.440 credits a character; the stated price is 1
- Answer headers kept: date: Wed, 02 Dec 2026 09:29:42 GMT; request-id: WfhvN8mWWv9hC2LFPQRM; history-item-id: CkIJtOi0WPJ9yThwZOLX; character-cost: 109; content-type: application/json; content-length: 1300320
- Scene kept: `audio/voice/source/debt.take1.wav` (967724 bytes, sha256 396602632a7c1e07); raw 16-bit PCM at 48000 Hz, read as 1 channel: 10.080 s that way, and the timing data's last moment is at 10.080 s (as two channels it would be 5.040 s); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/debt.take1.json`
- Measured: 10.080 s, 48000 Hz, 1 channel; loudest sample -0.9 dB; true peak -0.9 dB; loudness -19.8 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - D1.01 (Donnie): cut 0.030 to 3.505 (3.475 s); words 0.240 to 3.211; then NO SILENCE, cut at the quietest slice, 3.505: that slice (0.01 s) is 31.9 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.427 s; file `audio/voice/cuts/D1.01.wav`
  - D1.02 (Vince): cut 3.505 to 4.315 (0.810 s); words 3.627 to 4.174; then NO SILENCE, cut at the quietest slice, 4.315: that slice (0.01 s) is 21.0 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.226 s; file `audio/voice/cuts/D1.02.wav`
  - D1.03 (Donnie): cut 4.315 to 6.270 (1.955 s); words 4.386 to 6.280; then a silence of 0.120 s, cut at 6.270; file `audio/voice/cuts/D1.03.wav`
  - D1.04 (Vince): cut 6.270 to 8.820 (2.550 s); words 6.400 to 8.880; then a silence of 0.070 s, cut at 8.820; file `audio/voice/cuts/D1.04.wav`
  - D1.r01 (Sal): cut 8.820 to 10.070 (1.250 s); no words (a wordless sound); file `audio/voice/cuts/D1.r01.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -0.9 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 5 of 5 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - FAIL: each cut is placed in silence: 2 of 4 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: after D1.01, after D1.02; the shortest silence that was cut in is 0.000 s; a file that starts or ends on sound: D1.01, D1.02, D1.03
  - FAIL: no word is clipped: by the timing data every word of 5 of 5 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 77.3 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (D1.01, D1.02, D1.03)
  - PASS: the timing data covers the words that are said: 88 of 88 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 10.080 s: none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 5 of 5 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D1.01 0.18 s against 2.20 s; D1.02 0.13 s against 1.33 s; D1.03 0.08 s against 2.13 s; D1.04 0.10 s against 1.20 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 5 of 5 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-40.9 dB: 40 dB under the scene's peak) where the scene is not (D1.01 -2.3 dB against -2.3 dB; D1.02 -1.3 dB against -1.3 dB; D1.03 -0.9 dB against -0.9 dB; D1.04 -1.9 dB against -1.9 dB; D1.r01 -3.1 dB against -3.1 dB); files that do not: none
- Rows that failed a check: D1.01, D1.02, D1.03
- The files a row are 16-bit WAV at the scene's own rate, each with a 5 ms fade at both ends placed in the silence, kept under `audio/voice/cuts/` (they do not ship). `npm run sound -- ship` encodes each into the two sets the game loads (`audio/FORMAT.json`, key `game`)
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, cut again (Dec 2, 2026, 2:35:54 AM MT)

- Why: the lead's Decision B23: cut, then cut again at no cost (kit/addenda/004) before the scene's one remake is thought of
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece debt --recut "<why>"`
- Scene: `audio/voice/source/debt.take1.wav` (967724 bytes, sha256 396602632a7c1e07), 10.080 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): none
- Rows whose cut did not move: D1.01, D1.02, D1.03, D1.04, D1.r01
- The cuts as they are now (seconds in the scene): 
  - D1.01 (Donnie): cut 0.030 to 3.505 (3.475 s); words 0.240 to 3.211; then NO SILENCE, cut at the quietest slice, 3.505: that slice (0.01 s) is 31.9 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.427 s; file `audio/voice/cuts/D1.01.wav`
  - D1.02 (Vince): cut 3.505 to 4.315 (0.810 s); words 3.627 to 4.174; then NO SILENCE, cut at the quietest slice, 4.315: that slice (0.01 s) is 21.0 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.226 s; file `audio/voice/cuts/D1.02.wav`
  - D1.03 (Donnie): cut 4.315 to 6.270 (1.955 s); words 4.386 to 6.280; then a silence of 0.120 s, cut at 6.270; file `audio/voice/cuts/D1.03.wav`
  - D1.04 (Vince): cut 6.270 to 8.820 (2.550 s); words 6.400 to 8.880; then a silence of 0.070 s, cut at 8.820; file `audio/voice/cuts/D1.04.wav`
  - D1.r01 (Sal): cut 8.820 to 10.070 (1.250 s); no words (a wordless sound); file `audio/voice/cuts/D1.r01.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -0.9 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 5 of 5 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - FAIL: each cut is placed in silence: 2 of 4 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: after D1.01, after D1.02; the shortest silence that was cut in is 0.000 s; a file that starts or ends on sound: D1.01, D1.02, D1.03
  - FAIL: no word is clipped: by the timing data every word of 5 of 5 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 77.3 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (D1.01, D1.02, D1.03)
  - PASS: the timing data covers the words that are said: 88 of 88 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 10.080 s: none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 5 of 5 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D1.01 0.18 s against 2.20 s; D1.02 0.13 s against 1.33 s; D1.03 0.08 s against 2.13 s; D1.04 0.10 s against 1.20 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 5 of 5 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-40.9 dB: 40 dB under the scene's peak) where the scene is not (D1.01 -2.3 dB against -2.3 dB; D1.02 -1.3 dB against -1.3 dB; D1.03 -0.9 dB against -0.9 dB; D1.04 -1.9 dB against -1.9 dB; D1.r01 -3.1 dB against -3.1 dB); files that do not: none
- Rows that failed a check: D1.01, D1.02, D1.03
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Every join after the second cut (Dec 2, 2026, 2:40 AM MT; the lead's mail of 2:39 AM MT)

- No call was made and no credits were spent. MEASURED on `audio/voice/source/debt.take1.wav` (10.080 s) and its timing data. Silence is 40 dB under the scene's peak. The gap is from the end of the last letter of one row to the start of the first letter of the next by the timing data (punctuation not counted); "no number" where a row is a wordless sound or the tool gave none. The level is the quietest 0.01 s slice between the two rows' words, under the scene's peak.

| Join | Gap by the timing data | Quietest 0.01 s slice | Cut in silence |
| --- | --- | --- | --- |
| D1.01 to D1.02 | 0.427 s | 31.9 dB under | NO |
| D1.02 to D1.03 | 0.226 s | 21.0 dB under | NO |
| D1.03 to D1.04 | 0.160 s | 83.4 dB under | yes |
| D1.04 to D1.r01 | no number | 83.4 dB under | yes |

- Joins: 4; with no silence: 2.
- Rows that pass every check (2 of 5): D1.04, D1.r01.
- Rows that fail a check (3): D1.01, D1.02, D1.03.
- None of the scene's cuts ships: a scene that failed a machine check ships nothing. No remake of the scene is bought and the one-request-a-row road is not taken until the lead says (his mail of 2:39 AM MT); the numbers go to the manager first.
- Listening: UNKNOWN (nobody in the build can hear).

## Take 1, cut again (Dec 2, 2026, 3:55:27 AM MT)

- Why: kit/addenda/009, section 3 (the manager's call M22): cut by the scene's measured silences, found by the words heard; the take is not a failed take
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece debt --recut "<why>"`
- Scene: `audio/voice/source/debt.take1.wav` (967724 bytes, sha256 396602632a7c1e07), 10.080 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): 
  - D1.01: 0.030 to 3.505 before; 0.030 to 3.075 now (its words run 0.240 to 3.211 by the timing data)
  - D1.02: 3.505 to 4.315 before; 3.160 to 4.000 now (its words run 3.627 to 4.174 by the timing data)
  - D1.03: 4.315 to 6.270 before; 4.050 to 6.225 now (its words run 4.386 to 6.280 by the timing data)
  - D1.04: 6.270 to 8.820 before; 6.270 to 8.740 now (its words run 6.400 to 8.880 by the timing data)
  - D1.r01: 8.820 to 10.070 before; 8.810 to 10.070 now
- Rows whose cut did not move: none
- The cuts as they are now (seconds in the scene): 
  - D1.01 (Donnie): cut 0.030 to 3.075 (3.045 s); words 0.240 to 3.211; then a silence of 0.230 s, cut at 3.075; file `audio/voice/cuts/D1.01.wav`
  - D1.02 (Vince): cut 3.160 to 4.000 (0.840 s); words 3.627 to 4.174; then a silence of 0.160 s, cut at 4.000; file `audio/voice/cuts/D1.02.wav`
  - D1.03 (Donnie): cut 4.050 to 6.225 (2.175 s); words 4.386 to 6.280; then a silence of 0.150 s, cut at 6.225; file `audio/voice/cuts/D1.03.wav`
  - D1.04 (Vince): cut 6.270 to 8.740 (2.470 s); words 6.400 to 8.880; then a silence of 0.200 s, cut at 8.740; file `audio/voice/cuts/D1.04.wav`
  - D1.r01 (Sal): cut 8.810 to 10.070 (1.260 s); no words (a wordless sound); file `audio/voice/cuts/D1.r01.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -0.9 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 5 of 5 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 4 of 4 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.150 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: kit/addenda/009, section 3: every cut starts and ends in measured silence and what the cuts leave out is silence; the words heard in each cut file decide the rest, and the service's letters no longer pass or fail a cut. by the timing data every word of 5 of 5 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 67.1 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 88 of 88 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 10.080 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 5 of 5 rows (another voice named: none)
  - PASS: each boundary lies in a measured silence found by the words heard: 4 of 4 boundaries lie in a measured silence between the last heard word of one row and the first heard word of the next (no measured silence there, a fault of the scene: none); placed without proof by words, both rows to listen to first: none
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: A FLAG, it fails nothing by itself (kit/addenda/009, section 4): the words heard in each cut file say whether a direction is spoken; before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D1.01 0.18 s against 2.20 s; D1.02 0.44 s against 1.33 s; D1.03 0.31 s against 2.13 s; D1.04 0.10 s against 1.20 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 5 of 5 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-40.9 dB: 40 dB under the scene's peak) where the scene is not (D1.01 -2.6 dB against -2.6 dB; D1.02 -2.3 dB against -2.3 dB; D1.03 -0.9 dB against -0.9 dB; D1.04 -1.9 dB against -1.9 dB; D1.r01 -3.1 dB against -3.1 dB); files that do not: none
  - PASS: the words heard in each cut file are the row's own words (speech-to-text, two hearings): STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en); the scene's words were placed by small.en, which heard 21 of the rows' 21 words in order. 5 of 5 cut files are heard as their row's words (or, a wordless row, with no word of a row beside it). A fault by both hearings: none. Not failed, to listen to first: none.
- Rows that failed a check: none
- How the cuts were placed: by the scene's measured silences, found by the words small.en heard on the scene (`kit/addenda/009`, section 3, M22). The scene as heard (STATED by a tool): "Vince, about that 40 I owe you. 60. 60, right. I'm working on it. I know. I'm watching you lose it."
  - after D1.01: the last measured silence before the next row's first word; silence 2.960 to 3.190
  - after D1.02: the last measured silence before the next row's first word; silence 3.920 to 4.080
  - after D1.03: the last measured silence before the next row's first word; silence 6.150 to 6.300
  - after D1.04: the first measured silence after the last word of the row before (the next row opens with a wordless sound); silence 8.640 to 8.840
- Wrong words by a speech-to-text check (`kit/addenda/009`, section 5, M24; faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en; a tool's word, not a hearing): no fault; to listen to first: none
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)
