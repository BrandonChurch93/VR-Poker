# The join before a wordless sound (M81, the last point)

Read Dec 2, 2026, 5:53 PM MT by `node pipeline/sound/joinrule.mjs --write`. No call, no credits. No take is cut here: the cuts are planned and compared. Every number below is MEASURED by that command unless it says STATED.

## The rule, in the buying code's own measure

- The measure is the one every join is placed by (`planCuts` in `pipeline/sound/lib/scene.mjs`): slices of 10 ms by the loudest sample; a slice is silent at 40 dB or more under the take's loudest slice; a measured silence is 0.05 s or longer.
- As before: the join before a row that opens with a wordless sound lies in the middle of the first measured silence after the last word of the row before.
- New (`keepsRelease`): if the sound that follows that silence is 0.1 s long or shorter, and the silence before it is shorter than 0.2 s and shorter than the measured silence after it, that sound is kept with the row before. The join moves to the middle of the measured silence after it. It moves once.
- The two numbers are not new: 0.1 s is what the head look calls a small sound (`HEAD_SECONDS`), 0.2 s is the wall of Decision B68 (`WALL_SILENCE_SECONDS`).
- The rule sits in that one branch of the planner. A join placed another way (two wordless rows with no word between them; a next row whose words were not heard; the older way without heard words) is not moved by it.
- The rule does not read how high the sound is. The share of its energy above 5 kHz (the head look's measure) is printed beside each join as a second reading only.
- Switched on for a scene bought from now on (`JOIN_KEEPS_RELEASE.on` is true). A newly bought take writes `joinRule: "M81"` into its own record, and a later second cut of it reads that. No kept take of today has that line, so no command cuts a take of today by the rule.

## The laugh's kept take (rows C6.20 and C6.21, the call of addendum 013)

- Take `audio/voice/source/peanut.note.wordless.wav`. The last heard word of C6.20 ends at 3.92 s (the tool's time).
- Without the rule the join is at 3.960 s, in the measured silence 3.92 to 4.00 s. C6.21's cut would start at 3.97 s.
- The sound after that silence: 4.00 to 4.06 s (0.06 s long), loudest sample -21.0 dBFS, 51 in 100 of its energy above 5 kHz. The silence before it is 0.08 s, the measured silence after it 4.06 to 4.37 s (0.31 s).
- With the rule: the join moves to 4.215 s, the middle of the measured silence 4.06 to 4.37 s. C6.20's cut would be 0.07 to 4.18 s (without the rule 0.07 to 3.96 s); C6.21's cut would be 4.34 to 9.20 s (without the rule 3.97 to 9.20 s).
- The manager's silence (STATED, M81): 4.06 to 4.37 s. The join by the rule is INSIDE it: MEASURED.
- Neither row ships from this take, and nothing of it was cut again here.

## The shipped rows whose join would move

None. 12 joins before a row that opens with a wordless sound have a shipped row on one side or both; the rule moves 0 of them (MEASURED). So the ship command writes the same files with the rule on.

## Every join before a row that opens with a wordless sound, on every kept take of a scene

11 takes, 18 such joins; the rule moves 2 of them, 0 with a shipped row beside it. "Ships" names the rows at the join whose shipped file comes from this take.

| take | join | ships | place now (s) | silence it lies in (s) | sound after it (s) | its length (s) | above 5 kHz | silence after that (s) | by the rule |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| peanut.note.wordless | C6.20 / C6.21 | none | 3.960 | 3.92-4.00 | 4.00-4.06 | 0.06 | 51 in 100 | 4.06-4.37 | MOVES to 4.215 |
| peanut.note.take1 | C6.20 / C6.21 | none | 4.075 | 4.05-4.10 | 4.10-4.15 | 0.05 | 69 in 100 | 4.15-4.39 | MOVES to 4.270 |
| peanut.note.take1.remake | C6.20 / C6.21 | none | 6.345 | 6.29-6.40 | 6.40-7.15 | 0.75 | 3 in 100 | 7.15-7.26 | stays: the sound is longer than 0.1 s |
| hand.take1 | A6.22 / A6.66 | none | 27.370 | 27.25-27.49 | 27.49-28.03 | 0.54 | 2 in 100 | 28.03-28.28 | stays: the sound is longer than 0.1 s |
| hand.take1 | A6.66 / A6.79 | none | 29.620 | 29.52-29.72 | 29.72-31.84 | 2.12 | 14 in 100 | 31.84-32.11 | stays: the sound is longer than 0.1 s |
| hand.take1 | A9.16 / A7.09 | none | 35.515 | 35.42-35.66 | 35.66-36.95 | 1.29 | 5 in 100 | 36.95-37.01 | stays: the sound is longer than 0.1 s |
| debt.take1 | D1.04 / D1.r01 | D1.04, D1.r01 | 8.740 | 8.64-8.84 | 8.84-9.31 | 0.47 | 1 in 100 | 9.31-9.46 | stays: the sound is longer than 0.1 s |
| mustache.take1 | D1.12 / D1.r03 | D1.12, D1.r03 | 5.725 | 5.58-5.87 | 5.87-7.28 | 1.41 | 1 in 100 | 7.28-7.42 | stays: the sound is longer than 0.1 s |
| mustache.take1 | D1.13 / D1.14 | D1.13, D1.14 | 10.515 | 10.43-10.60 | 10.60-11.59 | 0.99 | 1 in 100 | 11.59-11.67 | stays: the sound is longer than 0.1 s |
| pride.take1 | D2.70 / D2.71 | D2.70, D2.71 | 4.955 | 4.84-5.07 | 5.07-5.34 | 0.27 | 21 in 100 | 5.34-5.45 | stays: the sound is longer than 0.1 s |
| pride.take1 | D2.77 / D2.78 | D2.77, D2.78 | 25.275 | 25.15-25.40 | 25.40-27.20 | 1.80 | 11 in 100 | 27.20-27.45 | stays: the sound is longer than 0.1 s |
| pride.take1 | D2.78 / D2.r04 | D2.78, D2.r04 | 27.325 | 27.20-27.45 | 27.45-28.04 | 0.59 | 21 in 100 | 28.04-28.51 | stays: the sound is longer than 0.1 s |
| pride.take1 | D2.82 / D2.83 | D2.82, D2.83 | 39.265 | 39.12-39.41 | 39.41-39.94 | 0.53 | 1 in 100 | 39.94-39.99 | stays: the sound is longer than 0.1 s |
| weather.take1 | D2.01 / D2.02 | D2.01, D2.02 | 3.340 | 3.26-3.42 | 3.42-4.37 | 0.95 | 3 in 100 | 4.37-4.72 | stays: the sound is longer than 0.1 s |
| weather.take1 | D2.02 / D2.r01 | D2.02, D2.r01 | 6.525 | 6.36-6.69 | 6.69-8.24 | 1.55 | 5 in 100 | 8.24-8.79 | stays: the sound is longer than 0.1 s |
| weather.take1 | D2.09 / D2.10 | D2.09, D2.10 | 32.535 | 32.45-32.62 | 32.62-34.48 | 1.86 | 0 in 100 | 34.48-34.55 | stays: the sound is longer than 0.1 s |
| peanut.take1 | C6.20 / C6.21 | C6.20, C6.21 | 7.230 | 7.08-7.38 | 7.38-7.79 | 0.41 | 5 in 100 | 7.79-8.02 | stays: the sound is longer than 0.1 s |
| head.take1 | C14.01 / C14.02 | C14.01, C14.02 | 3.175 | 3.06-3.29 | 3.29-3.81 | 0.52 | 90 in 100 | 3.81-3.92 | stays: the sound is longer than 0.1 s |

How each take's joins were planned: peanut.note.wordless: the words heard (small.en); peanut.note.take1: the words heard (small.en); peanut.note.take1.remake: the words heard (small.en); hand.take1: the older way (no words heard on this take); debt.take1: the words heard (small.en); mustache.take1: the older way (no words heard on this take); bottle.take1: the older way (no words heard on this take); pride.take1: the words heard (small.en); weather.take1: the words heard (medium.en); peanut.take1: the words heard (small.en); head.take1: the words heard (small.en).

## What is not known

- UNKNOWN: whether the small sound on the laugh's take is the end of the word "peanut". Nobody in this build has heard it. The manager reads it so (STATED, M81); the rule keeps it with the row before by its length and the two silences, not by what it is.
- UNKNOWN: how often a wordless sound of a future take opens with a sound of 0.1 s or less that stands nearer the row before than its own next sound. The rule would give that sound to the row before. On the kept takes read here that happens 0 times outside the laugh's two takes.
