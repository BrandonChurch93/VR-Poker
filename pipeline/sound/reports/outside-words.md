# A sound outside the row's words: the field, and what a mouth made from it measures

Written Dec 6, 2026, 2:54 AM MT by the sound's ninth owner, for the lead's ruling B1398 (4)(b) (Dec 6, 2026, 2:41 AM MT): "a field for a sound after the last word, so that the 5 stretches at the end and the 5 at the start with no sound_lead carry a pulse; then the count again on the merge." No call, no credits, no sound file changed. Nobody in the build can hear: every line below is a number or says UNKNOWN.

## The field (MEASURED)

`items.<row>.timing.soundOutsideWords` in `public/audio/manifest.json`, the same in the timing file beside each voice file and, with its rule and its note, in the cut's own JSON. Rule and code: `OUTSIDE_WORDS`, `soundOutsideWords` and `loudestIn` in `pipeline/sound/lib/retime.mjs`; written in `pipeline/sound/timing.mjs` (`timeCuts`), carried by `pipeline/sound/lib/ship.mjs`. Tests: `tests/sound.retime.test.ts`, the last block; the rows are pinned by id.

- `after`: from the end of the row's last word to the end of the file's last sounding slice, when that is over 0.5 s.
- `before`: from the start of the file's first sounding slice to the start of the row's first word, when that is over 0.5 s and the script row has no `sound_lead`.
- Each stretch: `start`, `end`, `sounds` (seconds of it that sound: slices of 0.01 s within 40 dB of the file's own peak), `loudest` (`at`: the start of its loudest slice; `dbUnderPeak`: how far that slice lies under the file's own peak).
- It moves no word time. What the sound is stays UNKNOWN.

| Row | Side | Start (s) | End (s) | Sounds (s) | Loudest at (s) | dB under the file's peak | First / last word as placed |
|---|---|---|---|---|---|---|---|
| `A7.05` | after | 1.575 | 2.14 | 0.475 | 1.59 | 11.5 | "truth." 1.131 to 1.575 |
| `A10.39` | before | 0.03 | 0.91 | 0.88 | 0.88 | 7.7 | "Well" 0.91 to 1.15 |
| `A12.04` | before | 0.03 | 0.845 | 0.495 | 0.18 | 0 | "Don't" 0.845 to 1.086 |
| `B1.04` | after | 0.853 | 1.36 | 0.217 | 0.88 | 9.9 | "bets." 0.568 to 0.853 |
| `C11.14` | before | 0.03 | 0.582 | 0.382 | 0.18 | 0 | "Okay," 0.582 to 0.942 |
| `D1.15` | after | 2.2 | 3.04 | 0.64 | 2.76 | 0 | "do?" 1.72 to 2.2 |
| `D1.124` | after | 2.767 | 3.98 | 0.713 | 2.81 | 16.1 | "love?" 2.506 to 2.767 |
| `D1.158` | after | 1.111 | 1.74 | 0.369 | 1.4 | 1.5 | "that?" 0.791 to 1.111 |
| `D2.34` | before | 0.03 | 0.789 | 0.679 | 0.72 | 6.8 | "So" 0.789 to 0.93 |
| `H1.12` | before | 0.02 | 1.202 | 1.042 | 1.18 | 0.1 | "Ahh!" 1.202 to 1.302 |

Read from the table (MEASURED): in A12.04, C11.14 and D1.15 the file's own peak lies inside the stretch where no word is placed (0 dB under); in H1.12 the stretch's loudest slice is 0.1 dB under the peak, in D1.158 1.5 dB. In A7.05, A10.39, B1.04, D1.124 and H1.12 the loudest slice lies within 0.05 s of the word beside the stretch. Whether a stretch holds a sound that is no word, or a word of the row that the timing placed late or ended early, is UNKNOWN. STATED by the tool that hears (`audio/records/words-heard.json`, model small.en, heard by nobody): it starts the first word of each of the five `before` rows at 0 s; for H1.12 the model medium.en wrote "Pfft!" at 0 to 0.66 s before "Ahh!".

## What the faces' maker does with it (MEASURED in scratch; `pipeline/faces` is not edited on this branch)

The faces' maker (`pipeline/faces/lib/perform.mjs`) does not read the field: the ten rows' mouth files on this branch were made again by it as it stands and differ from before only by the timing file's hash. Two readings were tried in a scratch tree and taken back; each is given below as a patch for the faces' owner, whose file it is. The count is the one of B1375 (2) (`pipeline/sound/reports/mouths/gaps/gaps.mjs.txt` on `agent/pipeline-sound`): rows with words in which the mouth is shut (jaw not more than 0.02 over its rest) and still for over 0.5 s while the file sounds.

| | Rows of the ten that get a pulse | Unbroken over 0.5 s, rows with words | In all over 0.5 s, rows with words |
|---|---|---|---|
| The maker as it stands (the field not read) | 0 of the 10 stretches | 1 (A10.39 0.6 s) | 6 (A10.13 0.533, A10.39 0.733, C5.05 0.617, D1.124 0.7, E4.09 0.533, H1.12 0.667) |
| Patch A: a wordless stretch of the plain kind on each stretch, pulses by the maker's own bar (0.2 of the row's loud level) | 6 (A12.04 2, C11.14 2, D1.15 2, D1.158 1, D2.34 1, H1.12 5); none in A7.05, A10.39, B1.04, D1.124 | 1 (A10.39 0.6 s) | 6, the same rows and seconds |
| Patch B: as A, the stretch read against its own loudest frame | 8; none in A7.05, B1.04 (the loudness only falls there: no peak) | 0 | 6 (A10.13 0.533, A10.39 0.567, C5.05 0.617, D1.124 0.7, E4.09 0.533, H1.12 0.667) |

The rows A10.13, C5.05 and E4.09 are none of the ten: their shut stretches lie between words. The count on the merge that holds the heads is to be read again there.

### Patch A

```diff
diff --git a/pipeline/faces/lib/perform.mjs b/pipeline/faces/lib/perform.mjs
index 592b9ceb..5e08d68d 100644
--- a/pipeline/faces/lib/perform.mjs
+++ b/pipeline/faces/lib/perform.mjs
@@ -219,6 +219,11 @@ export function perform(inp) {
   const stretches = [];
   if (wordless) stretches.push({ from: 1, to: last - 1, text: row.text || row.tag || "" });
   else if (voice && row.sound_lead) stretches.push({ from: 1, to: frameOf(times[0].start - 0.05), text: row.sound_lead });
+  // a sound outside the row's words, as the sound's timing names it (items.<row>.timing.soundOutsideWords, the
+  // lead's ruling B1398 (4)(b)): MEASURED there, and UNKNOWN what it is, so the plain kind and no sheet face
+  const outside = !wordless && voice && voice.timing ? voice.timing.soundOutsideWords : null;
+  if (outside && outside.before && !row.sound_lead) stretches.push({ from: Math.max(1, frameOf(outside.before.start)), to: frameOf(times[0].start - 0.05), text: "" });
+  if (outside && outside.after) stretches.push({ from: frameOf(times[times.length - 1].end + 0.05), to: Math.min(last - 1, frameOf(outside.after.end)), text: "" });
   for (const st of stretches) {
     const { kind, size } = wordlessKind(data.wordless, st.text);
     let pulses;
```

### Patch B (holds A)

```diff
diff --git a/pipeline/faces/lib/perform.mjs b/pipeline/faces/lib/perform.mjs
index 592b9ceb..27f1fdc3 100644
--- a/pipeline/faces/lib/perform.mjs
+++ b/pipeline/faces/lib/perform.mjs
@@ -219,10 +219,19 @@ export function perform(inp) {
   const stretches = [];
   if (wordless) stretches.push({ from: 1, to: last - 1, text: row.text || row.tag || "" });
   else if (voice && row.sound_lead) stretches.push({ from: 1, to: frameOf(times[0].start - 0.05), text: row.sound_lead });
+  // a sound outside the row's words, as the sound's timing names it (items.<row>.timing.soundOutsideWords, the
+  // lead's ruling B1398 (4)(b)): MEASURED there, and UNKNOWN what it is, so the plain kind and no sheet face
+  const outside = !wordless && voice && voice.timing ? voice.timing.soundOutsideWords : null;
+  if (outside && outside.before && !row.sound_lead) stretches.push({ from: Math.max(1, frameOf(outside.before.start)), to: frameOf(times[0].start - 0.05), text: "", own: true });
+  if (outside && outside.after) stretches.push({ from: frameOf(times[times.length - 1].end + 0.05), to: Math.min(last - 1, frameOf(outside.after.end)), text: "", own: true });
   for (const st of stretches) {
     const { kind, size } = wordlessKind(data.wordless, st.text);
     let pulses;
-    if (voice) pulses = pulsesOf(loud, st.from, st.to);
+    if (voice && st.own) {
+      // a stretch the sound's timing names is read against its own loudest frame, so a quiet sound still has peaks
+      let m = 0; for (let f = st.from; f <= st.to; f++) m = Math.max(m, loud[f]);
+      pulses = m > 0 ? pulsesOf(Float64Array.from(loud, (v) => Math.min(1, v / m)), st.from, st.to) : [];
+    } else if (voice) pulses = pulsesOf(loud, st.from, st.to);
     else { pulses = []; const n = kind.silentPulses, a = Math.round(0.2 * hz), b = last - Math.round(0.45 * hz); for (let i = 0; i < n; i++) pulses.push({ frame: Math.round(n === 1 ? a + 4 : a + ((b - a) * i) / (n - 1)), level: 1 - 0.15 * i }); }
     pulseNotes.push({ sound: kind.kind, size, from: st.from, to: st.to, pulses: pulses.length });
     if (!pulses.length) { warnings.push(`no pulse was found in the wordless stretch "${st.text}" (frames ${st.from} to ${st.to})`); continue; }
```

## The stretches given to the tool that hears (the lead's ruling B1409 (4); Dec 6, 2026, 3:07 AM MT)

Each file was cut to its stretch alone (ffmpeg, `-ss`/`-to`, pcm_s16le) and given to `pipeline/sound/stt/hear.py`, both
models, no paid call. What the tool wrote is STATED by a tool and heard by nobody. No word time was changed. All the
writings with their times and weights: `outside-words/heard-stretches.json` (times from the piece's own start).

| row | the row's words | the stretch, s | small.en wrote | medium.en wrote | a word of the row in both? |
|---|---|---|---|---|---|
| A12.04 | Don't ask. | 0 to 0.43 | "Thanks for watching!" (first word's weight 0.004) | "You" (0.014) | no |
| C11.14 | Okay, fine! It's a good hand! Happy? | 0 to 0.582 | "Oh!" 0 to 0.32 (0.277) | "O-" 0 to 0.52 (0.17) | no, as written |
| D1.15 | Vince, what do you actually do? | 2.2 to 3.04 | "2" 0 to 0.12 (0.016) | "you." 0 to 0.04 (0.02) | no |
| H1.12 | Ahh! Cold! Okay, okay. I probably had that coming. | 0 to 1.202 | "BOOF!" 0 to 0.6, "AHHH!" 0.76 to 1.02 | "PFFT!" 0 to 0.66, "AAAAAA-" 0.86 to 1.04 | yes: the first word, after a sound that is no word |
| D1.158 | How do you know that? | 1.111 to 1.74 | "If you enjoyed this video, please like and subscribe! Thanks for watching! I'll see you next time!" | "I'll see you next week." | see below |

Two controls, MEASURED on the same tool: 0.629 s of digital silence: small.en wrote "You", medium.en "Thank you.";
0.629 s of pink noise: small.en wrote nothing, medium.en "Thank you very much.". So "you" and sentences of thanks are
what this tool writes where no speech is. On that ground this record does not count medium.en's "you." on D1.15, nor the
"you" inside both sentences on D1.158 (placed at 0 to 0 s and 0 to 0.04 s), as a word of the row. That reading is this
owner's; the lead may rule otherwise.

More pieces, cut to place the words beside the stretches:

- H1.12, 0 to 1.302 s (the stretch and the shipped first word): small.en "BOOF!" 0 to 0.58, "AHHH!" 0.74 to 1.28;
  medium.en "PFFT" 0 to 0.64, "AHHH" 0.86 to 1.08. The shipped "Ahh!" stands at 1.202 to 1.302 s (the forced aligner);
  the service's letter times had it at 0.96 to 1.28; medium.en on the whole file wrote "Pfft!" 0 to 0.66, "Ahh!" 0.96 to
  1.52. BY MEASURE the shipped start of "Ahh!" is later than every other reading: by 0.24 s against the service and the
  whole-file hearing, by 0.34 to 0.46 s against the hearings of the piece. Nothing was changed.
- C11.14, 0.582 to 0.942 s (the shipped "Okay," alone): "Okay" / "OKAY". 0 to 0.942 s: small.en one word "Okay!" 0 to
  0.68; medium.en "O K A Y" with "O" 0 to 0.6. On the whole file small.en wrote "Okay," from 0 s. The tool writes one
  word over the stretch and the shipped word together, not two. UNKNOWN whether the stretch is a sound of its own or the
  first sound of "Okay" drawn out.
- D1.15, 1.72 to 2.2 s (the shipped "do?" alone): "We do." / "we do." ("do" at weights 0.958 and 0.918). 1.72 to
  3.04 s: "We do." with "do." ending at 0.46; "I really do." with "do." ending at 0.48, which is 2.18 to 2.2 s of the
  file. The last word is written inside its shipped time and no word after it. What sounds from 2.2 to 3.04 s, where the
  file's own peak lies (2.76 s), is UNKNOWN.
- A12.04, 0 to 1.086 s (the stretch and the shipped "Don't"): "Don't." 0 to 1.02 / "don't" 0 to 0.56.

Read by the ruling's own rule: H1.12's first word is late by measure, behind a sound that is no word at 0 to about
0.6 s; A12.04, D1.15 and D1.158 stay sounds outside the words; C11.14 stays one as written, with the open point above.

## Two first words moved by the lead's ruling (B1420 (2) and (3); Dec 6, 2026, 3:23 AM MT)

The ruling: "H1.12: the first word's start moves from 1.202 s to 0.96 s, where the service's letter times and medium.en
on the whole file agree; the sound before it (0 to about 0.76 s) stays a sound outside the words with its own shape."
"C11.14: both tools write 0 to 0.942 s as one word, so the stretch is taken as the first sound of Okay drawn out: the
word's start moves to 0 s, for the mouth and the caption alike." A12.04, D1.15 and D1.158 stay sounds outside the words.

What was built, at no credits and with no sound file changed:

- `FIRST_WORD_START`, `ruledFirstWordStart`, `withFirstWordStart` in `pipeline/sound/lib/retime.mjs`: a list of the two
  rows, each with the start the lead ruled. Only the first letter of the first word moves: it starts at the ruled start
  and ends where it ended; no other letter and no other word moves. A word never starts before the file's first sounding
  slice, so C11.14's start is 0.03 s (MEASURED: where the file first sounds) for the ruling's 0 s.
- `pipeline/sound/timing.mjs` applies it to a row whose timing passed, before the field for a sound outside the words is
  read, and writes `timing.firstWordStart` (`from`, `to`, `asked`, the rule) into the cut's own JSON.
- Shipped by `node pipeline/sound/sound.mjs ship --piece H1.12` and `--piece C11.14`; the two mouth files made again by
  the faces' unedited maker, `node pipeline/faces/faces.mjs --row H1.12,C11.14`.

MEASURED, before and after:

| row | first word before | first word after | the field before | the field after |
|---|---|---|---|---|
| H1.12 | Ahh! 1.202 to 1.302 s | Ahh! 0.96 to 1.302 s | before the words: 0.02 to 1.202 s, sounds 1.042 s, loudest slice at 1.18 s | before the words: 0.02 to 0.96 s, sounds 0.8 s, loudest slice at 0.19 s (4.6 dB under the file's peak) |
| C11.14 | Okay, 0.582 to 0.942 s | Okay, 0.03 to 0.942 s | before the words: 0.03 to 0.582 s | none: the row has no sound before its words |

Every other word of both rows stands where it stood (pinned in the two test rows of `tests/sound.retime.test.ts`). The
field's rows are nine now: four before the first word (A10.39, A12.04, D2.34, H1.12), five after the last.

The mouth's shapes, read from `public/faces/<row>.json` before and after (the jaw's curve, 0 shut to 1; the maker as it
stands, which has not yet the second reading of B1409 (2)):

- H1.12, the word in the mouth file: Ahh 1.200 to 1.300 s before, 0.967 to 1.300 s after. The mark "open": 1.200 to
  1.233 s before, 1.083 to 1.117 s after. The jaw each 0.1 s from 0 to 1.5 s, before:
  0.00 0.26 0.27 0.20 0.21 0.01 0.02 0.13 0.00 0.05 0.25 0.25 0.01 0.11 0.01 0.02; after:
  0.00 0.26 0.27 0.20 0.21 0.01 0.02 0.13 0.00 0.05 0.10 0.00 0.09 0.15 0.01 0.02. The same to 0.9 s; from 1.0 s the
  jaw's values differ: 0.25 and 0.25 before at 1.0 and 1.1 s, 0.10 and 0.00 after. The jaw's top in 0 to 1.5 s: 0.341 at
  1.033 s before, 0.275 at 0.200 s after. Whether the mouth lies on the word is UNKNOWN: nobody saw it against the sound.
- C11.14, the word in the mouth file: Okay 0.583 to 0.950 s before, 0.033 to 0.950 s after. The marks "open": 0.583 and
  0.833 s before, 0.133 and 0.683 s after. The jaw each 0.1 s from 0 to 1.1 s, before:
  0.00 0.12 0.10 0.03 0.00 0.09 0.06 0.07 0.17 0.09 0.09 0.02; after:
  0.00 0.08 0.05 0.02 0.00 0.11 0.09 0.05 0.07 0.10 0.09 0.02. The jaw's top in 0 to 1.1 s: 0.169 at 0.800 s before,
  0.271 at 0.550 s after.

A pinned number moved, rewritten by `node pipeline/sound/marknumbers.mjs --before HEAD --write` in the same commit
(B565 (4)): the rows whose first word comes more than 0.1 s after the first sound, 214 before, 213 now (C11.14 left;
H1.12 stays among them, its word 0.94 s after the file's first sound). No line changed length: 0 lines, 0.000 s.
