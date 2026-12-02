# talk.A5.07: One hand at the table: the row A5.07, made alone

- Piece: `script/review_set.json`, `A5.07`: 1 rows (A5.07), 21 characters, voiced as one scene (`kit/11-TALK.md`, section 7)
- Voices: Vince `C9irrDLknTy8Zt3d9QPK` (Vince - VR Poker)

## Take 1 (Dec 2, 2026, 2:41:16 AM MT)

- Why this call: take 1 of 1
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (DT8hdQIByyOT0vd4Izgf, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - A5.07 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[flat, no hurry] One."
- Credits: planned 10, charged 9 by the API's character-cost header; running total 8156 of 25000. The account read 92188 before and null after (a drop of 0). That is 0.429 credits a character; the stated price is 1
- Answer headers kept: date: Wed, 02 Dec 2026 09:41:13 GMT; request-id: 001UpkfzQAa2DGWyE8Z1; history-item-id: DT8hdQIByyOT0vd4Izgf; character-cost: 9; content-type: application/json; content-length: 257143
- Scene kept: `audio/voice/source/A5.07.take1.wav` (192044 bytes, sha256 8fc00f15eb22ce51); raw 16-bit PCM at 48000 Hz, read as 1 channel: 2.000 s that way, and the timing data's last moment is at 2.000 s (as two channels it would be 1.000 s); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/A5.07.take1.json`
- Measured: 2.000 s, 48000 Hz, 1 channel; loudest sample -1.3 dB; true peak -1.3 dB; loudness -19.8 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - A5.07 (Vince): cut 0.090 to 2.000 (1.910 s); words 1.200 to 2.000; file `audio/voice/cuts/A5.07.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.3 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 1 of 1 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 0 of 0 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is NaN s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 1 of 1 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 48.9 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 4 of 4 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 2.000 s: none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 1 of 1 rows (another voice named: none)
  - FAIL: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): A5.07 1.08 s against 1.07 s; read aloud by this measure: A5.07; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 1 of 1 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.3 dB: 40 dB under the scene's peak) where the scene is not (A5.07 -1.3 dB against -1.3 dB); files that do not: none
- Rows that failed a check: A5.07
- The files a row are 16-bit WAV at the scene's own rate, each with a 5 ms fade at both ends placed in the silence, kept under `audio/voice/cuts/` (they do not ship). `npm run sound -- ship` encodes each into the two sets the game loads (`audio/FORMAT.json`, key `game`)
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, the remake (Dec 2, 2026, 2:41:23 AM MT)

- Why this call: remake of take 1 of 1: failed check, no bracketed direction is spoken aloud, as far as timing can tell
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (UmBeBxxoQ9Z0EbGEwlpC, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - A5.07 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[flat, no hurry] One."
- Credits: planned 10, charged 9 by the API's character-cost header; running total 8165 of 25000. The account read 92188 before and null after (a drop of 0). That is 0.429 credits a character; the stated price is 1
- Answer headers kept: date: Wed, 02 Dec 2026 09:41:20 GMT; request-id: ZCzmaLxCYVV6XxskCfAi; history-item-id: UmBeBxxoQ9Z0EbGEwlpC; character-cost: 9; content-type: application/json; content-length: 287842
- Scene kept: `audio/voice/source/A5.07.take1.remake.wav` (215084 bytes, sha256 2061b2dd08caae01); raw 16-bit PCM at 48000 Hz, read as 1 channel: 2.240 s that way, and the timing data's last moment is at 2.320 s (as two channels it would be 1.120 s); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/A5.07.take1.remake.json`
- Measured: 2.240 s, 48000 Hz, 1 channel; loudest sample -1.8 dB; true peak -1.8 dB; loudness -19.0 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - A5.07 (Vince): cut 0.380 to 2.240 (1.860 s); words 1.600 to 2.320; file `audio/voice/cuts/A5.07.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.8 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 1 of 1 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 0 of 0 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is NaN s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 1 of 1 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 51.9 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - FAIL: the timing data covers the words that are said: 4 of 4 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 2.240 s: A5.07; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 1 of 1 rows (another voice named: none)
  - FAIL: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): A5.07 1.19 s against 1.07 s; read aloud by this measure: A5.07; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 1 of 1 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.8 dB: 40 dB under the scene's peak) where the scene is not (A5.07 -1.8 dB against -1.8 dB); files that do not: none
- Rows that failed a check: A5.07
- The files a row are 16-bit WAV at the scene's own rate, each with a 5 ms fade at both ends placed in the silence, kept under `audio/voice/cuts/` (they do not ship). `npm run sound -- ship` encodes each into the two sets the game loads (`audio/FORMAT.json`, key `game`)
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `A5.07.take1.remake.wav` checked again with no call (Dec 2, 2026, 2:59:35 AM MT)

- Why: Decision B30 (the lead, Dec 2, 2026, 2:50 AM MT): the check 'the timing data covers the words that are said' reads letters and digits only, as Decision B11 and kit/addenda/004, section 4, do for 'no word is clipped'; a punctuation mark timed past the end of the take is no failure
- The ledger's row said the checks were not passed (no bracketed direction is spoken aloud, as far as timing can tell + the timing data covers the words that are said); they are now NOT PASSED (no bracketed direction is spoken aloud, as far as timing can tell). No call was made and no credits were spent. The kept take and its kept timing data were measured again as the checks stand now: `npm run sound -- recheck "<why>"`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.8 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 1 of 1 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 0 of 0 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is NaN s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 1 of 1 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 51.9 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 4 of 4 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 2.240 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): A5.07; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 1 of 1 rows (another voice named: none)
  - FAIL: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): A5.07 1.19 s against 1.07 s; read aloud by this measure: A5.07; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 1 of 1 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.8 dB: 40 dB under the scene's peak) where the scene is not (A5.07 -1.8 dB against -1.8 dB); files that do not: none
- Rows that failed a check: A5.07
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Cut at the silence between its two halves (Dec 2, 2026, 4:10:42 AM MT)

- Rule: `kit/addenda/009`, section 6 (M27). No call was made and no credits were spent: `node pipeline/sound/halves.mjs --line A5.07`
- The row's words: "One.". Sent: "[flat, no hurry] One."
- Take `audio/voice/source/A5.07.take1.remake.wav` (sha256 2061b2dd08caae01): sounding runs 0.410 to 1.000, 1.520 to 2.070 s; the silence between the halves 1.000 to 1.520 s (0.520 s; silence is 40 dB under the take's own peak, in slices of 10 ms, MEASURED); the service's letters lie at 1.600 to 2.000 s, in the second stretch
  - A5.07.take1.remake, first stretch, 0.260 to 1.150 s: small.en heard "1"; medium.en heard "One." (STATED by a tool, faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; not a hearing by a person)
  - A5.07.take1.remake, second stretch, 1.370 to 2.220 s: small.en heard "1"; medium.en heard "1." (STATED by a tool, faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; not a hearing by a person)
- Kept: the second stretch of `A5.07.take1.remake`, 1.370 to 2.220 s (0.850 s), the one in which the service's letters lie: `audio/voice/cuts/A5.07.wav` (sha256 6a06ebf8975f6dd2)
- The other stretch, kept for Brandon and not shipped: `audio/voice/cuts/other/A5.07.wav` (0.260 to 1.150 s). The whole takes stay in `audio/voice/source/`
- Timing data of the file: the service's times, moved to the file's start; letters 0.230 to 0.630 s
- Checks that need no ears, on the file written:
  - PASS: no clipping: 0 samples at full scale
  - PASS: not silent: the file's loudest sample is -2.3 dB
  - PASS: the file holds its cut: 0.850 s on disk against 0.850 s cut
  - PASS: the file holds the row's words once: no second silence between two sounds: 1 sounding run, no silence of 0.2 s or longer between two
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: the file's first sound is at 0.150 s and its first letter at 0.230 s
  - PASS: the timing data starts with the sound (kit/addenda/009, section 4, M23: 0.1 s): 0.080 s apart
- The row ships named among those to listen to first (M27).
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)
