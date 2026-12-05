# talk.A6.12: the row A6.12, made alone (the lines without a voice)

- Unit: `A6.12` of `pipeline/sound/restplan.mjs` (the lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3)): 1 row (A6.12), 29 characters, voiced alone (`kit/addenda/004`, section 5)
- Voices: Sal `KYrdQDcRTyzpYpK3dMOX` (Sal - VR Poker)

## Take 1 (bought Dec 5, 2026, 1:28:24 AM MT; measured Dec 5, 2026, 1:28:41 AM MT)

- Why this call: the lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3): take 1 of 1
- Its place in the order when it was bought: 0.1834 plays in a night for each credit, by its most played row A6.12 (`pipeline/sound/rest/voice-plays-by-line.json`, the mean of the three kinds of night)
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (EI4Za6UfIljEnSw65iSK, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - A6.12 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[plain, sure of himself] Bet."
- Credits: planned 13, charged 13 by the API's character-cost header (the ledger's row of Dec 5, 2026, 1:28:24 AM MT); running total 11636 of 25000; this job 467 of 7500. The account read 83174 before and 83174 after (a drop of 0).
- Answer headers kept: date: Sat, 05 Dec 2026 08:28:24 GMT; request-id: nkLt6XLJhxIjRbxh16qZ; history-item-id: EI4Za6UfIljEnSw65iSK; character-cost: 13; content-type: application/json; content-length: 226740
- Scene kept: `audio/voice/source/A6.12.take1.wav` (169004 bytes, sha256 a7977ecb24511656); raw 16-bit PCM at 48000 Hz, read as 1 channel: 1.760 s that way, and the timing data's last moment is at 1.760 s (as two channels it would be 0.880 s); channel ratio 0.99 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/A6.12.take1.json`
- Measured: 1.760 s, 48000 Hz, 1 channel; loudest sample -1.8 dB; true peak -1.8 dB; loudness -21.7 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - A6.12 (Sal): cut 0.070 to 1.590 (1.520 s); words 1.120 to 1.760; file `audio/voice/cuts/A6.12.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -1.8 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 1 of 1 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 0 of 0 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is NaN s; a file that starts or ends on sound: none
  - PASS: no word is clipped: kit/addenda/009, section 3: every cut starts and ends in measured silence and what the cuts leave out is silence; the words heard in each cut file decide the rest, and the service's letters no longer pass or fail a cut. by the timing data every word of 1 of 1 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 66.9 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 4 of 4 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 1.760 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 1 of 1 rows (another voice named: none)
  - PASS: each boundary lies in a measured silence found by the words heard: 0 of 0 boundaries lie in a measured silence between the last heard word of one row and the first heard word of the next (no measured silence there, a fault of the scene: none); placed without proof by words, both rows to listen to first: none
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: A FLAG, it fails nothing by itself (kit/addenda/009, section 4): the words heard in each cut file say whether a direction is spoken; before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): A6.12 1.02 s against 1.60 s; read aloud by this measure: A6.12; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 1 of 1 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-41.8 dB: 40 dB under the scene's peak) where the scene is not (A6.12 -1.8 dB against -1.8 dB); files that do not: none
  - FAIL: the words heard in each cut file are the row's own words (speech-to-text, two hearings): STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en); the scene's words were placed by small.en, which heard 1 of the rows' 1 words in order. 0 of 1 cut files are heard as their row's words (or, a wordless row, with no word of a row beside it). A fault by both hearings: A6.12: the row "Bet."; small.en heard "Bet. Bet."; medium.en heard "Bet. Bet." (a fault of the take: both hearings hear a word said twice). Not failed, to listen to first: none.
  - PASS: a line voiced alone is not heard with the same other word by both hearings: STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en), not a hearing: no line of this take is heard so
- Rows that failed a check: A6.12
- NOT KEPT: a check was missed, so no cut of this take is put under `audio/voice/cuts/` and none ships. One second take at most, once, after the whole first pass (the brief, Job 3)
- How the cuts were placed: by the scene's measured silences, found by the words small.en heard on the scene (`kit/addenda/009`, section 3, M22), with no hand; the join before a wordless sound by the rule M81. The scene as heard (STATED by a tool): "Bet. Bet."
- Wrong words by a speech-to-text check (`kit/addenda/009`, section 5, M24; faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en; a tool's word, not a hearing): a fault by both hearings: A6.12; a line voiced alone that both hearings hear with the same other word: none; to listen to first: none
- The timing that ships: checked against each file's own sound when the row is shipped (`kit/addenda/009`, section 4; `audio/records/TIMING.md`)
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Cut at the silence between its two halves (Dec 5, 2026, 3:06:14 AM MT)

- Rule: `kit/addenda/009`, section 6 (M27). No call was made and no credits were spent: `node pipeline/sound/halves.mjs --line A6.12`
- The row's words: "Bet.". Sent: "[plain, sure of himself] Bet."
- Take `audio/voice/source/A6.12.take1.wav` (sha256 a7977ecb24511656): sounding runs 0.100 to 0.400, 0.460 to 0.570, 1.020 to 1.340, 1.400 to 1.470 s; the silence between the halves 0.570 to 1.020 s (0.450 s; silence is 40 dB under the take's own peak, in slices of 10 ms, MEASURED); the service's letters lie at 1.120 to 1.440 s, in the second stretch
  - A6.12.take1, first stretch, 0.000 to 0.720 s: small.en heard "Bet."; medium.en heard "Bet." (STATED by a tool, faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; not a hearing by a person)
  - A6.12.take1, second stretch, 0.870 to 1.620 s: small.en heard "Bet."; medium.en heard "Bet." (STATED by a tool, faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; not a hearing by a person)
- Measured on each stretch (the lead's ruling B544 (3), Dec 5, 2026, 1:55 AM MT; the pitch by autocorrelation, frames of 0.04 s every 0.005 s, the sound owner's numbers):
  - A6.12.take1, first stretch: 1 sound in it, its last 0.110 s after a quiet of 0.060 s counted as the word's own stop and release (the lead's ruling B559, Dec 5, 2026, 2:34 AM MT, point 2) (PASS: one only); quiet kept 0.100 s before and 0.150 s after its sound (PASS: 0.04 s or more each side); both ends of the cut in a slice under the silence line (PASS); the loudest sample outside its sound 40.1 dB under the take's peak; the pitch over its last voiced 90 ms rises: 1.44 semitones, 124 to 135 Hz by the line through 18 frames (FAIL: falls, or holds within 1 semitone); level of its sound -21.2 dB against -26.5 to -16.6 dB over Sal's 77 other kept lines (PASS); both hearings hear the row's words once (PASS)
  - A6.12.take1, second stretch: 1 sound in it, its last 0.070 s after a quiet of 0.060 s counted as the word's own stop and release (the lead's ruling B559, Dec 5, 2026, 2:34 AM MT, point 2) (PASS: one only); quiet kept 0.150 s before and 0.150 s after its sound (PASS: 0.04 s or more each side); both ends of the cut in a slice under the silence line (PASS); the loudest sample outside its sound 42.8 dB under the take's peak; the pitch over its last voiced 135 ms falls: -3.60 semitones, 186 to 151 Hz by the line through 27 frames (PASS: falls, or holds within 1 semitone); level of its sound -21.1 dB against -26.5 to -16.6 dB over Sal's 77 other kept lines (PASS); both hearings hear the row's words once (PASS)
- Both stretches are kept in the work folder (not in git): `out/work/halves/A6.12.take1.first.wav`, `out/work/halves/A6.12.take1.second.wav`
- Kept: the second stretch of `A6.12.take1`, 0.870 to 1.620 s (0.750 s), the one in which the service's letters lie: `audio/voice/cuts/A6.12.wav` (sha256 6053f7665e5c15f9)
- The other stretch, kept for Brandon and not shipped: `audio/voice/cuts/other/A6.12.wav` (0.000 to 0.720 s). The whole takes stay in `audio/voice/source/`
- Timing data of the file: timed again by the file's own sound at no cost (M23): the letters spread evenly over the measured sound; letters 0.150 to 0.600 s
- Checks that need no ears, on the file written:
  - PASS: no clipping: 0 samples at full scale
  - PASS: not silent: the file's loudest sample is -2.2 dB
  - PASS: the file holds its cut: 0.750 s on disk against 0.750 s cut
  - PASS: the file holds the row's words once: no second silence between two sounds: 2 sounding runs, no silence of 0.2 s or longer between two
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: the file's first sound is at 0.150 s and its first letter at 0.150 s
  - PASS: the timing data starts with the sound (kit/addenda/009, section 4, M23: 0.1 s): 0.000 s apart; timed again by the sound
- The row ships named among those to listen to first (M27).
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)
