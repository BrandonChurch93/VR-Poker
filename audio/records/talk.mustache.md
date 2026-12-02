# talk.mustache: The mustache

- Piece: `script/review_set.json`, `mustache`: 5 rows (D1.11, D1.12, D1.r03, D1.13, D1.14), 257 characters, voiced as one scene (`kit/11-TALK.md`, section 7)
- Voices: Donnie `WnFy9dfFzwMz87nythQR` (Donnie - VR Poker); Vince `C9irrDLknTy8Zt3d9QPK` (Vince - VR Poker); Sal `KYrdQDcRTyzpYpK3dMOX` (Sal - VR Poker)

## Take 1 (Dec 2, 2026, 12:29:23 AM MT)

- Why this call: retry of take 1 of 1: The first call was refused before any sound was made: HTTP 400, input_text_empty, the cue D1.r03 was sent as a bracketed tag alone; charged 0. The cue is now followed by an ellipsis; no word is added.
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (3ElR9mceHNQpmgbKss7y, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - D1.11 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[fishing for a yes] Be honest, the mustache — it's working, right?"
  - D1.12 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[flat, a plain report] It looks like it's trying to leave."
  - D1.r03 (Sal, `KYrdQDcRTyzpYpK3dMOX`, cue): "[a real laugh, three or four beats] ..."
  - D1.13 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[wounded, voice jumps up] It took me eight months!"
  - D1.14 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[still laughing] [laughing] Take eight more."
- Credits: planned 114, charged 113 by the API's character-cost header; running total 323 of 25000. The account read 100105 before and 100105 after (a drop of 0). That is 0.440 credits a character; the stated price is 1
- Answer headers kept: date: Wed, 02 Dec 2026 07:29:16 GMT; request-id: jHaCU3fS7rifLltTfJLh; history-item-id: 3ElR9mceHNQpmgbKss7y; character-cost: 113; content-type: application/json; content-length: 1781971
- Scene kept: `audio/voice/source/mustache.take1.wav` (1328684 bytes, sha256 e79d9b245b0f8531); raw 16-bit PCM at 48000 Hz, read as 1 channel: 13.840 s that way, and the timing data's last moment is at 13.600 s (as two channels it would be 6.920 s); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/mustache.take1.json`
- Measured: 13.840 s, 48000 Hz, 1 channel; loudest sample -1.4 dB; true peak -1.3 dB; loudness -19.8 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - D1.11 (Donnie): cut 0.160 to 3.520 (3.360 s); words 0.320 to 3.520; then a silence of 0.120 s, cut at 3.530; file `public/audio/voice/D1.11.wav`
  - D1.12 (Vince): cut 3.530 to 5.925 (2.395 s); words 3.600 to 5.920; then NO SILENCE, cut at the quietest slice, 5.925; file `public/audio/voice/D1.12.wav`
  - D1.r03 (Sal): cut 5.925 to 8.120 (2.195 s); no words (a wordless sound); then a silence of 0.140 s, cut at 8.290; file `public/audio/voice/D1.r03.wav`
  - D1.13 (Donnie): cut 8.330 to 10.515 (2.185 s); words 8.400 to 10.347; then a silence of 0.170 s, cut at 10.515; file `public/audio/voice/D1.13.wav`
  - D1.14 (Sal): cut 10.570 to 13.840 (3.270 s); words 12.400 to 13.600; file `public/audio/voice/D1.14.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.4 dB (must be above -30 dB)
  - PASS: every row has its own file with sound in it: 5 of 5 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - FAIL: each cut is placed in silence: 3 of 4 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: after D1.12; the shortest silence that was cut in is 0.000 s; a file that starts or ends on sound: D1.12, D1.r03
  - FAIL: no word is clipped: by the timing data every spoken character of 5 of 5 rows lies inside the row's own cut, from the start of its first word to the end of its last (a spoken character more than 0.02 s outside its cut: none); each cut is the wider of the two measures, sound by level and words by the timing data, and stops short of the spoken characters of the rows beside it (rows whose spoken characters touch the next row's, so that the boundary was placed another way: none); the loudest sound the cuts leave out is 62.9 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (D1.12, D1.r03)
  - PASS: the timing data covers the words that are said: 102 of 102 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 13.840 s: none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 5 of 5 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D1.11 0.13 s against 1.27 s; D1.12 0.06 s against 1.47 s; D1.13 0.04 s against 1.67 s; D1.14 0.92 s against 1.07 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): D1.14. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
- Rows that failed a check: D1.12, D1.r03
- The files a row are 16-bit WAV at the scene's own rate, each with a 5 ms fade at both ends placed in the silence. The format the game loads is chosen by measurement later, and each file is made again from the same cut then
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, cut again (Dec 2, 2026, 12:31:52 AM MT)

- Why: The first cut failed two machine checks (each cut is placed in silence; no word is clipped): the boundary after D1.12 was put at 5.925 s, where the timing data ends that row's full stop and the laugh begins, although the scene is silent from 5.58 to 5.85 s. The timing data hands the silence after a word to its punctuation, so punctuation marks are no longer counted as spoken characters when a boundary is placed (addendum 004). No call, no charge.
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece mustache --recut "<why>"`
- Scene: `audio/voice/source/mustache.take1.wav` (1328684 bytes, sha256 e79d9b245b0f8531), 13.840 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): 
  - D1.11: 0.160 to 3.520 before; 0.160 to 3.365 now (its words run 0.320 to 3.520 by the timing data)
  - D1.12: 3.530 to 5.925 before; 3.510 to 5.725 now (its words run 3.600 to 5.920 by the timing data)
  - D1.r03: 5.925 to 8.120 before; 5.840 to 8.120 now
- Rows whose cut did not move: D1.13, D1.14
- The cuts as they are now (seconds in the scene): 
  - D1.11 (Donnie): cut 0.160 to 3.365 (3.205 s); words 0.320 to 3.520; then a silence of 0.350 s, cut at 3.365; file `public/audio/voice/D1.11.wav`
  - D1.12 (Vince): cut 3.510 to 5.725 (2.215 s); words 3.600 to 5.920; then a silence of 0.290 s, cut at 5.725; file `public/audio/voice/D1.12.wav`
  - D1.r03 (Sal): cut 5.840 to 8.120 (2.280 s); no words (a wordless sound); then a silence of 0.140 s, cut at 8.290; file `public/audio/voice/D1.r03.wav`
  - D1.13 (Donnie): cut 8.330 to 10.515 (2.185 s); words 8.400 to 10.347; then a silence of 0.170 s, cut at 10.515; file `public/audio/voice/D1.13.wav`
  - D1.14 (Sal): cut 10.570 to 13.840 (3.270 s); words 12.400 to 13.600; file `public/audio/voice/D1.14.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.4 dB (must be above -30 dB)
  - PASS: every row has its own file with sound in it: 5 of 5 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 4 of 4 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.140 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 5 of 5 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 58.0 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 102 of 102 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 13.840 s: none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 5 of 5 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D1.11 0.13 s against 1.27 s; D1.12 0.06 s against 1.47 s; D1.13 0.04 s against 1.67 s; D1.14 0.92 s against 1.07 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): D1.14. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
- Rows that failed a check: none
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, cut again (Dec 2, 2026, 1:00:50 AM MT)

- Why: The files of the cuts were written wrong, not cut wrong: with ffmpeg's -ss after -i the 5 ms fade-out counted in the scene's time, so every row after a scene's first was written silent (MEASURED on origin/main at 31d62dd: D1.81, D1.82, D1.12, D1.r03, D1.13, D1.14 at -91 dB; D1.80 at -20.4 dB). The cut times do not move. Fixed in pipeline/sound/sound.mjs; each written file is now read back and checked
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece mustache --recut "<why>"`
- Scene: `audio/voice/source/mustache.take1.wav` (1328684 bytes, sha256 e79d9b245b0f8531), 13.840 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): none
- Rows whose cut did not move: D1.11, D1.12, D1.r03, D1.13, D1.14
- The cuts as they are now (seconds in the scene): 
  - D1.11 (Donnie): cut 0.160 to 3.365 (3.205 s); words 0.320 to 3.520; then a silence of 0.350 s, cut at 3.365; file `audio/voice/cuts/D1.11.wav`
  - D1.12 (Vince): cut 3.510 to 5.725 (2.215 s); words 3.600 to 5.920; then a silence of 0.290 s, cut at 5.725; file `audio/voice/cuts/D1.12.wav`
  - D1.r03 (Sal): cut 5.840 to 8.120 (2.280 s); no words (a wordless sound); then a silence of 0.140 s, cut at 8.290; file `audio/voice/cuts/D1.r03.wav`
  - D1.13 (Donnie): cut 8.330 to 10.515 (2.185 s); words 8.400 to 10.347; then a silence of 0.170 s, cut at 10.515; file `audio/voice/cuts/D1.13.wav`
  - D1.14 (Sal): cut 10.570 to 13.840 (3.270 s); words 12.400 to 13.600; file `audio/voice/cuts/D1.14.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.4 dB (must be above -30 dB)
  - PASS: every row has its own file with sound in it: 5 of 5 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 4 of 4 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.140 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 5 of 5 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 58.0 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 102 of 102 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 13.840 s: none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 5 of 5 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D1.11 0.13 s against 1.27 s; D1.12 0.06 s against 1.47 s; D1.13 0.04 s against 1.67 s; D1.14 0.92 s against 1.07 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): D1.14. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 5 of 5 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch (D1.11 -3.0 dB against -3.0 dB; D1.12 -4.1 dB against -4.1 dB; D1.r03 -3.6 dB against -3.6 dB; D1.13 -2.1 dB against -2.1 dB; D1.14 -1.4 dB against -1.4 dB); files that do not: none
- Rows that failed a check: none
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, cut again (Dec 2, 2026, 1:04:00 AM MT)

- Why: The ninth check now also fails a written file whose loudest sample is under the silence line of kit/12-SOUND.md, section 6, where its stretch of the scene is not (the lead, Dec 2, 2026, 1:04 AM MT). No cut moves
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece mustache --recut "<why>"`
- Scene: `audio/voice/source/mustache.take1.wav` (1328684 bytes, sha256 e79d9b245b0f8531), 13.840 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): none
- Rows whose cut did not move: D1.11, D1.12, D1.r03, D1.13, D1.14
- The cuts as they are now (seconds in the scene): 
  - D1.11 (Donnie): cut 0.160 to 3.365 (3.205 s); words 0.320 to 3.520; then a silence of 0.350 s, cut at 3.365; file `audio/voice/cuts/D1.11.wav`
  - D1.12 (Vince): cut 3.510 to 5.725 (2.215 s); words 3.600 to 5.920; then a silence of 0.290 s, cut at 5.725; file `audio/voice/cuts/D1.12.wav`
  - D1.r03 (Sal): cut 5.840 to 8.120 (2.280 s); no words (a wordless sound); then a silence of 0.140 s, cut at 8.290; file `audio/voice/cuts/D1.r03.wav`
  - D1.13 (Donnie): cut 8.330 to 10.515 (2.185 s); words 8.400 to 10.347; then a silence of 0.170 s, cut at 10.515; file `audio/voice/cuts/D1.13.wav`
  - D1.14 (Sal): cut 10.570 to 13.840 (3.270 s); words 12.400 to 13.600; file `audio/voice/cuts/D1.14.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.4 dB (must be above -30 dB)
  - PASS: every row has its own file with sound in it: 5 of 5 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 4 of 4 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.140 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 5 of 5 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 58.0 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 102 of 102 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 13.840 s: none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 5 of 5 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D1.11 0.13 s against 1.27 s; D1.12 0.06 s against 1.47 s; D1.13 0.04 s against 1.67 s; D1.14 0.92 s against 1.07 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): D1.14. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 5 of 5 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.4 dB: 40 dB under the scene's peak) where the scene is not (D1.11 -3.0 dB against -3.0 dB; D1.12 -4.1 dB against -4.1 dB; D1.r03 -3.6 dB against -3.6 dB; D1.13 -2.1 dB against -2.1 dB; D1.14 -1.4 dB against -1.4 dB); files that do not: none
- Rows that failed a check: none
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

<!-- cues heard: written by pipeline/sound/heard.mjs; made again each time -->
## Cues and wordless sounds, described blind

- `D1.r03` (Sal, cue). The script's tag: "a real laugh, three or four beats". Sent as: "[a real laugh, three or four beats] ...". The cut alone (`audio/voice/cuts/D1.r03.wav`, 5.84 to 8.12 s of the scene, 2.28 s), described blind by `evaluate_audio` on a copy under `out/work/`, asked earlier on Dec 2, 2026, between 12:54 and 1:36 AM MT (the minute was not kept); written here 2:23 AM MT; asked: "In a few words, what is heard in this recording? Say only what is heard."; it answered (STATED by the tool, not a hearing): "A man laughing loudly". Reads as the kind of sound the tag asks for. Not a machine check; no remake is bought on a description alone
<!-- end of cues heard -->
