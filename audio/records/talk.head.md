# talk.head: Touching Sal's head

- Piece: `script/review_set.json`, `head`: 4 rows (C14.01, C14.02, C14.03, C14.04), 182 characters, voiced as one scene (`kit/11-TALK.md`, section 7)
- Voices: Sal `KYrdQDcRTyzpYpK3dMOX` (Sal - VR Poker); Donnie `WnFy9dfFzwMz87nythQR` (Donnie - VR Poker); Vince `C9irrDLknTy8Zt3d9QPK` (Vince - VR Poker)

## Take 1 (Dec 2, 2026, 2:30:56 AM MT)

- Why this call: take 1 of 1
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (iFRo9fzWGsKzEuqZdvcC, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - C14.01 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[very quiet, very slow] Kid — your friend touched the head."
  - C14.02 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[horrified whisper] [inhales sharply] Nobody touches the head, pal!"
  - C14.03 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[flat, quiet] Lou touched the head."
  - C14.04 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[low, final] Florida."
- Credits: planned 81, charged 80 by the API's character-cost header; running total 7619 of 25000. The account read 93740 before and 93740 after (a drop of 0). That is 0.440 credits a character; the stated price is 1
- Answer headers kept: date: Wed, 02 Dec 2026 09:30:50 GMT; request-id: VUe1HJVTuwV586O3Y8tP; history-item-id: iFRo9fzWGsKzEuqZdvcC; character-cost: 80; content-type: application/json; content-length: 1287395
- Scene kept: `audio/voice/source/head.take1.wav` (960044 bytes, sha256 148b5d2c40aa7c3d); raw 16-bit PCM at 48000 Hz, read as 1 channel: 10.000 s that way, and the timing data's last moment is at 10.080 s (as two channels it would be 5.000 s); channel ratio 1.02 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/head.take1.json`
- Measured: 10.000 s, 48000 Hz, 1 channel; loudest sample -1.3 dB; true peak -1.3 dB; loudness -20.4 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - C14.01 (Sal): cut 0.150 to 3.865 (3.715 s); words 0.240 to 3.240; then a silence of 0.110 s, cut at 3.865; file `audio/voice/cuts/C14.01.wav`
  - C14.02 (Donnie): cut 3.890 to 6.970 (3.080 s); words 4.960 to 7.000; then a silence of 0.080 s, cut at 6.970; file `audio/voice/cuts/C14.02.wav`
  - C14.03 (Vince): cut 6.970 to 8.615 (1.645 s); words 7.120 to 8.800; then a silence of 0.450 s, cut at 8.615; file `audio/voice/cuts/C14.03.wav`
  - C14.04 (Sal): cut 8.810 to 10.000 (1.190 s); words 9.520 to 10.080; file `audio/voice/cuts/C14.04.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.3 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 4 of 4 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 3 of 3 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.080 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 4 of 4 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 50.5 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - FAIL: the timing data covers the words that are said: 80 of 80 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 10.000 s: C14.04; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 4 of 4 rows (another voice named: none)
  - FAIL: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): C14.01 0.06 s against 1.53 s; C14.02 0.00 s against 1.27 s; C14.03 0.14 s against 0.87 s; C14.04 0.68 s against 0.80 s; read aloud by this measure: C14.04; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 4 of 4 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.3 dB: 40 dB under the scene's peak) where the scene is not (C14.01 -6.9 dB against -6.9 dB; C14.02 -1.3 dB against -1.3 dB; C14.03 -2.9 dB against -2.9 dB; C14.04 -6.4 dB against -6.4 dB); files that do not: none
- Rows that failed a check: C14.04
- The files a row are 16-bit WAV at the scene's own rate, each with a 5 ms fade at both ends placed in the silence, kept under `audio/voice/cuts/` (they do not ship). `npm run sound -- ship` encodes each into the two sets the game loads (`audio/FORMAT.json`, key `game`)
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, cut again (Dec 2, 2026, 2:36:03 AM MT)

- Why: the lead's Decision B23: cut, then cut again at no cost (kit/addenda/004) before the scene's one remake is thought of
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece head --recut "<why>"`
- Scene: `audio/voice/source/head.take1.wav` (960044 bytes, sha256 148b5d2c40aa7c3d), 10.000 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): none
- Rows whose cut did not move: C14.01, C14.02, C14.03, C14.04
- The cuts as they are now (seconds in the scene): 
  - C14.01 (Sal): cut 0.150 to 3.865 (3.715 s); words 0.240 to 3.240; then a silence of 0.110 s, cut at 3.865; file `audio/voice/cuts/C14.01.wav`
  - C14.02 (Donnie): cut 3.890 to 6.970 (3.080 s); words 4.960 to 7.000; then a silence of 0.080 s, cut at 6.970; file `audio/voice/cuts/C14.02.wav`
  - C14.03 (Vince): cut 6.970 to 8.615 (1.645 s); words 7.120 to 8.800; then a silence of 0.450 s, cut at 8.615; file `audio/voice/cuts/C14.03.wav`
  - C14.04 (Sal): cut 8.810 to 10.000 (1.190 s); words 9.520 to 10.080; file `audio/voice/cuts/C14.04.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.3 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 4 of 4 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 3 of 3 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.080 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 4 of 4 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 50.5 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - FAIL: the timing data covers the words that are said: 80 of 80 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 10.000 s: C14.04; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 4 of 4 rows (another voice named: none)
  - FAIL: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): C14.01 0.06 s against 1.53 s; C14.02 0.00 s against 1.27 s; C14.03 0.14 s against 0.87 s; C14.04 0.68 s against 0.80 s; read aloud by this measure: C14.04; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 4 of 4 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.3 dB: 40 dB under the scene's peak) where the scene is not (C14.01 -6.9 dB against -6.9 dB; C14.02 -1.3 dB against -1.3 dB; C14.03 -2.9 dB against -2.9 dB; C14.04 -6.4 dB against -6.4 dB); files that do not: none
- Rows that failed a check: C14.04
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Every join after the second cut (Dec 2, 2026, 2:40 AM MT; the lead's mail of 2:39 AM MT)

- No call was made and no credits were spent. MEASURED on `audio/voice/source/head.take1.wav` (10.000 s) and its timing data. Silence is 40 dB under the scene's peak. The gap is from the end of the last letter of one row to the start of the first letter of the next by the timing data (punctuation not counted); "no number" where a row is a wordless sound or the tool gave none. The level is the quietest 0.01 s slice between the two rows' words, under the scene's peak.

| Join | Gap by the timing data | Quietest 0.01 s slice | Cut in silence |
| --- | --- | --- | --- |
| C14.01 to C14.02 | 1.760 s | 83.0 dB under | yes |
| C14.02 to C14.03 | 0.160 s | 59.5 dB under | yes |
| C14.03 to C14.04 | 1.280 s | 83.0 dB under | yes |

- Joins: 3; with no silence: 0.
- Rows that pass every check (3 of 4): C14.01, C14.02, C14.03.
- Rows that fail a check (1): C14.04.
- None of the scene's cuts ships: a scene that failed a machine check ships nothing. No remake of the scene is bought and the one-request-a-row road is not taken until the lead says (his mail of 2:39 AM MT); the numbers go to the manager first.
- Listening: UNKNOWN (nobody in the build can hear).

## `head.take1.wav` checked again with no call (Dec 2, 2026, 2:59:30 AM MT)

- Why: Decision B30 (the lead, Dec 2, 2026, 2:50 AM MT): the check 'the timing data covers the words that are said' reads letters and digits only, as Decision B11 and kit/addenda/004, section 4, do for 'no word is clipped'; a punctuation mark timed past the end of the take is no failure
- The ledger's row said the checks were not passed (no bracketed direction is spoken aloud, as far as timing can tell + the timing data covers the words that are said); they are now NOT PASSED (no bracketed direction is spoken aloud, as far as timing can tell). No call was made and no credits were spent. The kept take and its kept timing data were measured again as the checks stand now: `npm run sound -- recheck "<why>"`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.3 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 4 of 4 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 3 of 3 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.080 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 4 of 4 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 50.5 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 80 of 80 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 10.000 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): C14.04; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 4 of 4 rows (another voice named: none)
  - FAIL: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): C14.01 0.06 s against 1.53 s; C14.02 0.00 s against 1.27 s; C14.03 0.14 s against 0.87 s; C14.04 0.68 s against 0.80 s; read aloud by this measure: C14.04; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 4 of 4 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.3 dB: 40 dB under the scene's peak) where the scene is not (C14.01 -6.9 dB against -6.9 dB; C14.02 -1.3 dB against -1.3 dB; C14.03 -2.9 dB against -2.9 dB; C14.04 -6.4 dB against -6.4 dB); files that do not: none
- Rows that failed a check: C14.04
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, cut again (Dec 2, 2026, 3:58:04 AM MT)

- Why: kit/addenda/009, section 3 (the manager's call M22): cut by the scene's measured silences, found by the words heard; the take is not a failed take
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece head --recut "<why>"`
- Scene: `audio/voice/source/head.take1.wav` (960044 bytes, sha256 148b5d2c40aa7c3d), 10.000 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): 
  - C14.01: 0.150 to 3.865 before; 0.150 to 3.175 now (its words run 0.240 to 3.240 by the timing data)
  - C14.02: 3.890 to 6.970 before; 3.260 to 6.730 now (its words run 4.960 to 7.000 by the timing data)
  - C14.03: 6.970 to 8.615 before; 6.950 to 8.510 now (its words run 7.120 to 8.800 by the timing data)
  - C14.04: 8.810 to 10.000 before; 8.810 to 9.920 now (its words run 9.520 to 10.080 by the timing data)
- Rows whose cut did not move: none
- The cuts as they are now (seconds in the scene): 
  - C14.01 (Sal): cut 0.150 to 3.175 (3.025 s); words 0.240 to 3.240; then a silence of 0.230 s, cut at 3.175; file `audio/voice/cuts/C14.01.wav`
  - C14.02 (Donnie): cut 3.260 to 6.730 (3.470 s); words 4.960 to 7.000; then a silence of 0.370 s, cut at 6.795; file `audio/voice/cuts/C14.02.wav`
  - C14.03 (Vince): cut 6.950 to 8.510 (1.560 s); words 7.120 to 8.800; then a silence of 0.450 s, cut at 8.615; file `audio/voice/cuts/C14.03.wav`
  - C14.04 (Sal): cut 8.810 to 9.920 (1.110 s); words 9.520 to 10.080; file `audio/voice/cuts/C14.04.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.3 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 4 of 4 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 3 of 3 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.230 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: kit/addenda/009, section 3: every cut starts and ends in measured silence and what the cuts leave out is silence; the words heard in each cut file decide the rest, and the service's letters no longer pass or fail a cut. by the timing data every word of 4 of 4 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 55.2 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 80 of 80 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 10.000 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): C14.04; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 4 of 4 rows (another voice named: none)
  - PASS: each boundary lies in a measured silence found by the words heard: 3 of 3 boundaries lie in a measured silence between the last heard word of one row and the first heard word of the next (no measured silence there, a fault of the scene: none); placed without proof by words, both rows to listen to first: none
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: A FLAG, it fails nothing by itself (kit/addenda/009, section 4): the words heard in each cut file say whether a direction is spoken; before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): C14.01 0.06 s against 1.53 s; C14.02 0.63 s against 1.27 s; C14.03 0.14 s against 0.87 s; C14.04 0.68 s against 0.80 s; read aloud by this measure: C14.04; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 4 of 4 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.3 dB: 40 dB under the scene's peak) where the scene is not (C14.01 -8.7 dB against -8.7 dB; C14.02 -1.3 dB against -1.3 dB; C14.03 -2.9 dB against -2.9 dB; C14.04 -6.4 dB against -6.4 dB); files that do not: none
  - PASS: the words heard in each cut file are the row's own words (speech-to-text, two hearings): STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en); the scene's words were placed by small.en, which heard 16 of the rows' 16 words in order. 4 of 4 cut files are heard as their row's words (or, a wordless row, with no word of a row beside it). A fault by both hearings: none. Not failed, to listen to first: none.
- Rows that failed a check: none
- How the cuts were placed: by the scene's measured silences, found by the words small.en heard on the scene (`kit/addenda/009`, section 3, M22). The scene as heard (STATED by a tool): "Kid, your friend touched the head. Nobody touches the head, pal! Lou touched the head. Florida."
  - after C14.01: the first measured silence after the last word of the row before (the next row opens with a wordless sound); silence 3.060 to 3.290
  - after C14.02: the last measured silence before the next row's first word; silence 6.610 to 6.980
  - after C14.03: the last measured silence before the next row's first word; silence 8.390 to 8.840
- Wrong words by a speech-to-text check (`kit/addenda/009`, section 5, M24; faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en; a tool's word, not a hearing): no fault; to listen to first: none
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)
