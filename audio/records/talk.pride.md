# talk.pride: Sal's Pride

- Piece: `script/review_set.json`, `pride`: 16 rows (D2.70, D2.71, D2.72, D2.73, D2.74, D2.75, D2.76, D2.77, D2.78, D2.r04, D2.79, D2.80, D2.81, D2.82, D2.83, D2.84), 981 characters, voiced as one scene (`kit/11-TALK.md`, section 7)
- Voices: Sal `KYrdQDcRTyzpYpK3dMOX` (Sal - VR Poker); Donnie `WnFy9dfFzwMz87nythQR` (Donnie - VR Poker); Vince `C9irrDLknTy8Zt3d9QPK` (Vince - VR Poker)

## Take 1 (Dec 2, 2026, 2:30:10 AM MT)

- Why this call: take 1 of 1
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (f56A3opuRsxWlom5eOYO, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - D2.70 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[fond, proud] I ever tell you about my horse? Sal's Pride. I owned a quarter of him."
  - D2.71 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[amused, teasing] [snorts] You named him after yourself?"
  - D2.72 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[talks over him, smaller each time] Fastest horse you ever saw — in the morning, in practice."
  - D2.73 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[dry, he knows the answer] And in the race?"
  - D2.74 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[excited, calling the race] First race, he's out in front, ten lengths."
  - D2.75 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[slowing down, ominous] Then he sees a lady in the stands. Big hat, flowers on it."
  - D2.76 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[hushed, sees it coming] No."
  - D2.77 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[flat, three plain facts] He stops. Walks over. Eats the hat."
  - D2.78 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[laughing, voice cracking] [giggles] The whole hat?"
  - D2.r04 (Vince, `C9irrDLknTy8Zt3d9QPK`, cue): "[one breath out through the nose] ..."
  - D2.79 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[aggrieved, still sore about it] The whole hat. I had to buy her a new one. Cost more than that horse made in his life."
  - D2.80 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[flat, quiet] I had fifty on that horse."
  - D2.81 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[surprised, softer] You never told me that."
  - D2.82 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[dry, almost kind] I was being polite."
  - D2.83 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[still giggling, wants the ending] [giggles] Did he finish the race?"
  - D2.84 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[wistful, then matter-of-fact] Eventually. Everybody had gone home."
- Credits: planned 432, charged 432 by the API's character-cost header; running total 7007 of 25000. The account read 93740 before and 93740 after (a drop of 0). That is 0.440 credits a character; the stated price is 1
- Answer headers kept: date: Wed, 02 Dec 2026 09:29:53 GMT; request-id: FSJDRGG2Fnramut7eFKk; history-item-id: f56A3opuRsxWlom5eOYO; character-cost: 432; content-type: application/json; content-length: 5766910
- Scene kept: `audio/voice/source/pride.take1.wav` (4293164 bytes, sha256 87e9006166186611); raw 16-bit PCM at 48000 Hz, read as 1 channel: 44.720 s that way, and the timing data's last moment is at 43.843 s (as two channels it would be 22.360 s); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/pride.take1.json`
- Measured: 44.720 s, 48000 Hz, 1 channel; loudest sample -1.1 dB; true peak -1.1 dB; loudness -19.6 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - D2.70 (Sal): cut 0.070 to 4.955 (4.885 s); words 0.080 to 5.120; then a silence of 0.230 s, cut at 4.955; file `audio/voice/cuts/D2.70.wav`
  - D2.71 (Donnie): cut 5.040 to 7.625 (2.585 s); words 5.840 to 7.604; then NO SILENCE, cut at the quietest slice, 7.625: that slice (0.01 s) is 32.8 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.080 s; file `audio/voice/cuts/D2.71.wav`
  - D2.72 (Sal): cut 7.625 to 11.320 (3.695 s); words 7.680 to 11.520; then a silence of 0.300 s, cut at 11.320; file `audio/voice/cuts/D2.72.wav`
  - D2.73 (Vince): cut 11.440 to 12.881 (1.441 s); words 11.600 to 12.806; then a silence of 0.110 s, cut at 12.881; file `audio/voice/cuts/D2.73.wav`
  - D2.74 (Sal): cut 12.881 to 15.970 (3.089 s); words 12.881 to 15.814; then a silence of 0.340 s, cut at 15.970; file `audio/voice/cuts/D2.74.wav`
  - D2.75 (Sal): cut 16.081 to 20.481 (4.400 s); words 16.081 to 20.281; then NO SILENCE, cut at the quietest slice, 20.481: that slice (0.01 s) is 34.5 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.240 s; file `audio/voice/cuts/D2.75.wav`
  - D2.76 (Donnie): cut 20.481 to 21.385 (0.904 s); words 20.481 to 21.293; then NO SILENCE, cut at the quietest slice, 21.385: that slice (0.01 s) is 25.4 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.148 s; file `audio/voice/cuts/D2.76.wav`
  - D2.77 (Sal): cut 21.385 to 25.270 (3.885 s); words 21.429 to 24.908; then a silence of 0.250 s, cut at 25.275; file `audio/voice/cuts/D2.77.wav`
  - D2.78 (Donnie): cut 25.370 to 27.013 (1.643 s); words 25.734 to 26.913; then NO SILENCE, cut at the quietest slice, 27.013: that slice (0.01 s) is 27.9 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is NaN s; file `audio/voice/cuts/D2.78.wav`
  - D2.r04 (Vince): cut 27.013 to 27.985 (0.972 s); no words (a wordless sound); then NO SILENCE, cut at the quietest slice, 27.985: that slice (0.01 s) is 37.0 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is NaN s; file `audio/voice/cuts/D2.r04.wav`
  - D2.79 (Sal): cut 27.985 to 33.805 (5.820 s); words 28.003 to 33.703; then NO SILENCE, cut at the quietest slice, 33.805: that slice (0.01 s) is 34.6 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.160 s; file `audio/voice/cuts/D2.79.wav`
  - D2.80 (Vince): cut 33.805 to 35.515 (1.710 s); words 33.843 to 35.450; then NO SILENCE, cut at the quietest slice, 35.515: that slice (0.01 s) is 20.7 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.080 s; file `audio/voice/cuts/D2.80.wav`
  - D2.81 (Sal): cut 35.515 to 36.815 (1.300 s); words 35.523 to 36.816; then a silence of 0.040 s, cut at 36.815; file `audio/voice/cuts/D2.81.wav`
  - D2.82 (Vince): cut 36.815 to 39.240 (2.425 s); words 36.963 to 38.456; then a silence of 0.290 s, cut at 39.265; file `audio/voice/cuts/D2.82.wav`
  - D2.83 (Donnie): cut 39.380 to 41.435 (2.055 s); words 39.923 to 41.326; then NO SILENCE, cut at the quietest slice, 41.435: that slice (0.01 s) is 35.8 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.597 s; file `audio/voice/cuts/D2.83.wav`
  - D2.84 (Sal): cut 41.435 to 44.690 (3.255 s); words 41.880 to 43.843; file `audio/voice/cuts/D2.84.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.1 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 16 of 16 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - FAIL: each cut is placed in silence: 7 of 15 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: after D2.71, after D2.75, after D2.76, after D2.78, after D2.r04, after D2.79, after D2.80, after D2.83; the shortest silence that was cut in is 0.000 s; a file that starts or ends on sound: D2.71, D2.72, D2.73, D2.75, D2.76, D2.77, D2.78, D2.r04, D2.79, D2.80, D2.81, D2.83, D2.84
  - FAIL: no word is clipped: by the timing data every word of 16 of 16 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 47.5 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (D2.71, D2.72, D2.73, D2.75, D2.76, D2.77, D2.78, D2.r04, D2.79, D2.80, D2.81, D2.83, D2.84)
  - PASS: the timing data covers the words that are said: 441 of 441 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 44.720 s: none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 16 of 16 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D2.70 0.00 s against 0.87 s; D2.71 0.37 s against 1.13 s; D2.72 0.06 s against 2.33 s; D2.73 0.13 s against 1.73 s; D2.74 0.00 s against 1.80 s; D2.75 0.00 s against 1.53 s; D2.76 0.00 s against 1.60 s; D2.77 0.05 s against 1.67 s; D2.78 0.20 s against 1.73 s; D2.79 0.02 s against 2.13 s; D2.80 0.04 s against 0.87 s; D2.81 0.01 s against 1.27 s; D2.82 0.13 s against 1.20 s; D2.83 0.00 s against 2.27 s; D2.84 0.45 s against 2.00 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 16 of 16 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.1 dB: 40 dB under the scene's peak) where the scene is not (D2.70 -2.2 dB against -2.2 dB; D2.71 -4.1 dB against -4.1 dB; D2.72 -1.1 dB against -1.1 dB; D2.73 -3.6 dB against -3.6 dB; D2.74 -1.1 dB against -1.1 dB; D2.75 -2.9 dB against -2.9 dB; D2.76 -14.4 dB against -14.4 dB; D2.77 -2.9 dB against -2.9 dB; D2.78 -1.3 dB against -1.3 dB; D2.r04 -11.2 dB against -11.2 dB; D2.79 -2.1 dB against -2.1 dB; D2.80 -3.5 dB against -3.5 dB; D2.81 -6.6 dB against -6.6 dB; D2.82 -4.4 dB against -4.4 dB; D2.83 -4.2 dB against -4.2 dB; D2.84 -1.7 dB against -1.7 dB); files that do not: none
- Rows that failed a check: D2.71, D2.72, D2.73, D2.75, D2.76, D2.77, D2.78, D2.r04, D2.79, D2.80, D2.81, D2.83, D2.84
- The files a row are 16-bit WAV at the scene's own rate, each with a 5 ms fade at both ends placed in the silence, kept under `audio/voice/cuts/` (they do not ship). `npm run sound -- ship` encodes each into the two sets the game loads (`audio/FORMAT.json`, key `game`)
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, cut again (Dec 2, 2026, 2:35:58 AM MT)

- Why: the lead's Decision B23: cut, then cut again at no cost (kit/addenda/004) before the scene's one remake is thought of
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece pride --recut "<why>"`
- Scene: `audio/voice/source/pride.take1.wav` (4293164 bytes, sha256 87e9006166186611), 44.720 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): none
- Rows whose cut did not move: D2.70, D2.71, D2.72, D2.73, D2.74, D2.75, D2.76, D2.77, D2.78, D2.r04, D2.79, D2.80, D2.81, D2.82, D2.83, D2.84
- The cuts as they are now (seconds in the scene): 
  - D2.70 (Sal): cut 0.070 to 4.955 (4.885 s); words 0.080 to 5.120; then a silence of 0.230 s, cut at 4.955; file `audio/voice/cuts/D2.70.wav`
  - D2.71 (Donnie): cut 5.040 to 7.625 (2.585 s); words 5.840 to 7.604; then NO SILENCE, cut at the quietest slice, 7.625: that slice (0.01 s) is 32.8 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.080 s; file `audio/voice/cuts/D2.71.wav`
  - D2.72 (Sal): cut 7.625 to 11.320 (3.695 s); words 7.680 to 11.520; then a silence of 0.300 s, cut at 11.320; file `audio/voice/cuts/D2.72.wav`
  - D2.73 (Vince): cut 11.440 to 12.881 (1.441 s); words 11.600 to 12.806; then a silence of 0.110 s, cut at 12.881; file `audio/voice/cuts/D2.73.wav`
  - D2.74 (Sal): cut 12.881 to 15.970 (3.089 s); words 12.881 to 15.814; then a silence of 0.340 s, cut at 15.970; file `audio/voice/cuts/D2.74.wav`
  - D2.75 (Sal): cut 16.081 to 20.481 (4.400 s); words 16.081 to 20.281; then NO SILENCE, cut at the quietest slice, 20.481: that slice (0.01 s) is 34.5 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.240 s; file `audio/voice/cuts/D2.75.wav`
  - D2.76 (Donnie): cut 20.481 to 21.385 (0.904 s); words 20.481 to 21.293; then NO SILENCE, cut at the quietest slice, 21.385: that slice (0.01 s) is 25.4 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.148 s; file `audio/voice/cuts/D2.76.wav`
  - D2.77 (Sal): cut 21.385 to 25.270 (3.885 s); words 21.429 to 24.908; then a silence of 0.250 s, cut at 25.275; file `audio/voice/cuts/D2.77.wav`
  - D2.78 (Donnie): cut 25.370 to 27.013 (1.643 s); words 25.734 to 26.913; then NO SILENCE, cut at the quietest slice, 27.013: that slice (0.01 s) is 27.9 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is NaN s; file `audio/voice/cuts/D2.78.wav`
  - D2.r04 (Vince): cut 27.013 to 27.985 (0.972 s); no words (a wordless sound); then NO SILENCE, cut at the quietest slice, 27.985: that slice (0.01 s) is 37.0 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is NaN s; file `audio/voice/cuts/D2.r04.wav`
  - D2.79 (Sal): cut 27.985 to 33.805 (5.820 s); words 28.003 to 33.703; then NO SILENCE, cut at the quietest slice, 33.805: that slice (0.01 s) is 34.6 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.160 s; file `audio/voice/cuts/D2.79.wav`
  - D2.80 (Vince): cut 33.805 to 35.515 (1.710 s); words 33.843 to 35.450; then NO SILENCE, cut at the quietest slice, 35.515: that slice (0.01 s) is 20.7 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.080 s; file `audio/voice/cuts/D2.80.wav`
  - D2.81 (Sal): cut 35.515 to 36.815 (1.300 s); words 35.523 to 36.816; then a silence of 0.040 s, cut at 36.815; file `audio/voice/cuts/D2.81.wav`
  - D2.82 (Vince): cut 36.815 to 39.240 (2.425 s); words 36.963 to 38.456; then a silence of 0.290 s, cut at 39.265; file `audio/voice/cuts/D2.82.wav`
  - D2.83 (Donnie): cut 39.380 to 41.435 (2.055 s); words 39.923 to 41.326; then NO SILENCE, cut at the quietest slice, 41.435: that slice (0.01 s) is 35.8 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.597 s; file `audio/voice/cuts/D2.83.wav`
  - D2.84 (Sal): cut 41.435 to 44.690 (3.255 s); words 41.880 to 43.843; file `audio/voice/cuts/D2.84.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.1 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 16 of 16 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - FAIL: each cut is placed in silence: 7 of 15 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: after D2.71, after D2.75, after D2.76, after D2.78, after D2.r04, after D2.79, after D2.80, after D2.83; the shortest silence that was cut in is 0.000 s; a file that starts or ends on sound: D2.71, D2.72, D2.73, D2.75, D2.76, D2.77, D2.78, D2.r04, D2.79, D2.80, D2.81, D2.83, D2.84
  - FAIL: no word is clipped: by the timing data every word of 16 of 16 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 47.5 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (D2.71, D2.72, D2.73, D2.75, D2.76, D2.77, D2.78, D2.r04, D2.79, D2.80, D2.81, D2.83, D2.84)
  - PASS: the timing data covers the words that are said: 441 of 441 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 44.720 s: none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 16 of 16 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D2.70 0.00 s against 0.87 s; D2.71 0.37 s against 1.13 s; D2.72 0.06 s against 2.33 s; D2.73 0.13 s against 1.73 s; D2.74 0.00 s against 1.80 s; D2.75 0.00 s against 1.53 s; D2.76 0.00 s against 1.60 s; D2.77 0.05 s against 1.67 s; D2.78 0.20 s against 1.73 s; D2.79 0.02 s against 2.13 s; D2.80 0.04 s against 0.87 s; D2.81 0.01 s against 1.27 s; D2.82 0.13 s against 1.20 s; D2.83 0.00 s against 2.27 s; D2.84 0.45 s against 2.00 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 16 of 16 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.1 dB: 40 dB under the scene's peak) where the scene is not (D2.70 -2.2 dB against -2.2 dB; D2.71 -4.1 dB against -4.1 dB; D2.72 -1.1 dB against -1.1 dB; D2.73 -3.6 dB against -3.6 dB; D2.74 -1.1 dB against -1.1 dB; D2.75 -2.9 dB against -2.9 dB; D2.76 -14.4 dB against -14.4 dB; D2.77 -2.9 dB against -2.9 dB; D2.78 -1.3 dB against -1.3 dB; D2.r04 -11.2 dB against -11.2 dB; D2.79 -2.1 dB against -2.1 dB; D2.80 -3.5 dB against -3.5 dB; D2.81 -6.6 dB against -6.6 dB; D2.82 -4.4 dB against -4.4 dB; D2.83 -4.2 dB against -4.2 dB; D2.84 -1.7 dB against -1.7 dB); files that do not: none
- Rows that failed a check: D2.71, D2.72, D2.73, D2.75, D2.76, D2.77, D2.78, D2.r04, D2.79, D2.80, D2.81, D2.83, D2.84
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Every join after the second cut (Dec 2, 2026, 2:40 AM MT; the lead's mail of 2:39 AM MT)

- No call was made and no credits were spent. MEASURED on `audio/voice/source/pride.take1.wav` (44.720 s) and its timing data. Silence is 40 dB under the scene's peak. The gap is from the end of the last letter of one row to the start of the first letter of the next by the timing data (punctuation not counted); "no number" where a row is a wordless sound or the tool gave none. The level is the quietest 0.01 s slice between the two rows' words, under the scene's peak.

| Join | Gap by the timing data | Quietest 0.01 s slice | Cut in silence |
| --- | --- | --- | --- |
| D2.70 to D2.71 | 1.040 s | 83.2 dB under | yes |
| D2.71 to D2.72 | 0.080 s | 32.8 dB under | NO |
| D2.72 to D2.73 | 0.480 s | 83.2 dB under | yes |
| D2.73 to D2.74 | 0.081 s | 42.7 dB under | yes |
| D2.74 to D2.75 | 0.453 s | 71.2 dB under | yes |
| D2.75 to D2.76 | 0.240 s | 34.5 dB under | NO |
| D2.76 to D2.77 | 0.148 s | 25.4 dB under | NO |
| D2.77 to D2.78 | 0.853 s | 83.2 dB under | yes |
| D2.78 to D2.r04 | no number | 27.9 dB under | NO |
| D2.r04 to D2.79 | no number | 37.0 dB under | NO |
| D2.79 to D2.80 | 0.160 s | 34.6 dB under | NO |
| D2.80 to D2.81 | 0.080 s | 20.7 dB under | NO |
| D2.81 to D2.82 | 0.160 s | 62.8 dB under | yes |
| D2.82 to D2.83 | 1.520 s | 83.2 dB under | yes |
| D2.83 to D2.84 | 0.597 s | 35.8 dB under | NO |

- Joins: 15; with no silence: 8.
- Rows that pass every check (3 of 16): D2.70, D2.74, D2.82.
- Rows that fail a check (13): D2.71, D2.72, D2.73, D2.75, D2.76, D2.77, D2.78, D2.r04, D2.79, D2.80, D2.81, D2.83, D2.84.
- None of the scene's cuts ships: a scene that failed a machine check ships nothing. No remake of the scene is bought and the one-request-a-row road is not taken until the lead says (his mail of 2:39 AM MT); the numbers go to the manager first.
- Listening: UNKNOWN (nobody in the build can hear).
