# talk.peanut: The peanut in Sal's glass

- Piece: `script/review_set.json`, `peanut`: 6 rows (C6.19, C6.20, C6.21, C6.22, C6.23, C6.24), 318 characters, voiced as one scene (`kit/11-TALK.md`, section 7)
- Voices: Donnie `WnFy9dfFzwMz87nythQR` (Donnie - VR Poker); Sal `KYrdQDcRTyzpYpK3dMOX` (Sal - VR Poker); Vince `C9irrDLknTy8Zt3d9QPK` (Vince - VR Poker)

## Take 1 (Dec 2, 2026, 2:30:45 AM MT)

- Why this call: take 1 of 1
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (tnMiChWTmVJRwwyoEiFx, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - C6.19 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[shouting, amazed] In the glass! He got it in the glass!"
  - C6.20 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[slow, dignified, an appraisal] That is now a three-dollar whiskey with a free peanut."
  - C6.21 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[one short laugh, it escapes him] [chuckles] Heh."
  - C6.22 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[stunned, hushed] Did Vince just laugh?"
  - C6.23 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[shouting, thrilled] Vince laughed! Somebody write it down!"
  - C6.24 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[flat, too fast] No I didn't."
- Credits: planned 140, charged 140 by the API's character-cost header; running total 7539 of 25000. The account read 93740 before and 93740 after (a drop of 0). That is 0.440 credits a character; the stated price is 1
- Answer headers kept: date: Wed, 02 Dec 2026 09:30:37 GMT; request-id: EeyTvuK9ycy5YOkZt8Hx; history-item-id: tnMiChWTmVJRwwyoEiFx; character-cost: 140; content-type: application/json; content-length: 1989416
- Scene kept: `audio/voice/source/peanut.take1.wav` (1482284 bytes, sha256 8d30b242763bcd43); raw 16-bit PCM at 48000 Hz, read as 1 channel: 15.440 s that way, and the timing data's last moment is at 15.520 s (as two channels it would be 7.720 s); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/peanut.take1.json`
- Measured: 15.440 s, 48000 Hz, 1 channel; loudest sample -0.9 dB; true peak -0.9 dB; loudness -17.2 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - C6.19 (Donnie): cut 0.000 to 2.969 (2.969 s); words 0.080 to 2.969; then a silence of 0.120 s, cut at 2.970; file `audio/voice/cuts/C6.19.wav`
  - C6.20 (Sal): cut 2.970 to 9.100 (6.130 s); words 3.120 to 7.400; then a silence of 0.460 s, cut at 9.210; file `audio/voice/cuts/C6.20.wav`
  - C6.21 (Vince): cut 9.410 to 10.088 (0.678 s); words 9.520 to 10.088; then a silence of 0.170 s, cut at 10.115; file `audio/voice/cuts/C6.21.wav`
  - C6.22 (Sal): cut 10.120 to 11.845 (1.725 s); words 10.160 to 11.848; then a silence of 0.110 s, cut at 11.845; file `audio/voice/cuts/C6.22.wav`
  - C6.23 (Donnie): cut 11.845 to 14.565 (2.720 s); words 11.920 to 14.568; then NO SILENCE, cut at the quietest slice, 14.565: that slice (0.01 s) is 39.5 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.080 s; file `audio/voice/cuts/C6.23.wav`
  - C6.24 (Vince): cut 14.565 to 15.440 (0.875 s); words 14.640 to 15.520; file `audio/voice/cuts/C6.24.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -0.9 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 6 of 6 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - FAIL: each cut is placed in silence: 4 of 5 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: after C6.23; the shortest silence that was cut in is 0.000 s; a file that starts or ends on sound: C6.24
  - FAIL: no word is clipped: by the timing data every word of 6 of 6 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 53.3 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (C6.24)
  - FAIL: the timing data covers the words that are said: 139 of 139 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 15.440 s: C6.24; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 6 of 6 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): C6.19 0.05 s against 1.20 s; C6.20 0.14 s against 2.07 s; C6.21 0.00 s against 2.20 s; C6.22 0.01 s against 1.13 s; C6.23 0.07 s against 1.33 s; C6.24 0.08 s against 1.07 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 6 of 6 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-40.9 dB: 40 dB under the scene's peak) where the scene is not (C6.19 -1.0 dB against -1.0 dB; C6.20 -0.9 dB against -0.9 dB; C6.21 -6.2 dB against -6.2 dB; C6.22 -4.6 dB against -4.6 dB; C6.23 -1.3 dB against -1.3 dB; C6.24 -1.6 dB against -1.6 dB); files that do not: none
- Rows that failed a check: C6.23, C6.24
- The files a row are 16-bit WAV at the scene's own rate, each with a 5 ms fade at both ends placed in the silence, kept under `audio/voice/cuts/` (they do not ship). `npm run sound -- ship` encodes each into the two sets the game loads (`audio/FORMAT.json`, key `game`)
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, cut again (Dec 2, 2026, 2:36:02 AM MT)

- Why: the lead's Decision B23: cut, then cut again at no cost (kit/addenda/004) before the scene's one remake is thought of
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece peanut --recut "<why>"`
- Scene: `audio/voice/source/peanut.take1.wav` (1482284 bytes, sha256 8d30b242763bcd43), 15.440 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): none
- Rows whose cut did not move: C6.19, C6.20, C6.21, C6.22, C6.23, C6.24
- The cuts as they are now (seconds in the scene): 
  - C6.19 (Donnie): cut 0.000 to 2.969 (2.969 s); words 0.080 to 2.969; then a silence of 0.120 s, cut at 2.970; file `audio/voice/cuts/C6.19.wav`
  - C6.20 (Sal): cut 2.970 to 9.100 (6.130 s); words 3.120 to 7.400; then a silence of 0.460 s, cut at 9.210; file `audio/voice/cuts/C6.20.wav`
  - C6.21 (Vince): cut 9.410 to 10.088 (0.678 s); words 9.520 to 10.088; then a silence of 0.170 s, cut at 10.115; file `audio/voice/cuts/C6.21.wav`
  - C6.22 (Sal): cut 10.120 to 11.845 (1.725 s); words 10.160 to 11.848; then a silence of 0.110 s, cut at 11.845; file `audio/voice/cuts/C6.22.wav`
  - C6.23 (Donnie): cut 11.845 to 14.565 (2.720 s); words 11.920 to 14.568; then NO SILENCE, cut at the quietest slice, 14.565: that slice (0.01 s) is 39.5 dB under the scene's peak (silence is 40 dB under it), and the gap between the two rows' words by the timing data is 0.080 s; file `audio/voice/cuts/C6.23.wav`
  - C6.24 (Vince): cut 14.565 to 15.440 (0.875 s); words 14.640 to 15.520; file `audio/voice/cuts/C6.24.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -0.9 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 6 of 6 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - FAIL: each cut is placed in silence: 4 of 5 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: after C6.23; the shortest silence that was cut in is 0.000 s; a file that starts or ends on sound: C6.24
  - FAIL: no word is clipped: by the timing data every word of 6 of 6 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 53.3 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (C6.24)
  - FAIL: the timing data covers the words that are said: 139 of 139 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 15.440 s: C6.24; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 6 of 6 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): C6.19 0.05 s against 1.20 s; C6.20 0.14 s against 2.07 s; C6.21 0.00 s against 2.20 s; C6.22 0.01 s against 1.13 s; C6.23 0.07 s against 1.33 s; C6.24 0.08 s against 1.07 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 6 of 6 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-40.9 dB: 40 dB under the scene's peak) where the scene is not (C6.19 -1.0 dB against -1.0 dB; C6.20 -0.9 dB against -0.9 dB; C6.21 -6.2 dB against -6.2 dB; C6.22 -4.6 dB against -4.6 dB; C6.23 -1.3 dB against -1.3 dB; C6.24 -1.6 dB against -1.6 dB); files that do not: none
- Rows that failed a check: C6.23, C6.24
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Every join after the second cut (Dec 2, 2026, 2:40 AM MT; the lead's mail of 2:39 AM MT)

- No call was made and no credits were spent. MEASURED on `audio/voice/source/peanut.take1.wav` (15.440 s) and its timing data. Silence is 40 dB under the scene's peak. The gap is from the end of the last letter of one row to the start of the first letter of the next by the timing data (punctuation not counted); "no number" where a row is a wordless sound or the tool gave none. The level is the quietest 0.01 s slice between the two rows' words, under the scene's peak.

| Join | Gap by the timing data | Quietest 0.01 s slice | Cut in silence |
| --- | --- | --- | --- |
| C6.19 to C6.20 | 0.160 s | 44.3 dB under | yes |
| C6.20 to C6.21 | 2.160 s | 83.4 dB under | yes |
| C6.21 to C6.22 | 0.080 s | 83.4 dB under | yes |
| C6.22 to C6.23 | 0.080 s | 47.5 dB under | yes |
| C6.23 to C6.24 | 0.080 s | 39.5 dB under | NO |

- Joins: 5; with no silence: 1.
- Rows that pass every check (4 of 6): C6.19, C6.20, C6.21, C6.22.
- Rows that fail a check (2): C6.23, C6.24.
- None of the scene's cuts ships: a scene that failed a machine check ships nothing. No remake of the scene is bought and the one-request-a-row road is not taken until the lead says (his mail of 2:39 AM MT); the numbers go to the manager first.
- Listening: UNKNOWN (nobody in the build can hear).

## `peanut.take1.wav` checked again with no call (Dec 2, 2026, 2:59:29 AM MT)

- Why: Decision B30 (the lead, Dec 2, 2026, 2:50 AM MT): the check 'the timing data covers the words that are said' reads letters and digits only, as Decision B11 and kit/addenda/004, section 4, do for 'no word is clipped'; a punctuation mark timed past the end of the take is no failure
- The ledger's row said the checks were not passed (each cut is placed in silence + no word is clipped + the timing data covers the words that are said); they are now NOT PASSED (each cut is placed in silence + no word is clipped). No call was made and no credits were spent. The kept take and its kept timing data were measured again as the checks stand now: `npm run sound -- recheck "<why>"`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -0.9 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 6 of 6 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - FAIL: each cut is placed in silence: 4 of 5 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: after C6.23; the shortest silence that was cut in is 0.000 s; a file that starts or ends on sound: C6.24
  - FAIL: no word is clipped: by the timing data every word of 6 of 6 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 53.3 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (C6.24)
  - PASS: the timing data covers the words that are said: 139 of 139 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 15.440 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): C6.24; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 6 of 6 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): C6.19 0.05 s against 1.20 s; C6.20 0.14 s against 2.07 s; C6.21 0.00 s against 2.20 s; C6.22 0.01 s against 1.13 s; C6.23 0.07 s against 1.33 s; C6.24 0.08 s against 1.07 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 6 of 6 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-40.9 dB: 40 dB under the scene's peak) where the scene is not (C6.19 -1.0 dB against -1.0 dB; C6.20 -0.9 dB against -0.9 dB; C6.21 -6.2 dB against -6.2 dB; C6.22 -4.6 dB against -4.6 dB; C6.23 -1.3 dB against -1.3 dB; C6.24 -1.6 dB against -1.6 dB); files that do not: none
- Rows that failed a check: C6.23, C6.24
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, cut again (Dec 2, 2026, 3:57:53 AM MT)

- Why: kit/addenda/009, section 3 (the manager's call M22): cut by the scene's measured silences, found by the words heard; the take is not a failed take
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece peanut --recut "<why>"`
- Scene: `audio/voice/source/peanut.take1.wav` (1482284 bytes, sha256 8d30b242763bcd43), 15.440 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): 
  - C6.19: 0.000 to 2.969 before; 0.000 to 2.820 now (its words run 0.080 to 2.969 by the timing data)
  - C6.20: 2.970 to 9.100 before; 2.950 to 7.200 now (its words run 3.120 to 7.400 by the timing data)
  - C6.21: 9.410 to 10.088 before; 7.350 to 9.890 now (its words run 9.520 to 10.088 by the timing data)
  - C6.22: 10.120 to 11.845 before; 10.120 to 11.760 now (its words run 10.160 to 11.848 by the timing data)
  - C6.23: 11.845 to 14.565 before; 11.820 to 14.465 now (its words run 11.920 to 14.568 by the timing data)
  - C6.24: 14.565 to 15.440 before; 14.500 to 15.440 now (its words run 14.640 to 15.520 by the timing data)
- Rows whose cut did not move: none
- The cuts as they are now (seconds in the scene): 
  - C6.19 (Donnie): cut 0.000 to 2.820 (2.820 s); words 0.080 to 2.969; then a silence of 0.280 s, cut at 2.840; file `audio/voice/cuts/C6.19.wav`
  - C6.20 (Sal): cut 2.950 to 7.200 (4.250 s); words 3.120 to 7.400; then a silence of 0.300 s, cut at 7.230; file `audio/voice/cuts/C6.20.wav`
  - C6.21 (Vince): cut 7.350 to 9.890 (2.540 s); words 9.520 to 10.088; then a silence of 0.380 s, cut at 9.960; file `audio/voice/cuts/C6.21.wav`
  - C6.22 (Sal): cut 10.120 to 11.760 (1.640 s); words 10.160 to 11.848; then a silence of 0.180 s, cut at 11.760; file `audio/voice/cuts/C6.22.wav`
  - C6.23 (Donnie): cut 11.820 to 14.465 (2.645 s); words 11.920 to 14.568; then a silence of 0.130 s, cut at 14.465; file `audio/voice/cuts/C6.23.wav`
  - C6.24 (Vince): cut 14.500 to 15.440 (0.940 s); words 14.640 to 15.520; file `audio/voice/cuts/C6.24.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -0.9 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 6 of 6 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 5 of 5 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.130 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: kit/addenda/009, section 3: every cut starts and ends in measured silence and what the cuts leave out is silence; the words heard in each cut file decide the rest, and the service's letters no longer pass or fail a cut. by the timing data every word of 6 of 6 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 50.0 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 139 of 139 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 15.440 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): C6.24; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 6 of 6 rows (another voice named: none)
  - PASS: each boundary lies in a measured silence found by the words heard: 5 of 5 boundaries lie in a measured silence between the last heard word of one row and the first heard word of the next (no measured silence there, a fault of the scene: none); placed without proof by words, both rows to listen to first: none
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: A FLAG, it fails nothing by itself (kit/addenda/009, section 4): the words heard in each cut file say whether a direction is spoken; before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): C6.19 0.05 s against 1.20 s; C6.20 0.14 s against 2.07 s; C6.21 1.42 s against 2.20 s; C6.22 0.01 s against 1.13 s; C6.23 0.07 s against 1.33 s; C6.24 0.11 s against 1.07 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): C6.21. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 6 of 6 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-40.9 dB: 40 dB under the scene's peak) where the scene is not (C6.19 -1.0 dB against -1.0 dB; C6.20 -0.9 dB against -0.9 dB; C6.21 -1.6 dB against -1.6 dB; C6.22 -4.6 dB against -4.6 dB; C6.23 -1.3 dB against -1.3 dB; C6.24 -1.6 dB against -1.6 dB); files that do not: none
  - FAIL: the words heard in each cut file are the row's own words (speech-to-text, two hearings): STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en); the scene's words were placed by small.en, which heard 34 of the rows' 34 words in order. 4 of 6 cut files are heard as their row's words (or, a wordless row, with no word of a row beside it). A fault by both hearings: C6.20: the row "That is now a three-dollar whiskey with a free peanut."; small.en heard "That is now a $3 whiskey with a free peanut."; medium.en heard "That is now a $3 whiskey with a free peanut." (a fault of the take: both hearings hear a word missing) | C6.21: the row "Heh."; small.en heard "Heh, heh, heh, heh."; medium.en heard "Heh, heh, heh, heh." (a fault of the take: both hearings hear a word said twice). Not failed, to listen to first: none.
- Rows that failed a check: C6.20, C6.21
- How the cuts were placed: by the scene's measured silences, found by the words small.en heard on the scene (`kit/addenda/009`, section 3, M22). The scene as heard (STATED by a tool): "In the glass! He got it in the glass! That is now a three dollar whiskey with a free peanut. Heh, heh, heh, heh. Did Vince just laugh? Vince laughed! Somebody write it down! No, I didn't."
  - after C6.19: the last measured silence before the next row's first word; silence 2.700 to 2.980
  - after C6.20: the first measured silence after the last word of the row before (the next row opens with a wordless sound); silence 7.080 to 7.380
  - after C6.21: the last measured silence before the next row's first word; silence 9.770 to 10.150
  - after C6.22: the last measured silence before the next row's first word; silence 11.670 to 11.850
  - after C6.23: the last measured silence before the next row's first word; silence 14.400 to 14.530
- Wrong words by a speech-to-text check (`kit/addenda/009`, section 5, M24; faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en; a tool's word, not a hearing): a fault by both hearings: C6.20, C6.21; to listen to first: none
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, cut again (Dec 2, 2026, 3:59:40 AM MT)

- Why: kit/addenda/009, section 3 (the manager's call M22): cut by the scene's measured silences, found by the words heard; the take is not a failed take
- No call was made and no credits were spent. The kept scene and its kept timing data were measured and cut again: `npm run sound -- scene --piece peanut --recut "<why>"`
- Scene: `audio/voice/source/peanut.take1.wav` (1482284 bytes, sha256 8d30b242763bcd43), 15.440 s
- Rows cut again, with their times before and after (seconds in the scene; `kit/addenda/004-voice-cuts.md`): none
- Rows whose cut did not move: C6.19, C6.20, C6.21, C6.22, C6.23, C6.24
- The cuts as they are now (seconds in the scene): 
  - C6.19 (Donnie): cut 0.000 to 2.820 (2.820 s); words 0.080 to 2.969; then a silence of 0.280 s, cut at 2.840; file `audio/voice/cuts/C6.19.wav`
  - C6.20 (Sal): cut 2.950 to 7.200 (4.250 s); words 3.120 to 7.400; then a silence of 0.300 s, cut at 7.230; file `audio/voice/cuts/C6.20.wav`
  - C6.21 (Vince): cut 7.350 to 9.890 (2.540 s); words 9.520 to 10.088; then a silence of 0.380 s, cut at 9.960; file `audio/voice/cuts/C6.21.wav`
  - C6.22 (Sal): cut 10.120 to 11.760 (1.640 s); words 10.160 to 11.848; then a silence of 0.180 s, cut at 11.760; file `audio/voice/cuts/C6.22.wav`
  - C6.23 (Donnie): cut 11.820 to 14.465 (2.645 s); words 11.920 to 14.568; then a silence of 0.130 s, cut at 14.465; file `audio/voice/cuts/C6.23.wav`
  - C6.24 (Vince): cut 14.500 to 15.440 (0.940 s); words 14.640 to 15.520; file `audio/voice/cuts/C6.24.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -0.9 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 6 of 6 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 5 of 5 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.130 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: kit/addenda/009, section 3: every cut starts and ends in measured silence and what the cuts leave out is silence; the words heard in each cut file decide the rest, and the service's letters no longer pass or fail a cut. by the timing data every word of 6 of 6 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 50.0 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 139 of 139 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 15.440 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): C6.24; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 6 of 6 rows (another voice named: none)
  - PASS: each boundary lies in a measured silence found by the words heard: 5 of 5 boundaries lie in a measured silence between the last heard word of one row and the first heard word of the next (no measured silence there, a fault of the scene: none); placed without proof by words, both rows to listen to first: none
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: A FLAG, it fails nothing by itself (kit/addenda/009, section 4): the words heard in each cut file say whether a direction is spoken; before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): C6.19 0.05 s against 1.20 s; C6.20 0.14 s against 2.07 s; C6.21 1.42 s against 2.20 s; C6.22 0.01 s against 1.13 s; C6.23 0.07 s against 1.33 s; C6.24 0.11 s against 1.07 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): C6.21. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 6 of 6 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-40.9 dB: 40 dB under the scene's peak) where the scene is not (C6.19 -1.0 dB against -1.0 dB; C6.20 -0.9 dB against -0.9 dB; C6.21 -1.6 dB against -1.6 dB; C6.22 -4.6 dB against -4.6 dB; C6.23 -1.3 dB against -1.3 dB; C6.24 -1.6 dB against -1.6 dB); files that do not: none
  - PASS: the words heard in each cut file are the row's own words (speech-to-text, two hearings): STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en); the scene's words were placed by small.en, which heard 34 of the rows' 34 words in order. 6 of 6 cut files are heard as their row's words (or, a wordless row, with no word of a row beside it). A fault by both hearings: none. Not failed, to listen to first: none.
- Rows that failed a check: none
- How the cuts were placed: by the scene's measured silences, found by the words small.en heard on the scene (`kit/addenda/009`, section 3, M22). The scene as heard (STATED by a tool): "In the glass! He got it in the glass! That is now a three dollar whiskey with a free peanut. Heh, heh, heh, heh. Did Vince just laugh? Vince laughed! Somebody write it down! No, I didn't."
  - after C6.19: the last measured silence before the next row's first word; silence 2.700 to 2.980
  - after C6.20: the first measured silence after the last word of the row before (the next row opens with a wordless sound); silence 7.080 to 7.380
  - after C6.21: the last measured silence before the next row's first word; silence 9.770 to 10.150
  - after C6.22: the last measured silence before the next row's first word; silence 11.670 to 11.850
  - after C6.23: the last measured silence before the next row's first word; silence 14.400 to 14.530
- Wrong words by a speech-to-text check (`kit/addenda/009`, section 5, M24; faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en; a tool's word, not a hearing): no fault; to listen to first: none
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## On Brandon's note: the rows C6.20 and C6.21 in one call (bought Dec 2, 2026, 1:43:36 PM MT; measured Dec 2, 2026, 1:45:36 PM MT)

- Why this call: on a note, new take for rows C6.20 and C6.21: Brandon's note, Dec 2, 2026, about 12:30 PM MT (kit/addenda/012, M56)
- What is kept of it: only the new cut of C6.21, and only if every check and every mark passes. C6.20 was sent as it stands so that the laugh follows its line in the scene's order; its new cut lies in a work folder and is not kept, and its shipped cut is not touched
- The new cut of C6.21 as it came, before any levelling (MEASURED): 3.205 s, peak -0.9 dB, -20.3 LUFS
- The manager's pass marks on that cut (MEASURED): PASSED: laugh: one unbroken run: the longest unbroken run is 0.49 s (at least 0.3 s asked); 5 runs: 0.03 to 0.05 s (0.02 s); 0.39 to 0.63 s (0.24 s); 1.01 to 1.35 s (0.34 s); 1.76 to 2.25 s (0.49 s); 2.61 to 2.89 s (0.28 s); counted in slices of 10 ms within 25 dB of the loudest slice, dips under 0.15 s joined; MISSED: laugh: no silence inside: the widest silence between the first and the last sound is 0.41 s (under 0.3 s asked); the silences: 0.34, 0.38, 0.41, 0.36 s; MISSED: laugh: length: the cut is 3.205 s long (no longer than 3 s asked)
- NOT KEPT: a check or a mark was missed; `audio/voice/cuts/C6.21.wav` is as it was (sha256 6de8c71f5ba6007c)
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (QKBwPFEnIHoHX4zeyGZh, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - C6.20 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[slow, dignified, an appraisal] That is now a three-dollar whiskey with a free peanut."
  - C6.21 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[laughing, caught off guard, quick] [laughs] Heh."
- Credits: planned 60, charged 59 (the ledger's row of Dec 2, 2026, 1:43:36 PM MT); running total 10836 of 25000
- Answer headers kept: date: Wed, 02 Dec 2026 20:43:36 GMT; request-id: uKAJRsI2R73YET8EVb9z; history-item-id: QKBwPFEnIHoHX4zeyGZh; character-cost: 59; content-type: application/json; content-length: 937244
- Measured after the call, with no second call: the speech-to-text tool did not run as the take came back, so the kept take and its kept timing data were measured by `npm run sound -- scene --piece peanut --note --measure`
- Scene kept: `audio/voice/source/peanut.note.take1.wav` (698924 bytes, sha256 df543af3d10b2262). Timing data kept: `audio/voice/source/peanut.note.take1.json`
- Measured: 7.280 s, 48000 Hz, 1 channel; loudest sample -0.9 dB; true peak -0.9 dB; loudness -20.6 LUFS
- The cuts (seconds in the scene): 
  - C6.20 Sal: 0.160 to 4.075 (3.915 s), then silence 0.050 s
  - C6.21 Vince: 4.075 to 7.280 (3.205 s)
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6), and the marks:
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -0.9 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 2 of 2 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 1 of 1 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.050 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: kit/addenda/009, section 3: every cut starts and ends in measured silence and what the cuts leave out is silence; the words heard in each cut file decide the rest, and the service's letters no longer pass or fail a cut. by the timing data every word of 2 of 2 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 61.8 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 49 of 49 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 7.280 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 2 of 2 rows (another voice named: none)
  - PASS: each boundary lies in a measured silence found by the words heard: 1 of 1 boundaries lie in a measured silence between the last heard word of one row and the first heard word of the next (no measured silence there, a fault of the scene: none); placed without proof by words, both rows to listen to first: none
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: A FLAG, it fails nothing by itself (kit/addenda/009, section 4): the words heard in each cut file say whether a direction is spoken; before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): C6.20 0.05 s against 2.07 s; C6.21 2.06 s against 2.33 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): C6.21. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 2 of 2 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-40.9 dB: 40 dB under the scene's peak) where the scene is not (C6.20 -2.6 dB against -2.6 dB; C6.21 -0.9 dB against -0.9 dB); files that do not: none
  - PASS: the words heard in each cut file are the row's own words (speech-to-text, two hearings): STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en); the scene's words were placed by small.en, which heard 12 of the rows' 12 words in order. 2 of 2 cut files are heard as their row's words (or, a wordless row, with no word of a row beside it). A fault by both hearings: none. Not failed, to listen to first: none.
  - PASS: mark, laugh: one unbroken run: the longest unbroken run is 0.49 s (at least 0.3 s asked); 5 runs: 0.03 to 0.05 s (0.02 s); 0.39 to 0.63 s (0.24 s); 1.01 to 1.35 s (0.34 s); 1.76 to 2.25 s (0.49 s); 2.61 to 2.89 s (0.28 s); counted in slices of 10 ms within 25 dB of the loudest slice, dips under 0.15 s joined
  - FAIL: mark, laugh: no silence inside: the widest silence between the first and the last sound is 0.41 s (under 0.3 s asked); the silences: 0.34, 0.38, 0.41, 0.36 s
  - FAIL: mark, laugh: length: the cut is 3.205 s long (no longer than 3 s asked)
- Rows that failed a check: none
- The scene as heard (STATED by a tool, small.en): "That is now a three-dollar whiskey with a free peanut. Heh, heh, heh, heh, heh."
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## On Brandon's note: the rows C6.20 and C6.21 in one call, the remake (bought Dec 2, 2026, 1:46:56 PM MT; measured Dec 2, 2026, 1:47:28 PM MT)

- Why this call: on a note, remake for rows C6.20 and C6.21: mark, laugh: no silence inside (0.41 s) + mark, laugh: length (3.205 s)
- What is kept of it: only the new cut of C6.21, and only if every check and every mark passes. C6.20 was sent as it stands so that the laugh follows its line in the scene's order; its new cut lies in a work folder and is not kept, and its shipped cut is not touched
- The new cut of C6.21 as it came, before any levelling (MEASURED): 2.220 s, peak -0.8 dB, -18.7 LUFS
- The manager's pass marks on that cut (MEASURED): PASSED: laugh: one unbroken run: the longest unbroken run is 0.45 s (at least 0.3 s asked); 3 runs: 0.10 to 0.45 s (0.35 s); 0.98 to 1.17 s (0.19 s); 1.56 to 2.01 s (0.45 s); counted in slices of 10 ms within 25 dB of the loudest slice, dips under 0.15 s joined; MISSED: laugh: no silence inside: the widest silence between the first and the last sound is 0.53 s (under 0.3 s asked); the silences: 0.53, 0.39 s; PASSED: laugh: length: the cut is 2.220 s long (no longer than 3 s asked)
- NOT KEPT: a check or a mark was missed; `audio/voice/cuts/C6.21.wav` is as it was (sha256 6de8c71f5ba6007c)
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (6CkAcEbPtVJNEZ0M6jSH, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - C6.20 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[slow, dignified, an appraisal] That is now a three-dollar whiskey with a free peanut."
  - C6.21 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[laughing, caught off guard, quick] [laughs] Heh."
- Credits: planned 60, charged 59 (the ledger's row of Dec 2, 2026, 1:46:56 PM MT); running total 10895 of 25000
- Answer headers kept: date: Wed, 02 Dec 2026 20:46:57 GMT; request-id: Cbu289GjoZpmWT6MDsO3; history-item-id: 6CkAcEbPtVJNEZ0M6jSH; character-cost: 59; content-type: application/json; content-length: 1131755
- Measured after the call, with no second call: the speech-to-text tool did not run as the take came back, so the kept take and its kept timing data were measured by `npm run sound -- scene --piece peanut --note --measure`
- Scene kept: `audio/voice/source/peanut.note.take1.remake.wav` (844844 bytes, sha256 ceed062cee851e32). Timing data kept: `audio/voice/source/peanut.note.take1.remake.json`
- Measured: 8.800 s, 48000 Hz, 1 channel; loudest sample -0.6 dB; true peak -0.5 dB; loudness -21.1 LUFS
- The cuts (seconds in the scene): 
  - C6.20 Sal: 0.090 to 6.345 (6.255 s), then silence 0.110 s
  - C6.21 Vince: 6.370 to 8.590 (2.220 s)
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6), and the marks:
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -0.6 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 2 of 2 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 1 of 1 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.110 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: kit/addenda/009, section 3: every cut starts and ends in measured silence and what the cuts leave out is silence; the words heard in each cut file decide the rest, and the service's letters no longer pass or fail a cut. by the timing data every word of 2 of 2 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 42.9 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 49 of 49 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 8.800 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 2 of 2 rows (another voice named: none)
  - PASS: each boundary lies in a measured silence found by the words heard: 1 of 1 boundaries lie in a measured silence between the last heard word of one row and the first heard word of the next (no measured silence there, a fault of the scene: none); placed without proof by words, both rows to listen to first: after C6.20
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: A FLAG, it fails nothing by itself (kit/addenda/009, section 4): the words heard in each cut file say whether a direction is spoken; before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): C6.20 0.12 s against 2.07 s; C6.21 0.96 s against 2.33 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 2 of 2 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-40.6 dB: 40 dB under the scene's peak) where the scene is not (C6.20 -0.6 dB against -0.6 dB; C6.21 -0.8 dB against -0.8 dB); files that do not: none
  - PASS: the words heard in each cut file are the row's own words (speech-to-text, two hearings): STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en); the scene's words were placed by small.en, which heard 11 of the rows' 12 words in order. 2 of 2 cut files are heard as their row's words (or, a wordless row, with no word of a row beside it). A fault by both hearings: none. Not failed, to listen to first: C6.20: the row "That is now a three-dollar whiskey with a free peanut."; small.en heard "That is now a $3 whiskey with a free peanut." (passed); a join of this row was placed without proof by words | C6.21: the row "Heh."; small.en heard "Heh. Heh. Heh." (passed); a join of this row was placed without proof by words.
  - PASS: mark, laugh: one unbroken run: the longest unbroken run is 0.45 s (at least 0.3 s asked); 3 runs: 0.10 to 0.45 s (0.35 s); 0.98 to 1.17 s (0.19 s); 1.56 to 2.01 s (0.45 s); counted in slices of 10 ms within 25 dB of the loudest slice, dips under 0.15 s joined
  - FAIL: mark, laugh: no silence inside: the widest silence between the first and the last sound is 0.53 s (under 0.3 s asked); the silences: 0.53, 0.39 s
  - PASS: mark, laugh: length: the cut is 2.220 s long (no longer than 3 s asked)
- Rows that failed a check: none
- The scene as heard (STATED by a tool, small.en): "That is now a three dollar whiskey with a free peanut."
  - C6.20: the row "That is now a three-dollar whiskey with a free peanut."; small.en heard "That is now a $3 whiskey with a free peanut." (passed); a join of this row was placed without proof by words
  - C6.21: the row "Heh."; small.en heard "Heh. Heh. Heh." (passed); a join of this row was placed without proof by words
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## On Brandon's note: the laugh with no word, rows C6.20 and C6.21, in one call (kit/addenda/013, M65) (bought Dec 2, 2026, 3:20:57 PM MT; measured Dec 2, 2026, 3:22:08 PM MT)

- Why this call: on a note, new take for the laugh with no word, rows C6.20 and C6.21: Brandon's note, Dec 2, 2026, about 12:30 PM MT (kit/addenda/013, M65)
- What is kept of it: only the new cut of C6.21, and only if every check and every mark passes. C6.20 was sent as it stands so that the laugh follows its line in the scene's order; its new cut lies in a work folder and is not kept, and its shipped cut is not touched
- The new cut of C6.21 as it came, before any levelling (MEASURED): 5.230 s, peak -0.4 dB, -20.0 LUFS
- The manager's pass marks on that cut (MEASURED): PASSED: laugh: one unbroken run: the longest unbroken run is 0.52 s (at least 0.3 s asked); 9 runs: 0.03 to 0.05 s (0.02 s); 0.40 to 0.92 s (0.52 s); 1.10 to 1.17 s (0.07 s); 1.57 to 1.99 s (0.42 s); 2.23 to 2.37 s (0.14 s); 2.62 to 3.06 s (0.44 s); 3.33 to 3.40 s (0.07 s); 3.82 to 4.16 s (0.34 s); 4.93 to 5.01 s (0.08 s); counted in slices of 10 ms within 25 dB of the loudest slice, each slice by its mean level, dips under 0.15 s joined; MISSED: laugh: no silence inside: the widest silence between the first and the last sound is 0.77 s (under 0.3 s asked); the silences: 0.35, 0.18, 0.40, 0.24, 0.25, 0.27, 0.42, 0.77 s; MISSED: laugh: length: the cut is 5.230 s long (no longer than 4 s asked)
- NOT KEPT: a check or a mark was missed; `audio/voice/cuts/C6.21.wav` is as it was (sha256 6de8c71f5ba6007c)
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (kcVfzlWluRs1Or8u7WSd, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - C6.20 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[slow, dignified, an appraisal] That is now a three-dollar whiskey with a free peanut."
  - C6.21 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[a real laugh, caught off guard, three beats] ..."
- Credits: planned 60, charged 59 (the ledger's row of Dec 2, 2026, 3:20:57 PM MT); running total 10954 of 25000
- Answer headers kept: date: Wed, 02 Dec 2026 22:20:57 GMT; request-id: 8oEHGDETdKJyiRqRdshg; history-item-id: kcVfzlWluRs1Or8u7WSd; character-cost: 59; content-type: application/json; content-length: 1182981
- Measured after the call, with no second call: the speech-to-text tool did not run as the take came back, so the kept take and its kept timing data were measured by `npm run sound -- scene --piece peanut --note --measure`
- Scene kept: `audio/voice/source/peanut.note.wordless.wav` (883244 bytes, sha256 73cc5038dabc2a83). Timing data kept: `audio/voice/source/peanut.note.wordless.json`
- Measured: 9.200 s, 48000 Hz, 1 channel; loudest sample -0.4 dB; true peak -0.4 dB; loudness -20.9 LUFS
- The cuts (seconds in the scene): 
  - C6.20 Sal: 0.070 to 3.960 (3.890 s), then silence 0.080 s
  - C6.21 Vince: 3.970 to 9.200 (5.230 s)
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6), and the marks:
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -0.4 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 2 of 2 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 1 of 1 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.080 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: kit/addenda/009, section 3: every cut starts and ends in measured silence and what the cuts leave out is silence; the words heard in each cut file decide the rest, and the service's letters no longer pass or fail a cut. by the timing data every word of 2 of 2 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 56.5 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 45 of 45 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 9.200 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 2 of 2 rows (another voice named: none)
  - PASS: each boundary lies in a measured silence found by the words heard: 1 of 1 boundaries lie in a measured silence between the last heard word of one row and the first heard word of the next (no measured silence there, a fault of the scene: none); placed without proof by words, both rows to listen to first: none
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: A FLAG, it fails nothing by itself (kit/addenda/009, section 4): the words heard in each cut file say whether a direction is spoken; before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): C6.20 0.06 s against 2.07 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 2 of 2 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-40.4 dB: 40 dB under the scene's peak) where the scene is not (C6.20 -3.2 dB against -3.2 dB; C6.21 -0.4 dB against -0.4 dB); files that do not: none
  - PASS: the words heard in each cut file are the row's own words (speech-to-text, two hearings): STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en); the scene's words were placed by small.en, which heard 11 of the rows' 12 words in order. 2 of 2 cut files are heard as their row's words (or, a wordless row, with no word of a row beside it). A fault by both hearings: none. Not failed, to listen to first: none.
  - PASS: mark, laugh: one unbroken run: the longest unbroken run is 0.52 s (at least 0.3 s asked); 9 runs: 0.03 to 0.05 s (0.02 s); 0.40 to 0.92 s (0.52 s); 1.10 to 1.17 s (0.07 s); 1.57 to 1.99 s (0.42 s); 2.23 to 2.37 s (0.14 s); 2.62 to 3.06 s (0.44 s); 3.33 to 3.40 s (0.07 s); 3.82 to 4.16 s (0.34 s); 4.93 to 5.01 s (0.08 s); counted in slices of 10 ms within 25 dB of the loudest slice, each slice by its mean level, dips under 0.15 s joined
  - FAIL: mark, laugh: no silence inside: the widest silence between the first and the last sound is 0.77 s (under 0.3 s asked); the silences: 0.35, 0.18, 0.40, 0.24, 0.25, 0.27, 0.42, 0.77 s
  - FAIL: mark, laugh: length: the cut is 5.230 s long (no longer than 4 s asked)
- Rows that failed a check: none
- The scene as heard (STATED by a tool, small.en): "That is now a three dollar whiskey with a free peanut."
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Vince's laugh on Brandon's word of Dec 4, 2026: call 1 of 4, road b (bought Dec 4, 2026, 11:51:26 PM MT; measured Dec 4, 2026, 11:52:07 PM MT)

- Why this call (written and committed before it, `pipeline/sound/laugh-roads.json`): Road b first, because it is the only shape with evidence in this build: the three laughs Brandon passed were each sent as a direction, a laugh tag and then words, and none of them is parted by a silence of 0.3 s (MEASURED on the shipped cuts, each slice by its mean level: D2.10 one unbroken run of 1.76 s before its word at 2.13 s; D1.14 a run of 0.83 s, a dip of 0.26 s, then sound to the end, its words from 1.83 s; D2.78 one run of 1.76 s with its words from 0.36 s), while all four sendings of C6.21, with the word "Heh." or with no word, came back as short sounds parted by silences; the direction is modelled on D2.10's, the one with the longest laugh before its word.
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (6wYIXBdoENt2a1LuYxZj, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - C6.20 (Sal, `KYrdQDcRTyzpYpK3dMOX`): "[slow, dignified, an appraisal] That is now a three-dollar whiskey with a free peanut."
  - C6.21 (Vince, `C9irrDLknTy8Zt3d9QPK`): "[laughing hard, caught off guard, can barely say it] [laughs] Get out of here!"
- The words of C6.21 that are cut away and never ship: "Get out of here!"
- Credits: planned 73, charged 72 (the ledger's row of Dec 4, 2026, 11:51:26 PM MT); this job 72 of its ceiling of 300; running total 11026 of 25000
- Scene kept: `audio/voice/source/peanut.note.laugh1.wav` (775724 bytes, sha256 6de13a2fa0372297), 8.080 s; loudest sample -0.1 dB; true peak -0.1 dB; -16.9 LUFS (MEASURED). Timing data kept: `audio/voice/source/peanut.note.laugh1.json`
- The scene as heard (STATED by a tool, small.en): "That is now a $3 whiskey with a free peanut. Ha ha ha! Get out of here!"
- The laugh's cut (MEASURED): 4.370 to 5.810 s of the scene, 1.440 s. It starts after the measured silence of 4.130 to 4.400 s that follows C6.20's last word. It ends in the measured silence of 0.14 s (1.41 to 1.55 s) that lies before the first word
- Where the first word that is cut away starts, in seconds of the work cut (the earliest is used: 1.580 s): 2.350 s by the service's letter time of the first spoken letter; 2.350 s by the start of the row's words as the scene's cutter placed them; 1.580 s by small.en's time of the first word it hears in the work cut ("Get"); 1.580 s by medium.en's time of the first word it hears in the work cut ("Get")
- Ends tried, each heard by both hearings (the latest end at which no word is heard is the one used): 1.440 s: no word (small.en "Hahaha!", medium.en "Hahaha!"); 0.950 s: no word (small.en "HAHA", medium.en "Ha ha!")
- Its runs of sound (MEASURED; slices of 10 ms within 25 dB of the cut's loudest slice, each slice by its mean level, dips under 0.15 s joined): 0.24 to 0.59 s, 0.81 to 0.93 s, 1.25 to 1.42 s
- The five marks, read on that cut alone, and the scene's checks that are about it:
  - PASSED: no clipping: 0 runs of 3 or more samples at full scale
  - PASSED: not silent: the scene's loudest peak is -0.1 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASSED: the laugh's cut starts after a measured silence after the last word of the row before: the measured silence after the last release of the row before: a sound of 0.06 s stands 0.06 s after that row's sound and 0.27 s before the next sound, so it is kept with the row before (M81; the next row opens with a wordless sound); silence 4.130 to 4.400 s of the scene (0.270 s), cut at 4.265 s
  - MISSED: mark 1, laugh: one unbroken run: the longest unbroken run is 0.35 s (at least 0.8 s asked); 3 runs: 0.24 to 0.59 s (0.35 s); 0.81 to 0.93 s (0.12 s); 1.25 to 1.42 s (0.17 s); counted in slices of 10 ms within 25 dB of the loudest slice, each slice by its mean level, dips under 0.15 s joined
  - MISSED: mark 2, laugh: no silence inside: the widest silence between the first and the last sound is 0.32 s (under 0.3 s asked); the silences: 0.22, 0.32 s
  - PASSED: mark 3, laugh: length: the cut is 1.440 s long (at least 1.2 s and no longer than 4 s asked)
  - PASSED: mark 4, laugh: no word heard: small.en heard "Hahaha!"; medium.en heard "Hahaha!". No word of the direction, of the row before or of the words cut away is heard; only laugh syllables or nothing. STATED by a tool, not a hearing
  - PASSED: mark 5, laugh: peak and loudness: true peak -0.1 dB, turned down by 0.9 dB to ship at or under -1 dB (the rule of every voice cut: `ship` holds mix.truePeakMaxDb); loudness -18.0 LUFS, which the game brings to mix.voiceLufs by the list's number; loudest sample -0.1 dB; 0 runs at full scale. The shipped files are measured again by `ship` and read back
- Written down and counted for nothing here, because they are about the two work cuts with the words still in them, which do not ship:
  - PASS: every row has its own file with sound in it: 2 of 2 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 1 of 1 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.270 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: kit/addenda/009, section 3: every cut starts and ends in measured silence and what the cuts leave out is silence; the words heard in each cut file decide the rest, and the service's letters no longer pass or fail a cut. by the timing data every word of 2 of 2 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 58.6 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 58 of 58 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 8.080 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 2 of 2 rows (another voice named: none)
  - PASS: each boundary lies in a measured silence found by the words heard: 1 of 1 boundaries lie in a measured silence between the last heard word of one row and the first heard word of the next (no measured silence there, a fault of the scene: none); placed without proof by words, both rows to listen to first: none
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: A FLAG, it fails nothing by itself (kit/addenda/009, section 4): the words heard in each cut file say whether a direction is spoken; before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): C6.20 0.06 s against 2.07 s; C6.21 1.52 s against 3.47 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 2 of 2 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-40.1 dB: 40 dB under the scene's peak) where the scene is not (C6.20 -2.0 dB against -2.0 dB; C6.21 -0.1 dB against -0.1 dB); files that do not: none
  - PASS: the words heard in each cut file are the row's own words (speech-to-text, two hearings): STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en); the scene's words were placed by small.en, which heard 15 of the rows' 15 words in order. 1 of 2 cut files are heard as their row's words (or, a wordless row, with no word of a row beside it). A fault by both hearings: none. Not failed, to listen to first: C6.21: the row "Heh."; small.en heard "Hahaha! Get outta here!"; medium.en heard "Ha ha! Get out of here!" (the two hearings differ from the row and from each other: not a failed take, no remake unattended).
- NOT KEPT: a mark was missed; `audio/voice/cuts/C6.21.wav` is as it was (sha256 6de8c71f5ba6007c). The take and its cut stay under `audio/voice/source/` and the work folder
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)
