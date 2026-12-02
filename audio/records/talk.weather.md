# talk.weather: The weather girl

- Piece: `script/review_set.json`, `weather`: 13 rows (D2.01, D2.02, D2.r01, D2.03, D2.04, D2.05, D2.06, D2.07, D2.08, D2.09, D2.10, D2.11, D2.12), 892 characters, voiced as one scene (`kit/11-TALK.md`, section 7)
- Voices: Donnie `WnFy9dfFzwMz87nythQR` (Donnie - VR Poker); Sal `KYrdQDcRTyzpYpK3dMOX` (Sal - VR Poker); Vince `C9irrDLknTy8Zt3d9QPK` (Vince - VR Poker)

## Take 1 (Dec 2, 2026, 2:30:32 AM MT)

- Why this call: take 1 of 1
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (D5ETIxSHfh1idY0Q3abV, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - D2.01 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[offhand, bursting to tell it] Did I ever tell you guys I dated the weather girl? Channel nine."
  - D2.02 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[groaning, fond] [groans] Oh, here we go."
  - D2.r01 (Vince, `C9irrDLknTy8Zt3d9QPK`, cue): "[a long slow breath out] ..."
  - D2.03 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[fast, hushed on "a signal"] True story, six weeks. And when she pointed at the map on TV? That was a signal — for me."
  - D2.04 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[flat, can't help asking] A signal for what?"
  - D2.05 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[earnest, explaining the obvious] Like if she pointed at the coast, that meant she was thinking about me."
  - D2.06 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[slow, patient, as to a child] Kid, she pointed at the coast because that's where the rain was."
  - D2.07 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[sly, lowered voice, certain] That's what she wanted the public to think."
  - D2.08 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[flat, moving it along] Why'd it end?"
  - D2.09 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[suddenly tender, means every word] She got transferred. She cried on the air. They said it was allergies."
  - D2.10 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[howling, can barely say it] [laughs] Allergies!"
  - D2.11 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[flat, almost fond] You're an idiot."
  - D2.12 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[shouting over Sal's laugh] I got it on tape! I'll bring the tape!"
- Credits: planned 393, charged 392 by the API's character-cost header; running total 7399 of 25000. The account read 93740 before and 93740 after (a drop of 0). That is 0.439 credits a character; the stated price is 1
- Answer headers kept: date: Wed, 02 Dec 2026 09:30:16 GMT; request-id: uff2o9M9X6C5RPN3tdIy; history-item-id: D5ETIxSHfh1idY0Q3abV; character-cost: 392; content-type: application/json; content-length: 5137583
- Scene kept: `audio/voice/source/weather.take1.wav` (3824684 bytes, sha256 7622d60b463f0244); raw 16-bit PCM at 48000 Hz, read as 1 channel: 39.840 s that way, and the timing data's last moment is at 39.443 s (as two channels it would be 19.920 s); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/weather.take1.json`
- Measured: 39.840 s, 48000 Hz, 1 channel; loudest sample -1.3 dB; true peak -1.3 dB; loudness -20.8 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - D2.01 (Donnie): cut 0.040 to 4.490 (4.450 s); words 0.080 to 3.280; then a silence of 0.270 s, cut at 4.505; file `audio/voice/cuts/D2.01.wav`
  - D2.02 (Sal): cut 4.640 to 6.480 (1.840 s); words 4.640 to 6.480; then a silence of 0.210 s, cut at 6.495; file `audio/voice/cuts/D2.02.wav`
  - D2.r01 (Vince): cut 6.660 to 8.360 (1.700 s); no words (a wordless sound); then a silence of 0.320 s, cut at 8.595; file `audio/voice/cuts/D2.r01.wav`
  - D2.03 (Donnie): cut 8.710 to 14.445 (5.735 s); words 8.710 to 14.406; then a silence of 0.230 s, cut at 14.445; file `audio/voice/cuts/D2.03.wav`
  - D2.04 (Vince): cut 14.480 to 15.920 (1.440 s); words 14.480 to 15.850; then a silence of 0.230 s, cut at 15.920; file `audio/voice/cuts/D2.04.wav`
  - D2.05 (Donnie): cut 15.990 to 19.405 (3.415 s); words 15.990 to 19.365; then a silence of 0.200 s, cut at 19.405; file `audio/voice/cuts/D2.05.wav`
  - D2.06 (Sal): cut 19.441 to 24.395 (4.954 s); words 19.441 to 24.326; then NO SILENCE, cut at the quietest slice, 24.395: that slice (0.01 s) is 24.6 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.081 s; file `audio/voice/cuts/D2.06.wav`
  - D2.07 (Donnie): cut 24.395 to 26.965 (2.570 s); words 24.402 to 26.895; then a silence of 0.230 s, cut at 26.965; file `audio/voice/cuts/D2.07.wav`
  - D2.08 (Vince): cut 27.042 to 28.125 (1.083 s); words 27.042 to 28.087; then a silence of 0.240 s, cut at 28.125; file `audio/voice/cuts/D2.08.wav`
  - D2.09 (Donnie): cut 28.163 to 32.535 (4.372 s); words 28.163 to 32.616; then a silence of 0.170 s, cut at 32.535; file `audio/voice/cuts/D2.09.wav`
  - D2.10 (Sal): cut 32.590 to 35.825 (3.235 s); words 34.723 to 35.770; then NO SILENCE, cut at the quietest slice, 35.825: that slice (0.01 s) is 21.1 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.080 s; file `audio/voice/cuts/D2.10.wav`
  - D2.11 (Vince): cut 35.825 to 37.043 (1.218 s); words 35.843 to 36.820; then NO SILENCE, cut at the quietest slice, 37.043: that slice (0.01 s) is 22.1 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.240 s; file `audio/voice/cuts/D2.11.wav`
  - D2.12 (Donnie): cut 37.043 to 39.810 (2.767 s); words 37.043 to 39.443; file `audio/voice/cuts/D2.12.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.3 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 13 of 13 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - FAIL: each cut is placed in silence: 9 of 12 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: after D2.06, after D2.10, after D2.11; the shortest silence that was cut in is 0.000 s; a file that starts or ends on sound: D2.06, D2.07, D2.10, D2.11, D2.12
  - FAIL: no word is clipped: by the timing data every word of 13 of 13 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 44.3 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (D2.06, D2.07, D2.10, D2.11, D2.12)
  - PASS: the timing data covers the words that are said: 419 of 419 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 39.840 s: none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 13 of 13 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D2.01 0.01 s against 2.00 s; D2.02 0.00 s against 1.07 s; D2.03 0.00 s against 1.87 s; D2.04 0.00 s against 1.67 s; D2.05 0.00 s against 2.20 s; D2.06 0.00 s against 2.00 s; D2.07 0.01 s against 1.93 s; D2.08 0.00 s against 1.53 s; D2.09 0.00 s against 2.33 s; D2.10 1.44 s against 1.87 s; D2.11 0.02 s against 1.27 s; D2.12 0.00 s against 1.80 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): D2.10. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 13 of 13 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.3 dB: 40 dB under the scene's peak) where the scene is not (D2.01 -3.4 dB against -3.4 dB; D2.02 -2.9 dB against -2.9 dB; D2.r01 -18.1 dB against -18.1 dB; D2.03 -5.6 dB against -5.6 dB; D2.04 -3.8 dB against -3.8 dB; D2.05 -4.0 dB against -4.0 dB; D2.06 -1.3 dB against -1.3 dB; D2.07 -10.0 dB against -10.0 dB; D2.08 -2.2 dB against -2.2 dB; D2.09 -6.6 dB against -6.6 dB; D2.10 -2.6 dB against -2.6 dB; D2.11 -3.5 dB against -3.5 dB; D2.12 -1.8 dB against -1.8 dB); files that do not: none
- Rows that failed a check: D2.06, D2.07, D2.10, D2.11, D2.12
- The files a row are 16-bit WAV at the scene's own rate, each with a 5 ms fade at both ends placed in the silence, kept under `audio/voice/cuts/` (they do not ship). `npm run sound -- ship` encodes each into the two sets the game loads (`audio/FORMAT.json`, key `game`)
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, cut again (Dec 2, 2026, 2:36:01 AM MT)

- Why: the lead's Decision B23: cut, then cut again at no cost (kit/addenda/004) before the scene's one remake is thought of
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece weather --recut "<why>"`
- Scene: `audio/voice/source/weather.take1.wav` (3824684 bytes, sha256 7622d60b463f0244), 39.840 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): none
- Rows whose cut did not move: D2.01, D2.02, D2.r01, D2.03, D2.04, D2.05, D2.06, D2.07, D2.08, D2.09, D2.10, D2.11, D2.12
- The cuts as they are now (seconds in the scene): 
  - D2.01 (Donnie): cut 0.040 to 4.490 (4.450 s); words 0.080 to 3.280; then a silence of 0.270 s, cut at 4.505; file `audio/voice/cuts/D2.01.wav`
  - D2.02 (Sal): cut 4.640 to 6.480 (1.840 s); words 4.640 to 6.480; then a silence of 0.210 s, cut at 6.495; file `audio/voice/cuts/D2.02.wav`
  - D2.r01 (Vince): cut 6.660 to 8.360 (1.700 s); no words (a wordless sound); then a silence of 0.320 s, cut at 8.595; file `audio/voice/cuts/D2.r01.wav`
  - D2.03 (Donnie): cut 8.710 to 14.445 (5.735 s); words 8.710 to 14.406; then a silence of 0.230 s, cut at 14.445; file `audio/voice/cuts/D2.03.wav`
  - D2.04 (Vince): cut 14.480 to 15.920 (1.440 s); words 14.480 to 15.850; then a silence of 0.230 s, cut at 15.920; file `audio/voice/cuts/D2.04.wav`
  - D2.05 (Donnie): cut 15.990 to 19.405 (3.415 s); words 15.990 to 19.365; then a silence of 0.200 s, cut at 19.405; file `audio/voice/cuts/D2.05.wav`
  - D2.06 (Sal): cut 19.441 to 24.395 (4.954 s); words 19.441 to 24.326; then NO SILENCE, cut at the quietest slice, 24.395: that slice (0.01 s) is 24.6 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.081 s; file `audio/voice/cuts/D2.06.wav`
  - D2.07 (Donnie): cut 24.395 to 26.965 (2.570 s); words 24.402 to 26.895; then a silence of 0.230 s, cut at 26.965; file `audio/voice/cuts/D2.07.wav`
  - D2.08 (Vince): cut 27.042 to 28.125 (1.083 s); words 27.042 to 28.087; then a silence of 0.240 s, cut at 28.125; file `audio/voice/cuts/D2.08.wav`
  - D2.09 (Donnie): cut 28.163 to 32.535 (4.372 s); words 28.163 to 32.616; then a silence of 0.170 s, cut at 32.535; file `audio/voice/cuts/D2.09.wav`
  - D2.10 (Sal): cut 32.590 to 35.825 (3.235 s); words 34.723 to 35.770; then NO SILENCE, cut at the quietest slice, 35.825: that slice (0.01 s) is 21.1 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.080 s; file `audio/voice/cuts/D2.10.wav`
  - D2.11 (Vince): cut 35.825 to 37.043 (1.218 s); words 35.843 to 36.820; then NO SILENCE, cut at the quietest slice, 37.043: that slice (0.01 s) is 22.1 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.240 s; file `audio/voice/cuts/D2.11.wav`
  - D2.12 (Donnie): cut 37.043 to 39.810 (2.767 s); words 37.043 to 39.443; file `audio/voice/cuts/D2.12.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.3 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 13 of 13 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - FAIL: each cut is placed in silence: 9 of 12 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: after D2.06, after D2.10, after D2.11; the shortest silence that was cut in is 0.000 s; a file that starts or ends on sound: D2.06, D2.07, D2.10, D2.11, D2.12
  - FAIL: no word is clipped: by the timing data every word of 13 of 13 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 44.3 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (D2.06, D2.07, D2.10, D2.11, D2.12)
  - PASS: the timing data covers the words that are said: 419 of 419 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 39.840 s: none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 13 of 13 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D2.01 0.01 s against 2.00 s; D2.02 0.00 s against 1.07 s; D2.03 0.00 s against 1.87 s; D2.04 0.00 s against 1.67 s; D2.05 0.00 s against 2.20 s; D2.06 0.00 s against 2.00 s; D2.07 0.01 s against 1.93 s; D2.08 0.00 s against 1.53 s; D2.09 0.00 s against 2.33 s; D2.10 1.44 s against 1.87 s; D2.11 0.02 s against 1.27 s; D2.12 0.00 s against 1.80 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): D2.10. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 13 of 13 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.3 dB: 40 dB under the scene's peak) where the scene is not (D2.01 -3.4 dB against -3.4 dB; D2.02 -2.9 dB against -2.9 dB; D2.r01 -18.1 dB against -18.1 dB; D2.03 -5.6 dB against -5.6 dB; D2.04 -3.8 dB against -3.8 dB; D2.05 -4.0 dB against -4.0 dB; D2.06 -1.3 dB against -1.3 dB; D2.07 -10.0 dB against -10.0 dB; D2.08 -2.2 dB against -2.2 dB; D2.09 -6.6 dB against -6.6 dB; D2.10 -2.6 dB against -2.6 dB; D2.11 -3.5 dB against -3.5 dB; D2.12 -1.8 dB against -1.8 dB); files that do not: none
- Rows that failed a check: D2.06, D2.07, D2.10, D2.11, D2.12
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Every join after the second cut (Dec 2, 2026, 2:40 AM MT; the lead's mail of 2:39 AM MT)

- No call was made and no credits were spent. MEASURED on `audio/voice/source/weather.take1.wav` (39.840 s) and its timing data. Silence is 40 dB under the scene's peak. The gap is from the end of the last letter of one row to the start of the first letter of the next by the timing data (punctuation not counted); "no number" where a row is a wordless sound or the tool gave none. The level is the quietest 0.01 s slice between the two rows' words, under the scene's peak.

| Join | Gap by the timing data | Quietest 0.01 s slice | Cut in silence |
| --- | --- | --- | --- |
| D2.01 to D2.02 | 1.440 s | 83.0 dB under | yes |
| D2.02 to D2.r01 | no number | 89.0 dB under | yes |
| D2.r01 to D2.03 | no number | 83.0 dB under | yes |
| D2.03 to D2.04 | 0.080 s | 83.0 dB under | yes |
| D2.04 to D2.05 | 0.150 s | 83.0 dB under | yes |
| D2.05 to D2.06 | 0.081 s | 83.0 dB under | yes |
| D2.06 to D2.07 | 0.081 s | 24.6 dB under | NO |
| D2.07 to D2.08 | 0.160 s | 83.0 dB under | yes |
| D2.08 to D2.09 | 0.081 s | 83.0 dB under | yes |
| D2.09 to D2.10 | 2.320 s | 83.0 dB under | yes |
| D2.10 to D2.11 | 0.080 s | 21.1 dB under | NO |
| D2.11 to D2.12 | 0.240 s | 22.1 dB under | NO |

- Joins: 12; with no silence: 3.
- Rows that pass every check (8 of 13): D2.01, D2.02, D2.r01, D2.03, D2.04, D2.05, D2.08, D2.09.
- Rows that fail a check (5): D2.06, D2.07, D2.10, D2.11, D2.12.
- None of the scene's cuts ships: a scene that failed a machine check ships nothing. No remake of the scene is bought and the one-request-a-row road is not taken until the lead says (his mail of 2:39 AM MT); the numbers go to the manager first.
- Listening: UNKNOWN (nobody in the build can hear).

## Take 1, cut again (Dec 2, 2026, 3:57:27 AM MT)

- Why: kit/addenda/009, section 3 (the manager's call M22): cut by the scene's measured silences, found by the words heard; the take is not a failed take
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece weather --recut "<why>"`
- Scene: `audio/voice/source/weather.take1.wav` (3824684 bytes, sha256 7622d60b463f0244), 39.840 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): 
  - D2.01: 0.040 to 4.490 before; 0.040 to 3.340 now (its words run 0.080 to 3.280 by the timing data)
  - D2.02: 4.640 to 6.480 before; 3.390 to 6.480 now (its words run 4.640 to 6.480 by the timing data)
  - D2.03: 8.710 to 14.445 before; 8.760 to 14.480 now (its words run 8.710 to 14.406 by the timing data)
  - D2.04: 14.480 to 15.920 before; 14.640 to 15.935 now (its words run 14.480 to 15.850 by the timing data)
  - D2.05: 15.990 to 19.405 before; 16.020 to 19.455 now (its words run 15.990 to 19.365 by the timing data)
  - D2.06: 19.441 to 24.395 before; 19.530 to 24.520 now (its words run 19.441 to 24.326 by the timing data)
  - D2.07: 24.395 to 26.965 before; 24.570 to 26.985 now (its words run 24.402 to 26.895 by the timing data)
  - D2.08: 27.042 to 28.125 before; 27.070 to 28.150 now (its words run 27.042 to 28.087 by the timing data)
  - D2.09: 28.163 to 32.535 before; 28.260 to 32.535 now (its words run 28.163 to 32.616 by the timing data)
  - D2.10: 32.590 to 35.825 before; 32.590 to 36.130 now (its words run 34.723 to 35.770 by the timing data)
  - D2.11: 35.825 to 37.043 before; 36.190 to 37.210 now (its words run 35.843 to 36.820 by the timing data)
  - D2.12: 37.043 to 39.810 before; 37.270 to 39.810 now (its words run 37.043 to 39.443 by the timing data)
- Rows whose cut did not move: D2.r01
- The cuts as they are now (seconds in the scene): 
  - D2.01 (Donnie): cut 0.040 to 3.340 (3.300 s); words 0.080 to 3.280; then a silence of 0.160 s, cut at 3.340; file `audio/voice/cuts/D2.01.wav`
  - D2.02 (Sal): cut 3.390 to 6.480 (3.090 s); words 4.640 to 6.480; then a silence of 0.330 s, cut at 6.525; file `audio/voice/cuts/D2.02.wav`
  - D2.r01 (Vince): cut 6.660 to 8.360 (1.700 s); no words (a wordless sound); then a silence of 0.550 s, cut at 8.515; file `audio/voice/cuts/D2.r01.wav`
  - D2.03 (Donnie): cut 8.760 to 14.480 (5.720 s); words 8.710 to 14.406; then a silence of 0.310 s, cut at 14.515; file `audio/voice/cuts/D2.03.wav`
  - D2.04 (Vince): cut 14.640 to 15.935 (1.295 s); words 14.480 to 15.850; then a silence of 0.230 s, cut at 15.935; file `audio/voice/cuts/D2.04.wav`
  - D2.05 (Donnie): cut 16.020 to 19.455 (3.435 s); words 15.990 to 19.365; then a silence of 0.210 s, cut at 19.455; file `audio/voice/cuts/D2.05.wav`
  - D2.06 (Sal): cut 19.530 to 24.520 (4.990 s); words 19.441 to 24.326; then a silence of 0.160 s, cut at 24.520; file `audio/voice/cuts/D2.06.wav`
  - D2.07 (Donnie): cut 24.570 to 26.985 (2.415 s); words 24.402 to 26.895; then a silence of 0.230 s, cut at 26.985; file `audio/voice/cuts/D2.07.wav`
  - D2.08 (Vince): cut 27.070 to 28.150 (1.080 s); words 27.042 to 28.087; then a silence of 0.260 s, cut at 28.160; file `audio/voice/cuts/D2.08.wav`
  - D2.09 (Donnie): cut 28.260 to 32.535 (4.275 s); words 28.163 to 32.616; then a silence of 0.170 s, cut at 32.535; file `audio/voice/cuts/D2.09.wav`
  - D2.10 (Sal): cut 32.590 to 36.130 (3.540 s); words 34.723 to 35.770; then a silence of 0.180 s, cut at 36.130; file `audio/voice/cuts/D2.10.wav`
  - D2.11 (Vince): cut 36.190 to 37.210 (1.020 s); words 35.843 to 36.820; then a silence of 0.180 s, cut at 37.210; file `audio/voice/cuts/D2.11.wav`
  - D2.12 (Donnie): cut 37.270 to 39.810 (2.540 s); words 37.043 to 39.443; file `audio/voice/cuts/D2.12.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.3 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 13 of 13 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 12 of 12 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.160 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: kit/addenda/009, section 3: every cut starts and ends in measured silence and what the cuts leave out is silence; the words heard in each cut file decide the rest, and the service's letters no longer pass or fail a cut. by the timing data every word of 13 of 13 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 45.8 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 419 of 419 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 39.840 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 13 of 13 rows (another voice named: none)
  - PASS: each boundary lies in a measured silence found by the words heard: 12 of 12 boundaries lie in a measured silence between the last heard word of one row and the first heard word of the next (no measured silence there, a fault of the scene: none); placed without proof by words, both rows to listen to first: none
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: A FLAG, it fails nothing by itself (kit/addenda/009, section 4): the words heard in each cut file say whether a direction is spoken; before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D2.01 0.01 s against 2.00 s; D2.02 0.80 s against 1.07 s; D2.03 0.00 s against 1.87 s; D2.04 0.00 s against 1.67 s; D2.05 0.00 s against 2.20 s; D2.06 0.00 s against 2.00 s; D2.07 0.00 s against 1.93 s; D2.08 0.00 s against 1.53 s; D2.09 0.00 s against 2.33 s; D2.10 1.44 s against 1.87 s; D2.11 0.00 s against 1.27 s; D2.12 0.00 s against 1.80 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): D2.02, D2.10. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 13 of 13 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.3 dB: 40 dB under the scene's peak) where the scene is not (D2.01 -3.4 dB against -3.4 dB; D2.02 -2.9 dB against -2.9 dB; D2.r01 -18.1 dB against -18.1 dB; D2.03 -5.6 dB against -5.6 dB; D2.04 -3.8 dB against -3.8 dB; D2.05 -4.0 dB against -4.0 dB; D2.06 -1.3 dB against -1.3 dB; D2.07 -10.0 dB against -10.0 dB; D2.08 -2.2 dB against -2.2 dB; D2.09 -6.6 dB against -6.6 dB; D2.10 -2.6 dB against -2.6 dB; D2.11 -3.5 dB against -3.5 dB; D2.12 -1.8 dB against -1.8 dB); files that do not: none
  - FAIL: the words heard in each cut file are the row's own words (speech-to-text, two hearings): STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en); the scene's words were placed by medium.en, which heard 103 of the rows' 103 words in order. 10 of 13 cut files are heard as their row's words (or, a wordless row, with no word of a row beside it). A fault by both hearings: D2.04: the row "A signal for what?"; small.en heard "The signal for what?"; medium.en heard "The signal for what?" (a fault of the take: both hearings hear words of the direction or of another row). Not failed, to listen to first: D2.02: the row "Oh, here we go."; small.en heard "Ah, here we go."; medium.en heard "Ah, here we go." (both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended) | D2.10: the row "Allergies!"; small.en heard "Oooooooh, heh, allergies!"; medium.en heard "Owwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww" (the two hearings differ from the row and from each other: not a failed take, no remake unattended).
- Rows that failed a check: D2.04
- How the cuts were placed: by the scene's measured silences, found by the words medium.en heard on the scene (`kit/addenda/009`, section 3, M22). The scene as heard (STATED by a tool): "Did I ever tell you guys I dated the weather girl? Channel 9. Oh, here we go. True story. Six weeks. And when she pointed at the map on TV, that was a signal. For me. A signal for what? Like if she pointed at the coast, that meant she was thinking about me. Kid, she pointed at the coast because that's where the rain was. That's what she wanted the public to think. Why'd it end? She got transferred. She cried on the air. They said it was allergies. Oooooooh, ha, ha, allergies! You're an idiot. I got it on tape! I'll bring the tape!"
  - after D2.01: the first measured silence after the last word of the row before (the next row opens with a wordless sound); silence 3.260 to 3.420
  - after D2.02: the first measured silence after the last word of the row before (the next row opens with a wordless sound); silence 6.360 to 6.690
  - after D2.r01: the last measured silence before the next row's first word; silence 8.240 to 8.790
  - after D2.03: the last measured silence before the next row's first word; silence 14.360 to 14.670
  - after D2.04: the last measured silence before the next row's first word; silence 15.820 to 16.050
  - after D2.05: the last measured silence before the next row's first word; silence 19.350 to 19.560
  - after D2.06: the last measured silence before the next row's first word; silence 24.440 to 24.600
  - after D2.07: the last measured silence before the next row's first word; silence 26.870 to 27.100
  - after D2.08: the last measured silence before the next row's first word; silence 28.030 to 28.290
  - after D2.09: the first measured silence after the last word of the row before (the next row opens with a wordless sound); silence 32.450 to 32.620
  - after D2.10: the last measured silence before the next row's first word; silence 36.040 to 36.220
  - after D2.11: the last measured silence before the next row's first word; silence 37.120 to 37.300
- Wrong words by a speech-to-text check (`kit/addenda/009`, section 5, M24; faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en; a tool's word, not a hearing): a fault by both hearings: D2.04; to listen to first: 
  - D2.02: the row "Oh, here we go."; small.en heard "Ah, here we go."; medium.en heard "Ah, here we go." (both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended)
  - D2.10: the row "Allergies!"; small.en heard "Oooooooh, heh, allergies!"; medium.en heard "Owwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww" (the two hearings differ from the row and from each other: not a failed take, no remake unattended)
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, cut again (Dec 2, 2026, 3:59:39 AM MT)

- Why: kit/addenda/009, section 3 (the manager's call M22): cut by the scene's measured silences, found by the words heard; the take is not a failed take
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece weather --recut "<why>"`
- Scene: `audio/voice/source/weather.take1.wav` (3824684 bytes, sha256 7622d60b463f0244), 39.840 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): none
- Rows whose cut did not move: D2.01, D2.02, D2.r01, D2.03, D2.04, D2.05, D2.06, D2.07, D2.08, D2.09, D2.10, D2.11, D2.12
- The cuts as they are now (seconds in the scene): 
  - D2.01 (Donnie): cut 0.040 to 3.340 (3.300 s); words 0.080 to 3.280; then a silence of 0.160 s, cut at 3.340; file `audio/voice/cuts/D2.01.wav`
  - D2.02 (Sal): cut 3.390 to 6.480 (3.090 s); words 4.640 to 6.480; then a silence of 0.330 s, cut at 6.525; file `audio/voice/cuts/D2.02.wav`
  - D2.r01 (Vince): cut 6.660 to 8.360 (1.700 s); no words (a wordless sound); then a silence of 0.550 s, cut at 8.515; file `audio/voice/cuts/D2.r01.wav`
  - D2.03 (Donnie): cut 8.760 to 14.480 (5.720 s); words 8.710 to 14.406; then a silence of 0.310 s, cut at 14.515; file `audio/voice/cuts/D2.03.wav`
  - D2.04 (Vince): cut 14.640 to 15.935 (1.295 s); words 14.480 to 15.850; then a silence of 0.230 s, cut at 15.935; file `audio/voice/cuts/D2.04.wav`
  - D2.05 (Donnie): cut 16.020 to 19.455 (3.435 s); words 15.990 to 19.365; then a silence of 0.210 s, cut at 19.455; file `audio/voice/cuts/D2.05.wav`
  - D2.06 (Sal): cut 19.530 to 24.520 (4.990 s); words 19.441 to 24.326; then a silence of 0.160 s, cut at 24.520; file `audio/voice/cuts/D2.06.wav`
  - D2.07 (Donnie): cut 24.570 to 26.985 (2.415 s); words 24.402 to 26.895; then a silence of 0.230 s, cut at 26.985; file `audio/voice/cuts/D2.07.wav`
  - D2.08 (Vince): cut 27.070 to 28.150 (1.080 s); words 27.042 to 28.087; then a silence of 0.260 s, cut at 28.160; file `audio/voice/cuts/D2.08.wav`
  - D2.09 (Donnie): cut 28.260 to 32.535 (4.275 s); words 28.163 to 32.616; then a silence of 0.170 s, cut at 32.535; file `audio/voice/cuts/D2.09.wav`
  - D2.10 (Sal): cut 32.590 to 36.130 (3.540 s); words 34.723 to 35.770; then a silence of 0.180 s, cut at 36.130; file `audio/voice/cuts/D2.10.wav`
  - D2.11 (Vince): cut 36.190 to 37.210 (1.020 s); words 35.843 to 36.820; then a silence of 0.180 s, cut at 37.210; file `audio/voice/cuts/D2.11.wav`
  - D2.12 (Donnie): cut 37.270 to 39.810 (2.540 s); words 37.043 to 39.443; file `audio/voice/cuts/D2.12.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.3 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 13 of 13 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 12 of 12 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.160 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: kit/addenda/009, section 3: every cut starts and ends in measured silence and what the cuts leave out is silence; the words heard in each cut file decide the rest, and the service's letters no longer pass or fail a cut. by the timing data every word of 13 of 13 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 45.8 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 419 of 419 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 39.840 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 13 of 13 rows (another voice named: none)
  - PASS: each boundary lies in a measured silence found by the words heard: 12 of 12 boundaries lie in a measured silence between the last heard word of one row and the first heard word of the next (no measured silence there, a fault of the scene: none); placed without proof by words, both rows to listen to first: none
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: A FLAG, it fails nothing by itself (kit/addenda/009, section 4): the words heard in each cut file say whether a direction is spoken; before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D2.01 0.01 s against 2.00 s; D2.02 0.80 s against 1.07 s; D2.03 0.00 s against 1.87 s; D2.04 0.00 s against 1.67 s; D2.05 0.00 s against 2.20 s; D2.06 0.00 s against 2.00 s; D2.07 0.00 s against 1.93 s; D2.08 0.00 s against 1.53 s; D2.09 0.00 s against 2.33 s; D2.10 1.44 s against 1.87 s; D2.11 0.00 s against 1.27 s; D2.12 0.00 s against 1.80 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): D2.02, D2.10. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 13 of 13 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.3 dB: 40 dB under the scene's peak) where the scene is not (D2.01 -3.4 dB against -3.4 dB; D2.02 -2.9 dB against -2.9 dB; D2.r01 -18.1 dB against -18.1 dB; D2.03 -5.6 dB against -5.6 dB; D2.04 -3.8 dB against -3.8 dB; D2.05 -4.0 dB against -4.0 dB; D2.06 -1.3 dB against -1.3 dB; D2.07 -10.0 dB against -10.0 dB; D2.08 -2.2 dB against -2.2 dB; D2.09 -6.6 dB against -6.6 dB; D2.10 -2.6 dB against -2.6 dB; D2.11 -3.5 dB against -3.5 dB; D2.12 -1.8 dB against -1.8 dB); files that do not: none
  - FAIL: the words heard in each cut file are the row's own words (speech-to-text, two hearings): STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en); the scene's words were placed by medium.en, which heard 103 of the rows' 103 words in order. 10 of 13 cut files are heard as their row's words (or, a wordless row, with no word of a row beside it). A fault by both hearings: D2.02: the row "Oh, here we go."; small.en heard "Ah, here we go."; medium.en heard "Ah, here we go." (a fault of the take: both hearings hear a word missing). Not failed, to listen to first: D2.04: the row "A signal for what?"; small.en heard "The signal for what?"; medium.en heard "The signal for what?" (both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended) | D2.10: the row "Allergies!"; small.en heard "Oooooooh, heh, allergies!"; medium.en heard "Owwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww" (the two hearings differ from the row and from each other: not a failed take, no remake unattended).
- Rows that failed a check: D2.02
- How the cuts were placed: by the scene's measured silences, found by the words medium.en heard on the scene (`kit/addenda/009`, section 3, M22). The scene as heard (STATED by a tool): "Did I ever tell you guys I dated the weather girl? Channel 9. Oh, here we go. True story. Six weeks. And when she pointed at the map on TV, that was a signal. For me. A signal for what? Like if she pointed at the coast, that meant she was thinking about me. Kid, she pointed at the coast because that's where the rain was. That's what she wanted the public to think. Why'd it end? She got transferred. She cried on the air. They said it was allergies. Oooooooh, ha, ha, allergies! You're an idiot. I got it on tape! I'll bring the tape!"
  - after D2.01: the first measured silence after the last word of the row before (the next row opens with a wordless sound); silence 3.260 to 3.420
  - after D2.02: the first measured silence after the last word of the row before (the next row opens with a wordless sound); silence 6.360 to 6.690
  - after D2.r01: the last measured silence before the next row's first word; silence 8.240 to 8.790
  - after D2.03: the last measured silence before the next row's first word; silence 14.360 to 14.670
  - after D2.04: the last measured silence before the next row's first word; silence 15.820 to 16.050
  - after D2.05: the last measured silence before the next row's first word; silence 19.350 to 19.560
  - after D2.06: the last measured silence before the next row's first word; silence 24.440 to 24.600
  - after D2.07: the last measured silence before the next row's first word; silence 26.870 to 27.100
  - after D2.08: the last measured silence before the next row's first word; silence 28.030 to 28.290
  - after D2.09: the first measured silence after the last word of the row before (the next row opens with a wordless sound); silence 32.450 to 32.620
  - after D2.10: the last measured silence before the next row's first word; silence 36.040 to 36.220
  - after D2.11: the last measured silence before the next row's first word; silence 37.120 to 37.300
- Wrong words by a speech-to-text check (`kit/addenda/009`, section 5, M24; faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en; a tool's word, not a hearing): a fault by both hearings: D2.02; to listen to first: 
  - D2.04: the row "A signal for what?"; small.en heard "The signal for what?"; medium.en heard "The signal for what?" (both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended)
  - D2.10: the row "Allergies!"; small.en heard "Oooooooh, heh, allergies!"; medium.en heard "Owwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww" (the two hearings differ from the row and from each other: not a failed take, no remake unattended)
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, cut again (Dec 2, 2026, 4:00:24 AM MT)

- Why: kit/addenda/009, section 3 (the manager's call M22): cut by the scene's measured silences, found by the words heard; the take is not a failed take
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece weather --recut "<why>"`
- Scene: `audio/voice/source/weather.take1.wav` (3824684 bytes, sha256 7622d60b463f0244), 39.840 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): none
- Rows whose cut did not move: D2.01, D2.02, D2.r01, D2.03, D2.04, D2.05, D2.06, D2.07, D2.08, D2.09, D2.10, D2.11, D2.12
- The cuts as they are now (seconds in the scene): 
  - D2.01 (Donnie): cut 0.040 to 3.340 (3.300 s); words 0.080 to 3.280; then a silence of 0.160 s, cut at 3.340; file `audio/voice/cuts/D2.01.wav`
  - D2.02 (Sal): cut 3.390 to 6.480 (3.090 s); words 4.640 to 6.480; then a silence of 0.330 s, cut at 6.525; file `audio/voice/cuts/D2.02.wav`
  - D2.r01 (Vince): cut 6.660 to 8.360 (1.700 s); no words (a wordless sound); then a silence of 0.550 s, cut at 8.515; file `audio/voice/cuts/D2.r01.wav`
  - D2.03 (Donnie): cut 8.760 to 14.480 (5.720 s); words 8.710 to 14.406; then a silence of 0.310 s, cut at 14.515; file `audio/voice/cuts/D2.03.wav`
  - D2.04 (Vince): cut 14.640 to 15.935 (1.295 s); words 14.480 to 15.850; then a silence of 0.230 s, cut at 15.935; file `audio/voice/cuts/D2.04.wav`
  - D2.05 (Donnie): cut 16.020 to 19.455 (3.435 s); words 15.990 to 19.365; then a silence of 0.210 s, cut at 19.455; file `audio/voice/cuts/D2.05.wav`
  - D2.06 (Sal): cut 19.530 to 24.520 (4.990 s); words 19.441 to 24.326; then a silence of 0.160 s, cut at 24.520; file `audio/voice/cuts/D2.06.wav`
  - D2.07 (Donnie): cut 24.570 to 26.985 (2.415 s); words 24.402 to 26.895; then a silence of 0.230 s, cut at 26.985; file `audio/voice/cuts/D2.07.wav`
  - D2.08 (Vince): cut 27.070 to 28.150 (1.080 s); words 27.042 to 28.087; then a silence of 0.260 s, cut at 28.160; file `audio/voice/cuts/D2.08.wav`
  - D2.09 (Donnie): cut 28.260 to 32.535 (4.275 s); words 28.163 to 32.616; then a silence of 0.170 s, cut at 32.535; file `audio/voice/cuts/D2.09.wav`
  - D2.10 (Sal): cut 32.590 to 36.130 (3.540 s); words 34.723 to 35.770; then a silence of 0.180 s, cut at 36.130; file `audio/voice/cuts/D2.10.wav`
  - D2.11 (Vince): cut 36.190 to 37.210 (1.020 s); words 35.843 to 36.820; then a silence of 0.180 s, cut at 37.210; file `audio/voice/cuts/D2.11.wav`
  - D2.12 (Donnie): cut 37.270 to 39.810 (2.540 s); words 37.043 to 39.443; file `audio/voice/cuts/D2.12.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.3 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 13 of 13 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 12 of 12 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.160 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: kit/addenda/009, section 3: every cut starts and ends in measured silence and what the cuts leave out is silence; the words heard in each cut file decide the rest, and the service's letters no longer pass or fail a cut. by the timing data every word of 13 of 13 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 45.8 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 419 of 419 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 39.840 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 13 of 13 rows (another voice named: none)
  - PASS: each boundary lies in a measured silence found by the words heard: 12 of 12 boundaries lie in a measured silence between the last heard word of one row and the first heard word of the next (no measured silence there, a fault of the scene: none); placed without proof by words, both rows to listen to first: none
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: A FLAG, it fails nothing by itself (kit/addenda/009, section 4): the words heard in each cut file say whether a direction is spoken; before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D2.01 0.01 s against 2.00 s; D2.02 0.80 s against 1.07 s; D2.03 0.00 s against 1.87 s; D2.04 0.00 s against 1.67 s; D2.05 0.00 s against 2.20 s; D2.06 0.00 s against 2.00 s; D2.07 0.00 s against 1.93 s; D2.08 0.00 s against 1.53 s; D2.09 0.00 s against 2.33 s; D2.10 1.44 s against 1.87 s; D2.11 0.00 s against 1.27 s; D2.12 0.00 s against 1.80 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): D2.02, D2.10. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 13 of 13 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.3 dB: 40 dB under the scene's peak) where the scene is not (D2.01 -3.4 dB against -3.4 dB; D2.02 -2.9 dB against -2.9 dB; D2.r01 -18.1 dB against -18.1 dB; D2.03 -5.6 dB against -5.6 dB; D2.04 -3.8 dB against -3.8 dB; D2.05 -4.0 dB against -4.0 dB; D2.06 -1.3 dB against -1.3 dB; D2.07 -10.0 dB against -10.0 dB; D2.08 -2.2 dB against -2.2 dB; D2.09 -6.6 dB against -6.6 dB; D2.10 -2.6 dB against -2.6 dB; D2.11 -3.5 dB against -3.5 dB; D2.12 -1.8 dB against -1.8 dB); files that do not: none
  - PASS: the words heard in each cut file are the row's own words (speech-to-text, two hearings): STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en); the scene's words were placed by medium.en, which heard 103 of the rows' 103 words in order. 10 of 13 cut files are heard as their row's words (or, a wordless row, with no word of a row beside it). A fault by both hearings: none. Not failed, to listen to first: D2.02: the row "Oh, here we go."; small.en heard "Ah, here we go."; medium.en heard "Ah, here we go." (both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended) | D2.04: the row "A signal for what?"; small.en heard "The signal for what?"; medium.en heard "The signal for what?" (both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended) | D2.10: the row "Allergies!"; small.en heard "Oooooooh, heh, allergies!"; medium.en heard "Owwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww" (the two hearings differ from the row and from each other: not a failed take, no remake unattended).
- Rows that failed a check: none
- How the cuts were placed: by the scene's measured silences, found by the words medium.en heard on the scene (`kit/addenda/009`, section 3, M22). The scene as heard (STATED by a tool): "Did I ever tell you guys I dated the weather girl? Channel 9. Oh, here we go. True story. Six weeks. And when she pointed at the map on TV, that was a signal. For me. A signal for what? Like if she pointed at the coast, that meant she was thinking about me. Kid, she pointed at the coast because that's where the rain was. That's what she wanted the public to think. Why'd it end? She got transferred. She cried on the air. They said it was allergies. Oooooooh, ha, ha, allergies! You're an idiot. I got it on tape! I'll bring the tape!"
  - after D2.01: the first measured silence after the last word of the row before (the next row opens with a wordless sound); silence 3.260 to 3.420
  - after D2.02: the first measured silence after the last word of the row before (the next row opens with a wordless sound); silence 6.360 to 6.690
  - after D2.r01: the last measured silence before the next row's first word; silence 8.240 to 8.790
  - after D2.03: the last measured silence before the next row's first word; silence 14.360 to 14.670
  - after D2.04: the last measured silence before the next row's first word; silence 15.820 to 16.050
  - after D2.05: the last measured silence before the next row's first word; silence 19.350 to 19.560
  - after D2.06: the last measured silence before the next row's first word; silence 24.440 to 24.600
  - after D2.07: the last measured silence before the next row's first word; silence 26.870 to 27.100
  - after D2.08: the last measured silence before the next row's first word; silence 28.030 to 28.290
  - after D2.09: the first measured silence after the last word of the row before (the next row opens with a wordless sound); silence 32.450 to 32.620
  - after D2.10: the last measured silence before the next row's first word; silence 36.040 to 36.220
  - after D2.11: the last measured silence before the next row's first word; silence 37.120 to 37.300
- Wrong words by a speech-to-text check (`kit/addenda/009`, section 5, M24; faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en; a tool's word, not a hearing): no fault; to listen to first: 
  - D2.02: the row "Oh, here we go."; small.en heard "Ah, here we go."; medium.en heard "Ah, here we go." (both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended)
  - D2.04: the row "A signal for what?"; small.en heard "The signal for what?"; medium.en heard "The signal for what?" (both hearings hear the same other word in a word's place, inside a scene: not a failed take, no remake unattended)
  - D2.10: the row "Allergies!"; small.en heard "Oooooooh, heh, allergies!"; medium.en heard "Owwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww" (the two hearings differ from the row and from each other: not a failed take, no remake unattended)
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)
