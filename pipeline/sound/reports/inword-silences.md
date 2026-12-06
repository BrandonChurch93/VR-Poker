# Every silence inside one word, over the shipped voice files

Written Dec 5, 2026, 5:44 PM MT, by the sound's ninth owner, on the lead's mail B1200 (a). No call. No number was moved.
Lengths are MEASURED on the files; the letters beside a silence are a tool's (STATED). Nobody has heard a file.

The question (B1200 (a)): B3.05's "stung." holds a silence of 0.12 s; the check's tolerance is 0.1 s (kit/addenda/009,
section 4: "The tolerance starts at 0.1 s and is the Builder's number to tune, with a measured reason"). "If the
silences that stand directly before a stop's burst (t, k, p, d, g, b, ch) form their own group and 0.12 s lies inside
it, the check gets a second number for exactly that case: the group's largest plus 0.02 s, and no more than 0.16 s
... If the measure does not show that, the row comes back to me with its numbers."

## How it was measured

`node pipeline/sound/inword.mjs pipeline/sound/reports/inword-silences.json` (every row and silence is in that file).

- The files: the 539 shipped voice rows that have words (`public/audio/manifest.json` at `f37411b2`), each cut as the
  check reads it (`audio/voice/cuts/<id>.wav`), and the 4 cuts that do not ship (B3.05, E2.05, E5.08, G3.12).
- A silence: a stretch between two sounding runs (slices of 0.01 s whose loudest sample is within 40 dB of the file's
  peak). It counts for a word when it lies wholly inside the word, from the word's first letter to its last.
- The letters on both sides, read twice: by the forced aligner's own letters (kept for every file, used or refused,
  so not cut off at 0.1 s), and by the letters that ship (cut off at 0.1 s by the check itself).
- The groups: the letter after the silence is t, k, p, d, g, b or the c of "ch" ("before a stop"); it is a hard c or
  a q; the letter before it is a stop's and the one after is not ("after a stop letter": the aligner often puts a
  stop's mark before its closure, as in "Trips", p | s); neither; or the silence lies at the word's first or last letter.

## The table

By the aligner's letters, shipped files, 185 silences. Columns: the count at each length, in hundredths of a second.

| Group | Count | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | Largest |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| before a stop | 96 | 32 | 18 | 11 | 17 | 4 | 4 | 6 | 1 | 1 | 1 | 1 | 0.11 s |
| after a stop letter | 57 | 30 | 8 | 10 | 2 | 5 | 0 | 1 | 1 | 0 | 0 | 0 | 0.08 s |
| before a hard c or a q | 8 | 2 | 1 | 2 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0.04 s |
| no stop letter on either side | 8 | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0.02 s |
| at the word's first or last letter | 16 | 15 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0.02 s |

By the shipped letters, shipped files, 226 silences.

| Group | Count | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | Largest |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| before a stop | 125 | 42 | 22 | 18 | 20 | 8 | 5 | 7 | 1 | 1 | 1 | 0.10 s |
| after a stop letter | 32 | 17 | 1 | 4 | 1 | 5 | 0 | 2 | 2 | 0 | 0 | 0.08 s |
| before a hard c or a q | 9 | 1 | 3 | 2 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0.04 s |
| no stop letter on either side | 12 | 7 | 3 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0.04 s |
| at the word's first or last letter | 48 | 26 | 10 | 7 | 3 | 0 | 2 | 0 | 0 | 0 | 0 | 0.06 s |

The longest before a stop, by the aligner's letters (before | after): D1.07 "doctor." 0.11 s (c | t; the aligner's
answer was refused for it and a hearing placed the row's words); D2.64 "spirit!" 0.10 (s | p); G3.09 "backboard."
0.09 (k | b); A9.25 "ducks." 0.08 (c | k); then 0.07: A7.09 "again." (a | g), B5.09 "respect" (s | p), D1.99 "sticky?"
(s | t), D2.72 "practice." (c | t), E1.14 "bucks." (c | k), G3.11 "jukebox" (e | b).

The cuts that do not ship: B3.05 "stung." 0.12 s (s | t, 3.03 to 3.15 s) is the only silence over 0.03 s.

## What it shows, and what it does not

1. The silences before a stop's burst form their own group: MEASURED yes. With no stop letter beside it, no silence
   inside a word is longer than 0.02 s (0.04 s by the shipped letters). Every silence of 0.05 s and over, in both
   readings, has a stop's letter on one side. B3.05's is of the same build as three that ship: "s", silence, a stop
   ("spirit!" 0.10, "respect" 0.07, "sticky?" 0.07).
2. 0.12 s lies inside the group: MEASURED no. The group's largest is 0.11 s; 0.12 s is one slice of 0.01 s over it.
3. What the shipped files cannot show: a row over 0.1 s could ship only where a hearing placed its words (D1.07 is
   the one that did); the others were taken again or held, and B3.05 is one of those. The largest, 0.11 s, is partly
   the check's own doing.

So by the lead's own words the measure does not show both, and the row went back to him with these numbers.
His rule, if he rules it applies, would give 0.11 + 0.02 = 0.13 s for a silence inside one word
directly before a stop's letter, and the 0.1 s at a word's edges and between words would not move. Until his word
the tolerance is 0.1 s everywhere and B3.05 stays held out.
