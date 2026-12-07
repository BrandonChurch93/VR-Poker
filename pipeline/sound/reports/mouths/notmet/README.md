# The three rows that stay NOT MET, and what would mend each at no credits (the lead's mail B1361 (5); Dec 6, 2026)

Written Dec 6, 2026, 1:13 AM MT by the sound's ninth owner. Labels: MEASURED (this owner ran it and read the number),
STATED (a tool or a page says so), UNKNOWN. Nobody in the build can hear: nothing here says how a line sounds.

NOTHING HERE IS BUILT. Each mend is a new naming or a new line of rule, so each waits on the lead's word. The rows
ship as they are and nothing is bought (B1356 (2)). No caption is changed to fit a take (B1165). No number moves (B1214).

## The files

- `notmet_trial.mjs.txt`, `notmet_trial.out.jsonl`: each row's sounding runs, the aligner's kept answer, and what the
  second way says if the row were named today. All three stay not timed.
- `second_way_silence.mjs.txt`: why naming A3.16 is not enough (the hearing's "to" holds a measured silence).
- `dry_runs.mjs.txt`, `dry_runs.out.txt`: every candidate placement put through the rule's own proof (`fitToSound`,
  `toolFault`), with the largest move from the service's times.
- `swedish_hearing.py.txt`, `swedish_hearing.small.json`: D1.157 heard by the hearing tool's model of many languages.
- The scripts ran from `/tmp/look/mouth` against a tree that holds the mouths' code (`/tmp/look/heads`); change the
  path `T` before running. `.txt` so that no tool compiles them. They write nothing.

## A3.16, Sal, "Forty to you.", 1.75 s

- MEASURED: the file sounds 0.03 to 1.63 s; a silence of 0.13 s at 0.76 to 0.89 s. Aligner: "Forty" 0.201 to 0.583
  (score 0.965), "to" 1.006 to 1.328 (0.966), "you." 1.489 to 1.549 (score 0). The kept hearing (small.en) wrote
  "40 to you.", one for one the row's words: 0 to 0.56, 0.56 to 1.14, 1.14 to 1.40.
- Named for the second way as the rule stands, it is refused: a hearing lays each word from the end of the word before,
  so the silence falls inside its "to", and a word is not said across a silence over the tolerance.
- THE MEND: the lead names the row, and the second way gains one line with its test: a hearing's word that holds a
  measured silence longer than the tolerance starts at that silence's end. Dry run: no fault; Forty 0.03 to 0.56, to
  0.89 to 1.14, you. 1.14 to 1.40; largest move 0.16 s (a start), 0.15 s (an end).
- UNKNOWN: where "you." starts (1.14 by the hearing, 1.23 by the service, 1.489 by the aligner at score 0); the file
  has no silence between "to" and "you.".
- Paid, not needed: a new take, 19 credits (the first sent 43 characters and was charged 19).

## A10.30, Donnie, "Aw, man.", 1.57 s

- MEASURED: one sounding run, 0.03 to 1.51 s. Aligner on the row's words: 0.011 and 0.001. Both hearings wrote
  "Oh, man." (the first take ships by B777; its one remake was not kept).
- THE MEND: the aligner is given the words both hearings wrote, and its times go onto the row's own two words by
  their place; the caption stays. Dry run: "Oh," 0.382 to 0.483 (score 0.844), "man." 0.725 to 1.268 (0.206); no
  fault; the first word's start moves 0.252 s from the service's.
- AGAINST IT: the first word then starts 0.35 s after the file's first sound; UNKNOWN what sounds from 0.03 to 0.38 s.
  A variant for the lead to rule: the first word from the file's first sounding slice.
- Not picked: the two hearings' own times by place (they lie 0.24 s apart on the start of "man.").
- Paid, not needed: a third take, 11 credits (each of two takes sent 25 characters, charged 11); B777 and B778 ask
  the lead's word for it.

## D1.157, Vince, "Jag älskar dig.", 1.76 s

- MEASURED: the file sounds 0.01 to 1.72 s; a silence of 0.17 s at 0.58 to 0.75 s. Aligner (English letters): Jag
  0.081 to 0.425 (0.591), älskar 0.91 to 1.315 (0.646), dig. 1.376 to 1.639 (0.088; the line is 0.1). The English
  hearings wrote "Yogelskade" and "Jörg Elsgårdet".
- THE MEND, MEASURED at 1:08 AM MT: faster-whisper's model `small` (many languages; its page STATES MIT), told the
  line is Swedish, wrote "Jag älskar dig." one for one (its likelihoods 0.823, 0.904, 0.988): 0 to 0.44, 0.44 to 1.34,
  1.34 to 1.52. Not told the language, it guessed English (0.58) and wrote "I love you": the language must come from
  the script. With A3.16's one line: Jag 0.01 to 0.44, älskar 0.75 to 1.34, dig. 1.34 to 1.52, no fault.
- What it needs: the lead's naming; `pipeline/sound/stt/hear.py` and `pipeline/sound/hear.mjs` take a language and
  this model for a row not in English. The model (464 MiB) was fetched at no cost and deleted after, for disk.
- Paid, not needed: the row alone, about 16 credits (35 characters at the ledger's 0.44 credits a character).
