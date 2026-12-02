# talk.bottle: The good bottle

- Piece: `script/review_set.json`, `bottle`: 4 rows (D1.79, D1.80, D1.81, D1.82), 277 characters, voiced as one scene (`kit/11-TALK.md`, section 7)
- Voices: Sal `KYrdQDcRTyzpYpK3dMOX` (Sal - VR Poker); Vince `C9irrDLknTy8Zt3d9QPK` (Vince - VR Poker)

## Take 1 (Dec 2, 2026, 12:16:24 AM MT)

- Why this call: take 1 of 1
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (eQiVGuz8BsMT0evMnCIi, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - D1.79 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[grand, the generous host] This is the good bottle. I save it for company."
  - D1.80 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[flat, not bothering to lower it] It's the cheap stuff. You pour it into the good bottle."
  - D1.81 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[pleased with himself, low] And company never knows."
  - D1.82 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[quick, hushed, covering his tracks] New guy didn't hear that."
- Credits: planned 277, charged 122 by the API's character-cost header; running total 210 of 25000. The account read 100227 before and 100227 after (a drop of 0). That is 0.440 credits a character; the stated price is 1
- Answer headers kept: date: Wed, 02 Dec 2026 07:16:17 GMT; request-id: UeZCEEGKf2UzrCuL9gOq; history-item-id: eQiVGuz8BsMT0evMnCIi; character-cost: 122; content-type: application/json; content-length: 1485724
- Scene kept: `audio/voice/source/bottle.take1.wav` (1105964 bytes, sha256 e8f1a665eb61e680); raw 16-bit PCM at 48000 Hz, read as 1 channel: 11.520 s that way, and the timing data's last moment is at 11.440 s (as two channels it would be 5.760 s); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/bottle.take1.json`
- Measured: 11.520 s, 48000 Hz, 1 channel; loudest sample -1.5 dB; true peak -1.4 dB; loudness -19.9 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - D1.79 (Sal): cut 0.040 to 3.500 (3.460 s); words 0.160 to 3.467; then a silence of 0.440 s, cut at 3.600; file `public/audio/voice/D1.79.wav`
  - D1.80 (Vince): cut 3.790 to 7.480 (3.690 s); words 3.760 to 7.606; then a silence of 0.190 s, cut at 7.595; file `public/audio/voice/D1.80.wav`
  - D1.81 (Sal): cut 7.660 to 9.950 (2.290 s); words 7.680 to 9.720; then a silence of 0.420 s, cut at 10.040; file `public/audio/voice/D1.81.wav`
  - D1.82 (Sal): cut 10.220 to 11.410 (1.190 s); words 10.240 to 11.440; file `public/audio/voice/D1.82.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.5 dB (must be above -30 dB)
  - PASS: every row has its own file with sound in it: 4 of 4 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 3 of 3 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.190 s; a file that starts or ends on sound: none
  - FAIL: no word is clipped: by the timing data every spoken character of 2 of 4 rows lies inside the row's own cut (a word outside its cut: D1.80, D1.82), and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 125 of 125 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 11.520 s: none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 4 of 4 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D1.79 0.09 s against 1.73 s; D1.80 0.00 s against 2.20 s; D1.81 0.00 s against 1.80 s; D1.82 0.00 s against 2.40 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
- Rows that failed a check: none
- The files a row are 16-bit WAV at the scene's own rate, each with a 5 ms fade at both ends placed in the silence. The format the game loads is chosen by measurement later, and each file is made again from the same cut then
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, cut again (Dec 2, 2026, 12:25:04 AM MT)

- Why: The manager's call M10 (kit/addenda/004-voice-cuts.md). The check 'no word is clipped' failed on D1.80 and D1.82 of take 1: the cuts were placed in silence by level, and by the timing data the words of the two rows ran outside them. A fault of the cut, not of the scene: nothing is missing from the scene. Each row is cut again from the kept scene so that its cut holds its words by the timing data as well as its sound by level, the wider of the two, and stops short of the spoken characters of the rows beside it. No remake was bought.
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece bottle --recut "<why>"`
- Scene: `audio/voice/source/bottle.take1.wav` (1105964 bytes, sha256 e8f1a665eb61e680), 11.520 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): 
  - D1.80: 3.790 to 7.480 before; 3.760 to 7.606 now (its words run 3.760 to 7.606 by the timing data)
  - D1.82: 10.220 to 11.410 before; 10.220 to 11.440 now (its words run 10.240 to 11.440 by the timing data)
- Rows whose cut did not move: D1.79, D1.81
- The cuts as they are now (seconds in the scene): 
  - D1.79 (Sal): cut 0.040 to 3.500 (3.460 s); words 0.160 to 3.467; then a silence of 0.440 s, cut at 3.610; file `public/audio/voice/D1.79.wav`
  - D1.80 (Vince): cut 3.760 to 7.606 (3.846 s); words 3.760 to 7.606; then a silence of 0.190 s, cut at 7.645; file `public/audio/voice/D1.80.wav`
  - D1.81 (Sal): cut 7.660 to 9.950 (2.290 s); words 7.680 to 9.720; then a silence of 0.420 s, cut at 10.040; file `public/audio/voice/D1.81.wav`
  - D1.82 (Sal): cut 10.220 to 11.440 (1.220 s); words 10.240 to 11.440; file `public/audio/voice/D1.82.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.5 dB (must be above -30 dB)
  - PASS: every row has its own file with sound in it: 4 of 4 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 3 of 3 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.190 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every spoken character of 4 of 4 rows lies inside the row's own cut, from the start of its first word to the end of its last (a spoken character more than 0.02 s outside its cut: none); each cut is the wider of the two measures, sound by level and words by the timing data, and stops short of the spoken characters of the rows beside it (rows whose spoken characters touch the next row's, so that the boundary was placed another way: none); the loudest sound the cuts leave out is 47.5 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 125 of 125 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 11.520 s: none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 4 of 4 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D1.79 0.09 s against 1.73 s; D1.80 0.00 s against 2.20 s; D1.81 0.00 s against 1.80 s; D1.82 0.00 s against 2.40 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
- Rows that failed a check: none
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, cut again (Dec 2, 2026, 1:00:48 AM MT)

- Why: The files of the cuts were written wrong, not cut wrong: with ffmpeg's -ss after -i the 5 ms fade-out counted in the scene's time, so every row after a scene's first was written silent (MEASURED on origin/main at 31d62dd: D1.81, D1.82, D1.12, D1.r03, D1.13, D1.14 at -91 dB; D1.80 at -20.4 dB). The cut times do not move. Fixed in pipeline/sound/sound.mjs; each written file is now read back and checked
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece bottle --recut "<why>"`
- Scene: `audio/voice/source/bottle.take1.wav` (1105964 bytes, sha256 e8f1a665eb61e680), 11.520 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): none
- Rows whose cut did not move: D1.79, D1.80, D1.81, D1.82
- The cuts as they are now (seconds in the scene): 
  - D1.79 (Sal): cut 0.040 to 3.500 (3.460 s); words 0.160 to 3.467; then a silence of 0.440 s, cut at 3.570; file `audio/voice/cuts/D1.79.wav`
  - D1.80 (Vince): cut 3.760 to 7.606 (3.846 s); words 3.760 to 7.606; then a silence of 0.190 s, cut at 7.645; file `audio/voice/cuts/D1.80.wav`
  - D1.81 (Sal): cut 7.660 to 9.950 (2.290 s); words 7.680 to 9.720; then a silence of 0.420 s, cut at 10.040; file `audio/voice/cuts/D1.81.wav`
  - D1.82 (Sal): cut 10.220 to 11.440 (1.220 s); words 10.240 to 11.440; file `audio/voice/cuts/D1.82.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.5 dB (must be above -30 dB)
  - PASS: every row has its own file with sound in it: 4 of 4 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 3 of 3 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.190 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 4 of 4 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 47.5 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 125 of 125 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 11.520 s: none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 4 of 4 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D1.79 0.09 s against 1.73 s; D1.80 0.00 s against 2.20 s; D1.81 0.00 s against 1.80 s; D1.82 0.00 s against 2.40 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 4 of 4 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch (D1.79 -1.5 dB against -1.5 dB; D1.80 -1.5 dB against -1.5 dB; D1.81 -5.5 dB against -5.5 dB; D1.82 -4.0 dB against -4.0 dB); files that do not: none
- Rows that failed a check: none
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, cut again (Dec 2, 2026, 1:03:58 AM MT)

- Why: The ninth check now also fails a written file whose loudest sample is under the silence line of kit/12-SOUND.md, section 6, where its stretch of the scene is not (the lead, Dec 2, 2026, 1:04 AM MT). No cut moves
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece bottle --recut "<why>"`
- Scene: `audio/voice/source/bottle.take1.wav` (1105964 bytes, sha256 e8f1a665eb61e680), 11.520 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): none
- Rows whose cut did not move: D1.79, D1.80, D1.81, D1.82
- The cuts as they are now (seconds in the scene): 
  - D1.79 (Sal): cut 0.040 to 3.500 (3.460 s); words 0.160 to 3.467; then a silence of 0.440 s, cut at 3.570; file `audio/voice/cuts/D1.79.wav`
  - D1.80 (Vince): cut 3.760 to 7.606 (3.846 s); words 3.760 to 7.606; then a silence of 0.190 s, cut at 7.645; file `audio/voice/cuts/D1.80.wav`
  - D1.81 (Sal): cut 7.660 to 9.950 (2.290 s); words 7.680 to 9.720; then a silence of 0.420 s, cut at 10.040; file `audio/voice/cuts/D1.81.wav`
  - D1.82 (Sal): cut 10.220 to 11.440 (1.220 s); words 10.240 to 11.440; file `audio/voice/cuts/D1.82.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.5 dB (must be above -30 dB)
  - PASS: every row has its own file with sound in it: 4 of 4 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 3 of 3 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.190 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 4 of 4 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 47.5 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 125 of 125 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 11.520 s: none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 4 of 4 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D1.79 0.09 s against 1.73 s; D1.80 0.00 s against 2.20 s; D1.81 0.00 s against 1.80 s; D1.82 0.00 s against 2.40 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 4 of 4 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.5 dB: 40 dB under the scene's peak) where the scene is not (D1.79 -1.5 dB against -1.5 dB; D1.80 -1.5 dB against -1.5 dB; D1.81 -5.5 dB against -5.5 dB; D1.82 -4.0 dB against -4.0 dB); files that do not: none
- Rows that failed a check: none
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)
