# talk.A5.16: One hand at the table: the row A5.16, made alone

- Piece: `script/review_set.json`, `A5.16`: 1 rows (A5.16), 52 characters, voiced as one scene (`kit/11-TALK.md`, section 7)
- Voices: Donnie `WnFy9dfFzwMz87nythQR` (Donnie - VR Poker)

## Take 1 (Dec 2, 2026, 2:40:49 AM MT)

- Why this call: take 1 of 1
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (rQp2KcFOkvDOJBNf5X4Y, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - A5.16 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[dithering out loud] Gimme three — no, two... three."
- Credits: planned 23, charged 23 by the API's character-cost header; running total 8104 of 25000. The account read 92340 before and null after (a drop of 0). That is 0.442 credits a character; the stated price is 1
- Answer headers kept: date: Wed, 02 Dec 2026 09:40:45 GMT; request-id: UknEAY6w2Z0njH20AhYG; history-item-id: rQp2KcFOkvDOJBNf5X4Y; character-cost: 23; content-type: application/json; content-length: 463058
- Scene kept: `audio/voice/source/A5.16.take1.wav` (345644 bytes, sha256 32d7a759db7eb466); raw 16-bit PCM at 48000 Hz, read as 1 channel: 3.600 s that way, and the timing data's last moment is at 3.680 s (as two channels it would be 1.800 s); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/A5.16.take1.json`
- Measured: 3.600 s, 48000 Hz, 1 channel; loudest sample -2.6 dB; true peak -2.4 dB; loudness -21.7 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - A5.16 (Donnie): cut 0.060 to 3.600 (3.540 s); words 0.320 to 3.680; file `audio/voice/cuts/A5.16.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -2.6 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 1 of 1 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 0 of 0 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is NaN s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 1 of 1 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 49.9 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - FAIL: the timing data covers the words that are said: 26 of 26 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 3.600 s: A5.16; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 1 of 1 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): A5.16 0.23 s against 1.33 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 1 of 1 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-42.6 dB: 40 dB under the scene's peak) where the scene is not (A5.16 -2.6 dB against -2.6 dB); files that do not: none
- Rows that failed a check: none
- The files a row are 16-bit WAV at the scene's own rate, each with a 5 ms fade at both ends placed in the silence, kept under `audio/voice/cuts/` (they do not ship). `npm run sound -- ship` encodes each into the two sets the game loads (`audio/FORMAT.json`, key `game`)
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, the remake (Dec 2, 2026, 2:41:00 AM MT)

- Why this call: remake of take 1 of 1: failed check, the timing data covers the words that are said
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (MjRr4g4LL2E4zYrZpapH, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - A5.16 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[dithering out loud] Gimme three — no, two... three."
- Credits: planned 23, charged 23 by the API's character-cost header; running total 8127 of 25000. The account read 92340 before and 92188 after (a drop of 152). That is 0.442 credits a character; the stated price is 1
- Answer headers kept: date: Wed, 02 Dec 2026 09:40:56 GMT; request-id: 8g60nupKynR3iFdUD4Vg; history-item-id: MjRr4g4LL2E4zYrZpapH; character-cost: 23; content-type: application/json; content-length: 442574
- Scene kept: `audio/voice/source/A5.16.take1.remake.wav` (330284 bytes, sha256 17252335d5fa890d); raw 16-bit PCM at 48000 Hz, read as 1 channel: 3.440 s that way, and the timing data's last moment is at 3.520 s (as two channels it would be 1.720 s); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/A5.16.take1.remake.json`
- Measured: 3.440 s, 48000 Hz, 1 channel; loudest sample -2.2 dB; true peak -2.2 dB; loudness -22.4 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - A5.16 (Donnie): cut 0.040 to 3.440 (3.400 s); words 0.320 to 3.520; file `audio/voice/cuts/A5.16.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -2.2 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 1 of 1 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 0 of 0 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is NaN s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 1 of 1 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 49.2 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - FAIL: the timing data covers the words that are said: 26 of 26 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 3.440 s: A5.16; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 1 of 1 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): A5.16 0.25 s against 1.33 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 1 of 1 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-42.2 dB: 40 dB under the scene's peak) where the scene is not (A5.16 -2.2 dB against -2.2 dB); files that do not: none
- Rows that failed a check: none
- The files a row are 16-bit WAV at the scene's own rate, each with a 5 ms fade at both ends placed in the silence, kept under `audio/voice/cuts/` (they do not ship). `npm run sound -- ship` encodes each into the two sets the game loads (`audio/FORMAT.json`, key `game`)
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `A5.16.take1.wav` checked again with no call (Dec 2, 2026, 2:56:22 AM MT)

- Why: Decision B30 (the lead, Dec 2, 2026, 2:50 AM MT): the check 'the timing data covers the words that are said' reads letters and digits only, as Decision B11 and kit/addenda/004, section 4, do for 'no word is clipped'; a punctuation mark timed past the end of the take is no failure
- The ledger's row said the checks were not passed; they are now PASSED. No call was made and no credits were spent. The kept take and its kept timing data were measured again as the checks stand now: `npm run sound -- recheck "<why>"`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -2.6 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 1 of 1 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 0 of 0 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is NaN s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 1 of 1 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 49.9 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 26 of 26 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 3.600 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): A5.16; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 1 of 1 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): A5.16 0.23 s against 1.33 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 1 of 1 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-42.6 dB: 40 dB under the scene's peak) where the scene is not (A5.16 -2.6 dB against -2.6 dB); files that do not: none
- Rows that failed a check: none
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## `A5.16.take1.remake.wav` checked again with no call (Dec 2, 2026, 2:56:23 AM MT)

- Why: Decision B30 (the lead, Dec 2, 2026, 2:50 AM MT): the check 'the timing data covers the words that are said' reads letters and digits only, as Decision B11 and kit/addenda/004, section 4, do for 'no word is clipped'; a punctuation mark timed past the end of the take is no failure
- The ledger's row said the checks were not passed; they are now PASSED. No call was made and no credits were spent. The kept take and its kept timing data were measured again as the checks stand now: `npm run sound -- recheck "<why>"`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -2.2 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 1 of 1 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 0 of 0 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is NaN s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 1 of 1 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 49.2 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 26 of 26 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 3.440 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): A5.16; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 1 of 1 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): A5.16 0.25 s against 1.33 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 1 of 1 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-42.2 dB: 40 dB under the scene's peak) where the scene is not (A5.16 -2.2 dB against -2.2 dB); files that do not: none
- Rows that failed a check: none
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

- After the check above (Dec 2, 2026, 2:56:26 AM MT): A5.16: the cuts under audio/voice/cuts/ are made from `A5.16.take1.wav`; not kept: `A5.16.take1.remake.wav`. Where a take and its remake both pass, the first take is kept and the remake is a take not kept (Decision B30); the cause of a remake that is not kept for that reason: the build's own check misread the last full stop's time.
