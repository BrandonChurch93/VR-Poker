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
