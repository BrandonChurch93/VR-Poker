# talk.A10.41: One hand at the table: the row A10.41, made alone

- Piece: `script/review_set.json`, `A10.41`: 1 rows (A10.41), 54 characters, voiced as one scene (`kit/11-TALK.md`, section 7)
- Voices: Donnie `WnFy9dfFzwMz87nythQR` (Donnie - VR Poker)

## Take 1 (Dec 2, 2026, 3:10:21 AM MT)

- Why this call: take 1 of 1
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (03xsZAdRYHqSSRKqHFWX, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - A10.41 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[stricken, then sinking] Damn! [groans] That was rent."
- Credits: planned 24, charged 24 by the API's character-cost header; running total 8393 of 25000. The account read 92019 before and 91922 after (a drop of 97). That is 0.444 credits a character; the stated price is 1
- Answer headers kept: date: Wed, 02 Dec 2026 10:10:17 GMT; request-id: dT0V52ZlFblmhG90KCYC; history-item-id: 03xsZAdRYHqSSRKqHFWX; character-cost: 24; content-type: application/json; content-length: 452872
- Scene kept: `audio/voice/source/A10.41.take1.wav` (337964 bytes, sha256 de56d766fd152cac); raw 16-bit PCM at 48000 Hz, read as 1 channel: 3.520 s that way, and the timing data's last moment is at 3.520 s (as two channels it would be 1.760 s); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/A10.41.take1.json`
- Measured: 3.520 s, 48000 Hz, 1 channel; loudest sample -4.5 dB; true peak -4.5 dB; loudness -22.2 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - A10.41 (Donnie): cut 0.310 to 3.520 (3.210 s); words 0.320 to 3.520; file `audio/voice/cuts/A10.41.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -4.5 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 1 of 1 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 0 of 0 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is NaN s; a file that starts or ends on sound: none
  - PASS: no word is clipped: by the timing data every word of 1 of 1 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 50.7 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 17 of 17 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 3.520 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 1 of 1 rows (another voice named: none)
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): A10.41 0.00 s against 1.60 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 1 of 1 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-44.5 dB: 40 dB under the scene's peak) where the scene is not (A10.41 -4.5 dB against -4.5 dB); files that do not: none
- Rows that failed a check: none
- The files a row are 16-bit WAV at the scene's own rate, each with a 5 ms fade at both ends placed in the silence, kept under `audio/voice/cuts/` (they do not ship). `npm run sound -- ship` encodes each into the two sets the game loads (`audio/FORMAT.json`, key `game`)
- Wrong words by a speech-to-text check: not run
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)
