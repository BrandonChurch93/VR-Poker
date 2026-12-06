# talk.rest.B12.m01: the exchange B12.m01, one scene (the lines without a voice)

- Unit: `rest.B12.m01` of `pipeline/sound/restplan.mjs` (the lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3)): 5 rows (B12.04, B12.05, B12.06, B12.07, B12.08), 298 characters, voiced as one scene (`kit/11-TALK.md`, section 7)
- Voices: Sal `KYrdQDcRTyzpYpK3dMOX` (Sal - VR Poker); Donnie `WnFy9dfFzwMz87nythQR` (Donnie - VR Poker); Vince `C9irrDLknTy8Zt3d9QPK` (Vince - VR Poker)

## Take 1 (bought Dec 5, 2026, 5:26:19 AM MT; measured Dec 5, 2026, 5:26:51 AM MT)

- Why this call: the lines without a voice (kit/notes/brief-sound-ninth-owner.md, Job 3): take 1 of 1
- Its place in the order when it was bought: 0.0226 plays in a night for each credit, by its most played row B12.04 (`pipeline/sound/rest/voice-plays-by-line.json`, the mean of the three kinds of night)
- Tool: ElevenLabs Text to Dialogue with timestamps, `POST /v1/text-to-dialogue/with-timestamps`; settings: none sent (the service's own), output_format pcm_48000
- Model: sent as `model_id` `eleven_v4`; named `eleven_v4` by the service's history item of the call (gaY99BEH2BuknsrwAcbE, found by the request id) (MEASURED)
- Text as sent, one input a row:
  - B12.04 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[surprised, a little let down] That's it? You're tapped?"
  - B12.05 (Sal, `KYrdQDcRTyzpYpK3dMOX`, line): "[sly, smooth, an offer] Tell you what, those keys — put 'em in the middle, I deal you one more."
  - B12.06 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[torn, changing every word] Pal, don't... do it. No, don't."
  - B12.07 (Vince, `C9irrDLknTy8Zt3d9QPK`, line): "[flat, interested] What's he drive?"
  - B12.08 (Donnie, `WnFy9dfFzwMz87nythQR`, line): "[selling it, then honest] It's nice! It's... it runs."
- Credits: planned 132, charged 131 by the API's character-cost header (the ledger's row of Dec 5, 2026, 5:26:19 AM MT); running total 14458 of 25000; this job 3289 of 7500. The account read 80454 before and 80454 after (a drop of 0).
- Answer headers kept: date: Sat, 05 Dec 2026 12:26:19 GMT; request-id: qOZpoyZrRN6EPFTsuGSe; history-item-id: gaY99BEH2BuknsrwAcbE; character-cost: 131; content-type: application/json; content-length: 1937571
- Scene kept: `audio/voice/source/rest.B12.m01.take1.wav` (1443884 bytes, sha256 35f2570494ee06a7); raw 16-bit PCM at 48000 Hz, read as 1 channel: 15.040 s that way, and the timing data's last moment is at 15.041 s (as two channels it would be 7.520 s); channel ratio 1.01 (mean step inside a pair of samples over mean step across pairs; one channel read as two gives about 1), which by itself says: UNKNOWN (near 1: not proven either way; the manager is told, and the take is not remade for it); the channel count of a scene is told from its timing data, not from the ratio. Timing data kept: `audio/voice/source/rest.B12.m01.take1.json`
- Measured: 15.040 s, 48000 Hz, 1 channel; loudest sample -0.8 dB; true peak -0.8 dB; loudness -19.2 LUFS
- Rows matched to the timing data by the answer's voice_segments over its alignment; each row's characters: letter for letter
- The cuts (seconds in the scene): 
  - B12.04 (Sal): cut 0.120 to 1.830 (1.710 s); words 0.160 to 2.160; then a silence of 0.500 s, cut at 1.960; file `audio/voice/cuts/B12.04.wav`
  - B12.05 (Sal): cut 2.180 to 6.810 (4.630 s); words 2.240 to 6.967; then a silence of 0.250 s, cut at 6.815; file `audio/voice/cuts/B12.05.wav`
  - B12.06 (Donnie): cut 6.910 to 11.040 (4.130 s); words 7.041 to 11.201; then a silence of 0.300 s, cut at 11.070; file `audio/voice/cuts/B12.06.wav`
  - B12.07 (Vince): cut 11.190 to 12.440 (1.250 s); words 11.281 to 12.572; then a silence of 0.220 s, cut at 12.440; file `audio/voice/cuts/B12.07.wav`
  - B12.08 (Donnie): cut 12.520 to 14.970 (2.450 s); words 12.710 to 15.041; file `audio/voice/cuts/B12.08.wav`
- Checks that need no ears (`kit/11-TALK.md`, section 7; `kit/12-SOUND.md`, section 6):
  - PASS: no clipping: 0 runs of 3 or more samples at full scale
  - PASS: not silent: the scene's loudest peak is -0.8 dB (not silent at or above -45 dB; kit/addenda/007, M13)
  - PASS: every row has its own file with sound in it: 5 of 5 rows have a cut of 0.1 s or longer with sound in it (silent or empty: none)
  - PASS: each cut is placed in silence: 4 of 4 cuts between two rows fall in a silence (more than 40 dB under the scene's own peak, in slices of 0.01 s); no silence was found: none; the shortest silence that was cut in is 0.220 s; a file that starts or ends on sound: none
  - PASS: no word is clipped: kit/addenda/009, section 3: every cut starts and ends in measured silence and what the cuts leave out is silence; the words heard in each cut file decide the rest, and the service's letters no longer pass or fail a cut. by the timing data every word of 5 of 5 rows lies inside the row's own cut, from the start of its first letter to the end of its last (a letter or digit more than 0.02 s outside its cut: none; punctuation marks are not counted, because the timing data hands the silence after a word to its full stop); each cut is the wider of the two measures, sound by level and words by the timing data, and stops in the silence between its words and those of the rows beside it (rows whose words touch the next row's by the timing data, so that the boundary was placed by level alone: none); the loudest sound the cuts leave out is 50.1 dB under the scene's loudest slice and must be more than 40 dB under it (rows with louder left out: none); and no file starts or ends on sound (none)
  - PASS: the timing data covers the words that are said: 141 of 141 spoken characters of the sent text carry a start and an end time (rows with one that has none: none); rows whose times run backwards: none; rows with a letter or digit timed outside the scene's 15.040 s: none; rows where only a punctuation mark is timed outside it, which is no failure because the timing data hands the silence after a word to its mark (Decision B30; kit/addenda/004, section 4): none; rows where the timing data holds characters that were not sent: none
  - PASS: each row is in its own speaker's voice: the answer's segments name the voice that was asked for on 5 of 5 rows (another voice named: none)
  - PASS: each boundary lies in a measured silence found by the words heard: 4 of 4 boundaries lie in a measured silence between the last heard word of one row and the first heard word of the next (no measured silence there, a fault of the scene: none); placed without proof by words, both rows to listen to first: none
  - PASS: no bracketed direction is spoken aloud, as far as timing can tell: A FLAG, it fails nothing by itself (kit/addenda/009, section 4): the words heard in each cut file say whether a direction is spoken; before its first word each line has this much sound, against what its direction would take read aloud at talk.silentCharactersPerSecond (15): B12.04 0.01 s against 2.00 s; B12.05 0.03 s against 1.53 s; B12.06 0.10 s against 1.80 s; B12.07 0.06 s against 1.20 s; B12.08 0.16 s against 1.67 s; read aloud by this measure: none; cannot be told by timing (the line opens with a wordless sound): none. This is a measure of time, not of words: the words are proven only by a speech-to-text check or by Brandon's ears
  - PASS: each file written holds its cut: 5 of 5 files, read back from disk, have their cut's length and a loudest sample within 1 dB of the scene's over the same stretch, and none is under the silence line (-40.8 dB: 40 dB under the scene's peak) where the scene is not (B12.04 -1.8 dB against -1.8 dB; B12.05 -2.1 dB against -2.1 dB; B12.06 -1.2 dB against -1.2 dB; B12.07 -0.8 dB against -0.8 dB; B12.08 -4.1 dB against -4.1 dB); files that do not: none
  - PASS: the words heard in each cut file are the row's own words (speech-to-text, two hearings): STATED by a tool (faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en); the scene's words were placed by small.en, which heard 33 of the rows' 33 words in order. 5 of 5 cut files are heard as their row's words (or, a wordless row, with no word of a row beside it). A fault by both hearings: none. Not failed, to listen to first: none.
- Rows that failed a check: none
- KEPT under `audio/voice/cuts/` (16-bit WAV at the scene's own rate, a 5 ms fade at both ends placed in the silence): B12.04 (sha256 213b277a8691766b), B12.05 (sha256 a1b6b6e437f18050), B12.06 (sha256 6ede3bb599e4c309), B12.07 (sha256 4eb7a5da730708ce), B12.08 (sha256 1bbea9265950b4e1)
- How the cuts were placed: by the scene's measured silences, found by the words small.en heard on the scene (`kit/addenda/009`, section 3, M22), with no hand; the join before a wordless sound by the rule M81. The scene as heard (STATED by a tool): "That's it? You're tapped? Tell you what, those keys, put them in the middle. I deal you one more. Pal, don't do it. No, don't. What's he drive? It's nice. It's... it runs."
  - after B12.04: the last measured silence before the next row's first word; silence 1.710 to 2.210
  - after B12.05: the last measured silence before the next row's first word; silence 6.690 to 6.940
  - after B12.06: the last measured silence before the next row's first word; silence 10.920 to 11.220
  - after B12.07: the last measured silence before the next row's first word; silence 12.330 to 12.550
- Wrong words by a speech-to-text check (`kit/addenda/009`, section 5, M24; faster-whisper 1.2.1 on CTranslate2 4.9.1 (MIT), CPU, int8, one channel at 16 kHz; small.en then medium.en; a tool's word, not a hearing): no fault; a line voiced alone that both hearings hear with the same other word: none; to listen to first: none
- The timing that ships: checked against each file's own sound when the row is shipped (`kit/addenda/009`, section 4; `audio/records/TIMING.md`)
- Listening: UNKNOWN (nobody in the build can hear; Brandon has not heard it)
