# talk.A5.33: One hand at the table: the row A5.33, made alone

- Piece: `script/review_set.json`, `A5.33`: 1 rows (A5.33), 45 characters, voiced as one scene (`kit/11-TALK.md`, section 7)
- Voices: Sal `KYrdQDcRTyzpYpK3dMOX` (Sal - VR Poker)

## Take 1 (Dec 2, 2026, 2:41:38 AM MT)

- Why this call: take 1 of 1
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (GsGo5xhVie5mgEA0lSzQ, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - A5.33 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[a dealer's call, brisk] Bets are twenty now."
- Credits: planned 20, charged 20 by the API's character-cost header; running total 8203 of 25000. The account read 92188 before and 92188 after (a drop of 0). That is 0.444 credits a character; the stated price is 1
- Answer headers kept: date: Wed, 02 Dec 2026 09:41:35 GMT; request-id: dGUUeVmXbf7C9iB5KP57; history-item-id: GsGo5xhVie5mgEA0lSzQ; character-cost: 20; content-type: application/json; content-length: 196610
- Scene kept: `audio/voice/source/A5.33.take1.wav` (145964 bytes, sha256 a4f781e93a32cdea); raw 16-bit PCM at 48000 Hz, read as 1 channel: 1.520 s that way, and the timing data's last moment is at 1.520 s (as two channels it would be 0.760 s); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/A5.33.take1.json`
- Measured: 1.520 s, 48000 Hz, 1 channel; loudest sample -2.1 dB; true peak -2.1 dB; loudness -18.0 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - A5.33 (Sal): cut 0.000 to 1.520 (1.520 s); words 0.283 to 1.520; file `audio/voice/cuts/A5.33.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -2.1 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 1 of 1 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 0 of 0 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is NaN s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 1 of 1 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is nothing at all and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 17 of 17 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a time outside the scene's 1.520 s: none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 1 of 1 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): A5.33 0.26 s against 1.60 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 1 of 1 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-42.1 dB: 40 dB under the scene's peak) where the scene is not (A5.33 -2.1 dB against -2.1 dB); files that do not: none
- Rows that failed a check: none
- The files a row are 16-bit WAV at the scene's own rate, each with a 5 ms fade at both ends placed in the silence, kept under `audio/voice/cuts/` (they do not ship). `npm run sound -- ship` encodes each into the two sets the game loads (`audio/FORMAT.json`, key `game`)
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Take 1, the remake (Dec 2, 2026, 4:05:48 AM MT)

- Why this call: remake of take 1 of 1: both hearings of the speech-to-text check heard the same other words in the row's place ("That's a 20 now."): the line's one remake, alone (kit/addenda/009, section 5; Decision B39)
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (XMV584APdv7sHwUMnMKq, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - A5.33 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[a dealer's call, brisk] Bets are twenty now."
- Credits: planned 20, charged 20 by the API's character-cost header; running total 8501 of 25000. The account read 91834 before and 91834 after (a drop of 0). That is 0.444 credits a character; the stated price is 1
- Answer headers kept: date: Wed, 02 Dec 2026 11:05:44 GMT; request-id: pQGQKrc3EphLCt2dCkJa; history-item-id: XMV584APdv7sHwUMnMKq; character-cost: 20; content-type: application/json; content-length: 206859
- Scene kept: `audio/voice/source/A5.33.take1.remake.wav` (153644 bytes, sha256 54a17231c0bb693e); raw 16-bit PCM at 48000 Hz, read as 1 channel: 1.600 s that way, and the timing data's last moment is at 1.600 s (as two channels it would be 0.800 s); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/A5.33.take1.remake.json`
- Measured: 1.600 s, 48000 Hz, 1 channel; loudest sample -3.4 dB; true peak -3.4 dB; loudness -17.5 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - A5.33 (Sal): cut 0.010 to 1.600 (1.590 s); words 0.240 to 1.600; file `audio/voice/cuts/A5.33.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -3.4 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 1 of 1 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 0 of 0 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is NaN s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 1 of 1 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 77.4 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 17 of 17 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 1.600 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 1 of 1 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): A5.33 0.20 s against 1.60 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 1 of 1 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-43.4 dB: 40 dB under the scene's peak) where the scene is not (A5.33 -3.4 dB against -3.4 dB); files that do not: none
- Rows that failed a check: none
- The files a row are 16-bit WAV at the scene's own rate, each with a 5 ms fade at both ends placed in the silence, kept under `audio/voice/cuts/` (they do not ship). `npm run sound -- ship` encodes each into the two sets the game loads (`audio/FORMAT.json`, key `game`)
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)
