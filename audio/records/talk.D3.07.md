# talk.D3.07: the row D3.07, made alone (the lines without a voice)

- Unit: `D3.07` of `pipeline/sound/restplan.mjs` (the lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3)): 1 row (D3.07), 31 characters, voiced alone (`kit/addenda/004`, section 5)
- Voices: Vince `C9irrDLknTy8Zt3d9QPK` (Vince - VR Poker)

## Take 1 (bought Dec 5, 2026, 1:56:19 AM MT; measured Dec 5, 2026, 1:57:11 AM MT)

- Why this call: the lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3): take 1 of 1
- Its place in the order when it was bought: 0.0510 plays in a night for each credit, by its most played row D3.07 (`pipeline/sound/rest/voice-plays-by-line.json`, the mean of the three kinds of night)
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (stXOliGVbpewTbZ3EvSR, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - D3.07 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[flat, taking his time] Anyway."
- Credits: planned 14, charged 14 by the API's character-cost header (the ledger's row of Dec 5, 2026, 1:56:19 AM MT); running total 12281 of 25000; this job 1112 of 7500. The account read 82514 before and 82514 after (a drop of 0).
- Answer headers kept: date: Sat, 05 Dec 2026 08:56:18 GMT; request-id: PovHSRefIyV5xN8UZBQw; history-item-id: stXOliGVbpewTbZ3EvSR; character-cost: 14; content-type: application/json; content-length: 339446
- Scene kept: `audio/voice/source/D3.07.take1.wav` (253484 bytes, sha256 26f0c18b6390023b); raw 16-bit PCM at 48000 Hz, read as 1 channel: 2.640 s that way, and the timing data's last moment is at 2.720 s (as two channels it would be 1.320 s); channel ratio 1.00 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/D3.07.take1.json`
- Measured: 2.640 s, 48000 Hz, 1 channel; loudest sample -2.4 dB; true peak -2.2 dB; loudness -19.8 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - D3.07 (Vince): cut 0.140 to 2.630 (2.490 s); words 1.760 to 2.720; file `audio/voice/cuts/D3.07.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -2.4 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 1 of 1 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 0 of 0 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is NaN s; a file that starts or ends on sound: none
  - PASS: no word is clipped: kit/addenda/009, section 3: every cut starts and ends in measured silence and what the cuts leave out is silence; the words heard in each cut file decide the rest, and the service's letters no longer pass or fail a cut. by the timing data every word of 1 of 1 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 50.7 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 7 of 7 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 2.640 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): D3.07; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 1 of 1 rows (another voice named: none)
  - PASS: each boundary lies in a measured silence found by the words heard: 0 of 0 boundaries lie in a measured silence between the last heard word of one row and the first heard word of the next (no measured silence there, a fault of the scene: none); placed without proof by words, both rows to listen to first: none
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: A FLAG, it fails nothing by itself (kit/addenda/009, section 4): the words heard in each cut file say whether a direction is spoken; before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): D3.07 1.59 s against 1.53 s; read aloud by this measure: D3.07; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 1 of 1 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-42.4 dB: 40 dB under the scene's peak) where the scene is not (D3.07 -2.4 dB against -2.4 dB); files that do not: none
  - FAIL: the words heard in each cut file are the row's own words (speech-to-text, two hearings): STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en); the scene's words were placed by small.en, which heard 1 of the rows' 1 words in order. 0 of 1 cut files are heard as their row's words (or, a wordless row, with no word of a row beside it). A fault by both hearings: D3.07: the row "Anyway."; small.en heard "Anyway, anyway."; medium.en heard "Anyway... Anyway..." (a fault of the take: both hearings hear a word said twice). Not failed, to listen to first: none.
  - PASS: a line voiced alone is not heard with the same other word by both hearings: STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en), not a hearing: no line of this take is heard so
- Rows that failed a check: D3.07
- NOT KEPT: a check was missed, so no cut of this take is put under `audio/voice/cuts/` and none ships. One second take at most, once, after the whole first pass (the brief, Job 3)
- How the cuts were placed: by the scene's measured silences, found by the words small.en heard on the scene (`kit/addenda/009`, section 3, M22), with no hand; the join before a wordless sound by the rule M81. The scene as heard (STATED by a tool): "Anyway, anyway..."
- Wrong words by a speech-to-text check (`kit/addenda/009`, section 5, M24; faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en; a tool's word, not a hearing): a fault by both hearings: D3.07; a line voiced alone that both hearings hear with the same other word: none; to listen to first: none
- The timing that ships: checked against each file's own sound when the row is shipped (`kit/addenda/009`, section 4; `audio/records/TIMING.md`)
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)

## Cut at the silence between its two halves (Dec 5, 2026, 2:28:56 AM MT)

- Rule: `kit/addenda/009`, section 6 (M27). No call was made and no credits were spent: `node pipeline/sound/halves.mjs --line D3.07`
- The row's words: "Anyway.". Sent: "[flat, taking his time] Anyway."
- Take `audio/voice/source/D3.07.take1.wav` (sha256 26f0c18b6390023b): sounding runs 0.170 to 1.200, 1.760 to 2.510 s; the silence between the halves 1.200 to 1.760 s (0.560 s; silence is 40 dB under the take's own peak, in slices of 10 ms, MEASURED); the service's letters lie at 1.760 to 2.400 s, in the second stretch
  - D3.07.take1, first stretch, 0.020 to 1.350 s: small.en heard "Anyway..."; medium.en heard "Anyway..." (STATED by a tool, faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; not a hearing by a person)
  - D3.07.take1, second stretch, 1.610 to 2.640 s: small.en heard "...anyway."; medium.en heard "Anyway…" (STATED by a tool, faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; not a hearing by a person)
- Measured on each stretch (the lead's ruling B544 (3), Dec 5, 2026, 1:55 AM MT; the pitch by autocorrelation, frames of 0.04 s every 0.005 s, the sound owner's numbers):
  - D3.07.take1, first stretch: 1 sound in it (PASS: one only); quiet kept 0.150 s before and 0.150 s after its sound (PASS: 0.04 s or more each side); both ends of the cut in a slice under the silence line (PASS); the loudest sample outside its sound 41.3 dB under the take's peak; the pitch over its last voiced 150 ms falls: -5.17 semitones, 76 to 57 Hz by the line through 30 frames (PASS: falls, or holds within 1 semitone); level of its sound -19.4 dB against -25.9 to -16.9 dB over Vince's 39 other kept lines (PASS); both hearings hear the row's words once (PASS)
  - D3.07.take1, second stretch: 1 sound in it (PASS: one only); quiet kept 0.150 s before and 0.130 s after its sound (PASS: 0.04 s or more each side); both ends of the cut in a slice under the silence line (PASS); the loudest sample outside its sound 41.3 dB under the take's peak; the pitch over its last voiced 150 ms falls: -4.99 semitones, 88 to 66 Hz by the line through 30 frames (PASS: falls, or holds within 1 semitone); level of its sound -19.6 dB against -25.9 to -16.9 dB over Vince's 39 other kept lines (PASS); both hearings hear the row's words once (PASS)
- Both stretches are kept in the work folder (not in git): `out/work/halves/D3.07.take1.first.wav`, `out/work/halves/D3.07.take1.second.wav`
- Kept: the second stretch of `D3.07.take1`, 1.610 to 2.640 s (1.030 s), the one in which the service's letters lie: `audio/voice/cuts/D3.07.wav` (sha256 5b3862477d8ba861)
- The other stretch, kept for Brandon and not shipped: `audio/voice/cuts/other/D3.07.wav` (0.020 to 1.350 s). The whole takes stay in `audio/voice/source/`
- Timing data of the file: the service's times, moved to the file's start; letters 0.150 to 0.790 s
- Checks that need no ears, on the file written:
  - PASS: no clipping: 0 samples at full scale
  - PASS: not silent: the file's loudest sample is -3.6 dB
  - PASS: the file holds its cut: 1.030 s on disk against 1.030 s cut
  - PASS: the file holds the row's words once: no second silence between two sounds: 1 sounding run, no silence of 0.2 s or longer between two
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: the file's first sound is at 0.150 s and its first letter at 0.150 s
  - PASS: the timing data starts with the sound (kit/addenda/009, section 4, M23: 0.1 s): 0.000 s apart
- The row ships named among those to listen to first (M27).
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)
