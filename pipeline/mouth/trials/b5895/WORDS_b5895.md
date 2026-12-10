# B5895 (4): words before the tools (written 8:15 AM MT, Dec 10). Reads; no build.

Said first, a slip: before these words I looked into the tip's tree by hand to find where the page's weights come from (grep of the shape's name,
`pipeline/faces/FORMAT.md`, `src/faces/face.ts` lines 118..150, `src/faces/live.ts` lines 930..972, `src/scenes/sal/built/sip.ts`, and a count over
`public/faces`). So what I expect below is not a forecast made blind: I have seen that 0 of Sal's 294 row files carry a curve named mouthRollUpper.

What "the rows' own files" are: `public/faces/<row id>.json` of bfa3d3fa, one a row of the script, with `public/faces/index.json` naming each row's
man. A curve is one byte a frame at 60 Hz, the shape's weight = byte / 255; a shape not listed is not touched by the row (FORMAT.md, section 3).

(a) `ask_sal.py` reads every row file whose man is Sal (lines, cues, sounds; a laugh is a row of kind sound or cue made by pulses) and prints for the
upper lip's roll shape mouthRollUpper: how many rows list it, the greatest weight, the row, its kind, the tick (frame) and how many frames it stays
at that weight and at half of it or over. Then by sum, at that row and tick, with every curve of the row at its weight there, how far piece rows
6479 and 6481 stand from head rows 3378 and 3401 in the tip's rough file (blob f7e0655d). It prints the same for every shape that (d) names.
What the player adds over the rows' curves is in code, not in the rows' files; where a shape of (d) is named in `src/faces` I say the lines and the
numbers as STATED from reading the code, not measured.

(d) the same tool, by the file: of the 70 shapes of the tip's rough head, every shape that steps head row 3378 or 3401 more than 0.5 mm at weight 1
and whose list does not name piece row 6479 or 6481 (a list that is whole names every row; then the piece row's step is read), each with its gap
at weight 1 for both pairs and the greatest weight the rows' files ask of it. Wider than asked and said as such: every pair of a piece row standing
on a head row at rest (61 pairs), every shape, the pairs that part by over 0.001 mm at weight 1. The tip's film file is read the same way as one
more line (not asked; a read alone).

(b) only if (a) gives a gap over 1 mm at a weight the page asks. If not, no stills are drawn for (b) and I say so.

(c) the page's own count of draw calls: my scratch draw tool `proofb29.mjs` gets one flag `--stats` that prints, after the still, the page's
`vrPoker.stats()` (calls and triangles of the last drawn frame) and `vrPoker.measure.draws()` (the count by part). The change is pushed as a patch
beside these words before it is run. Two draws on the tip's page, the seat's frame of B5872 (3) (70 degrees, 1280 x 720, rough, the laugh's peak):
the tip's file as it stands, and the build (ac9cdbe3) handed by --head. Each drawn once; a failed draw stops; no second try.

What I expect: (a) the greatest weight of mouthRollUpper asked by Sal's rows is 0, so the gap from it is 0.000 mm and (b) is not drawn; (d) names
two shapes, mouthRollUpper and sal_laughUpperLip, and no other; (c) the same count of calls with both files. If a read is other than this I mail at once.

Then, by B5895 (5): the cause of the patch over Sal's left eye in the stills of B5872, by leaving draws out; its words come before its tool.
All writes in shared memory; root is printed before each read and each draw; stop at 350 MB; nothing drawn that would take root under 500 MB.
