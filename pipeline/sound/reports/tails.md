# The tails of the shipped voice cuts

A report only, asked by the manager's call M81 (Dec 2, 2026, 4:15 PM MT). MEASURED Dec 2, 2026, 5:47 PM MT by `node pipeline/sound/tailsounds.mjs --write` (no call, no credits; it reads files and writes this text and nothing else). Nothing shipped was cut again. Nobody in the build can hear: this text says where sound lies by level, never how it sounds.

## What was read

- Every voice row that ships today: 76 rows of `public/audio/manifest.json`, cut from 30 kept takes (23 rows each made alone in a take of its own; 53 rows cut from 7 takes of a whole scene).
- The opus files read, as one sha256 over each file's sha256 in the list's order: `52f6df957e0eb099`.
- Each row three times: the opus file that ships (the table's numbers), the mp3 file that ships and the lossless cut both are made from (the last two columns).

## The rule, in numbers the pipeline already uses

- Sounding: a 10 ms slice (`elevenlabs.checks.levelWindowSeconds`) whose loudest sample lies within 40 dB (`elevenlabs.checks.silenceBelowPeakDb`) of the file's own loudest sample.
- A silence: 0.05 s or more with no sounding slice (the head's look of M75; `MIN_SILENCE_SECONDS` of `pipeline/sound/lib/scene.mjs`).
- STRICT, the manager's sentence: the file's last sounding part starts inside the last 0.1 s and a silence stands before it.
- WIDE, this owner's addition: the last sounding part is 0.1 s long or shorter and a silence stands before it, wherever it ends. Why it is added: a cut ends 0.12 s after its last sounding slice (the `tail` pad of `planCuts`), so a small last sound seldom lies wholly inside the last 0.1 s.
- The share above 5 kHz: the part's energy from 5000 Hz up over all of it, on one transform of the part (`shareAbove` of `pipeline/sound/headsounds.mjs`, the head's own measure).
- What the rule cannot see: a sound more than 40 dB under the file's loudest sample; a sound with less than 0.05 s of silence before it.

## The count

- STRICT: 2 of 76 rows (A10.41, D1.14).
- WIDE and not strict: 2 of 76 rows (D1.r01, D1.r03); 0 of them with more than half of the part's energy above 5 kHz.
- Rows with no such part: 72 of 76. In 35 of them the opus file is one unbroken sound by the rule (no silence of 0.05 s inside it); in the other 37 the last sounding part has a silence before it and is longer than 0.1 s.
- Rows where the mp3 file or the lossless cut shows such a part and the opus file does not: 0.

## The table (the rows with such a part, STRICT first, then WIDE by share)

Times are seconds from the start of the shipped opus file. "To the end" is from the part's last sounding slice to the file's end. "Last word" is the row's last word time in the list (the timing the game reads; STATED by the service or the aligner, not heard). "In the take" is the same part on the kept take's clock.

| Row | Reading | File, s | Part starts, s | Part's length, s | Part's peak, dBFS (under the file's peak) | Silence before it, s | Above 5 kHz | To the end, s | Last word | In the take | What follows it in the take | In the mp3 file | In the lossless cut |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A10.41 | STRICT | 3.21 | 3.20 | 0.01 | -42.1 (37.6 under) | 0.19 | 1% | 0.00 | "rent." ends 2.89 s | 3.51 to 3.52 s of `A10.41.take1.wav` | the take's own end (3.52 s); no row follows | 3.20 to 3.21 s, 1% | 3.20 to 3.21 s, 1% |
| D1.14 | STRICT | 3.27 | 3.26 | 0.01 | -35.1 (33.8 under) | 0.21 | 4% | 0.00 | "more." ends 3.03 s | 13.83 to 13.84 s of `mustache.take1.wav` | the take's own end (13.84 s); no row follows | 3.26 to 3.27 s, 4% | 3.26 to 3.27 s, 4% |
| D1.r01 | WIDE | 1.26 | 1.06 | 0.09 | -32.1 (28.7 under) | 0.33 | 37% | 0.11 | no word time | 9.87 to 9.96 s of `debt.take1.wav` | nothing: the take runs on to 10.08 s and no row follows | 1.06 to 1.15 s, 38% | 1.06 to 1.15 s, 37% |
| D1.r03 | WIDE | 2.28 | 2.12 | 0.04 | -22.2 (18.6 under) | 0.22 | 8% | 0.12 | no word time | 7.96 to 8.00 s of `mustache.take1.wav` | D1.13's cut starts at 8.33 s, 0.33 s after the part | 2.12 to 2.16 s, 8% | 2.12 to 2.16 s, 8% |

## What the found parts are, as far as a measure can say

- A10.41 (STRICT): the part is the last 0.01 s of the take itself (`A10.41.take1.wav`, 3.52 s; a row made alone), so it is not the start of a row after it: no row follows in that take. MEASURED on the take, the loudest sample of each 10 ms slice from 0.05 s before the part to the take's end, in dBFS: -84, -78, -81, -75, -60, -39. The take's level rises in its last slice or two and the take ends there. What the sound is, is UNKNOWN.
- D1.14 (STRICT): the part is the last 0.01 s of the take itself (`mustache.take1.wav`, 13.84 s; the last row of its scene), so it is not the start of a row after it: no row follows in that take. MEASURED on the take, the loudest sample of each 10 ms slice from 0.05 s before the part to the take's end, in dBFS: -84, -84, -78, -69, -53, -26. The take's level rises in its last slice or two and the take ends there. What the sound is, is UNKNOWN.
- D1.r01 (WIDE): the row is a cue with no word (a wordless sound), so no word time says where its own sound ends; the part lies 0.33 s after the sounding part before it; no row follows it in the take, which runs on to 10.08 s. MEASURED on the take, the same slices in dBFS: -84, -84, -72, -54, -46, -43, -36, -35, -35, -32, -36, -37, -40, -42. Whether it is the row's own last sound or something else is UNKNOWN.
- D1.r03 (WIDE): the row is a cue with no word (a wordless sound), so no word time says where its own sound ends; the part lies 0.22 s after the sounding part before it and 0.33 s before D1.13's cut starts. MEASURED on the take, the same slices in dBFS: -81, -78, -76, -69, -45, -41, -37, -22, -38. Whether it is the row's own last sound or something else is UNKNOWN.

## The rows with no such part

72 rows: A1.02, A2.01, A3.07, A5.01, A5.07, A5.16, A5.20, A5.27, A5.33, A6.11, A6.22, A6.27, A6.34, A6.38, A6.43, A6.48, A6.66, A6.79, A7.01, A7.09, A9.16, A10.18, C6.19, C6.20, C6.21, C6.22, C6.23, C6.24, C14.01, C14.02, C14.03, C14.04, D1.01, D1.02, D1.03, D1.04, D1.11, D1.12, D1.13, D1.79, D1.80, D1.81, D1.82, D2.01, D2.02, D2.03, D2.04, D2.05, D2.06, D2.07, D2.08, D2.09, D2.10, D2.11, D2.12, D2.70, D2.71, D2.72, D2.73, D2.74, D2.75, D2.76, D2.77, D2.78, D2.79, D2.80, D2.81, D2.82, D2.83, D2.84, D2.r01, D2.r04.

## A5.33: is its small low sound at 0.03 to 0.07 s the end of the row before it in its take?

MEASURED: NO. The take the shipped A5.33 is cut from holds no row before it.

- The take: `audio/voice/source/A5.33.take1.remake.wav` (1.600 s), made Dec 2, 2026, 4:05:48 AM MT. Its record (`A5.33.take1.remake.json`) holds 1 input, sent alone: "[a dealer's call, brisk] Bets are twenty now.". The ledger's row for it says "one line alone". So the sound cannot be the end of another row: no other row was sent in that call.
- The cut is the take from 0.01 to 1.60 s (`audio/voice/cuts/A5.33.json`). Held against the take's own samples at that place, the lossless cut is the take turned by 0.00 dB; over the cut's middle (0.10 s from its start to 0.20 s before its end) every sample is the same. So the shipped sound is the take's own sound and nothing was laid in.
- The small sound on the shipped opus file: 0.03 to 0.07 s, peak -27.6 dBFS, 0% of its energy above 5 kHz; the next sounding part starts at 0.18 s. On the lossless cut: 0.03 to 0.07 s, -27.5 dBFS, 0%.
- The same sound in the take: 0.04 to 0.08 s, peak -27.5 dBFS (the take's loudest sample is -3.4 dBFS). It is the take's first sounding part. Before it the take's loudest sample is -66.2 dBFS. After it a silence runs to 0.19 s, where the next sounding part starts.
- The row's first word by the list: "Bets" from 0.242 s of the shipped file. The list already flags it (Decision B48): "UNKNOWN whether the sound before the word is breath or the word; not failed, not made again".
- What the sound is (a breath, a lip sound, the start of the word, something the model made) is UNKNOWN: nobody in the build can hear. What is MEASURED is only that it is the first sound of a take that holds this one row.
- For the record: in the piece `hand` the row before A5.33 is A5.20, and one earlier take, `hand.take1.wav`, holds all 23 rows of the piece as one scene. The shipped A5.33 is not cut from that take: it was made alone (2:41 AM MT) and remade alone once (4:05 AM MT, after the speech-to-text check heard other words in the first), and the remake ships.
