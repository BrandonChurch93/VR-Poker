# B6249: the paper (group 3's lines, the rough lower row, the scratch refit)

Written 7:32 AM Mountain Time, Dec 11. Words and forecast: WORDS_b6249.md (e84acbe1, pushed 7:26 AM before any read).
No test run, no draw, no fit, no lay, no build. Searches and reads of text, one call at a time; two counts over
public/audio/manifest.json and the names in public/faces were made by a python one-liner (a count of text, nothing
written but its print). Trees read: the scratch clone /dev/shm/c79 at d3a519d4; root's own trial folders; one file's
text, two folder listings and the head's name of /tmp/wt231 (read alone; nothing written there). Prints kept:
/dev/shm/mi/b6249/s1 to s22 (shared memory, not in git).

## Misses first

1. Report 368 said of the two rough rows "the width is not printed, since the row stops at its first miss". Wrong by
   file. The row checks the width first and prints all its numbers; the record holds them: rough level width 0.575,
   rough seat 0.569, both inside 0.50 to 0.70. Only the greatest height share fails.
2. A find I did not forecast, on stills of mine: /tmp/wt231/pipeline/mouth/proofP.mjs reads --preset at line 45 alone
   and uses it at line 160 only where --take is given; without --take the page is opened on night.open. vparts.sh
   (b4213, line 5) and drawRp.sh (b5244, line 12) pass "--line C6.21 --preset hand.before-draw" and no --take. So by
   the text the stills of VT90L, VT90R and VT90Rp, and every still by vparts.sh, were drawn on night.open and not on
   hand.before-draw as vparts.sh's line 2 says. MEASURED by text; UNKNOWN by print (the draws' logs are not read, and
   whether the file of Dec 9, 9:20 AM is the file that ran is UNKNOWN). Which claims of mine hang on it is not listed.
3. A road I did not forecast (F1 named one road, there are two more by file): the packs road, below.
4. Forecast G1 FAILED, G5 FAILED, G3 failed for the seat, G2 is UNKNOWN by file (below).

## (2) Group 3

Line 1: can a sound file change a page's picture by a road other than the store's rule?
- By file there are three roads in the game. (i) The store's rule (src/faces/store.ts 262 to 283). (ii) The packs:
  where the site carries packs/manifest.json with a faces pack, the laugh's sound is read from the pack
  (store.ts 269 to 274) and the page asks for no <set>/voice/<id>.json, so a drawer's answer is never asked.
  (iii) In live play the talk asks the sound whether a line's file is loaded (src/sound/index.ts 81,
  src/core/systems.ts 49, src/talk/engine.ts 388), so an absent file can change when a line is said.
- In a capture, which every draw of mine is (tools/lib/page.mjs 1 and 45, tools/lib/frozen.mjs 132, mode capture):
  (iii) is shut by text: src/talk/system.ts 187 gives the talk no lineReady in a capture; src/main.ts 304 to 307:
  a capture makes no audio context, plays no sound and reads the list alone, so no .ogg or .mp3 is asked for and no
  probe is made. sound.started() is then empty and the set is the list's first (store.ts 80 to 88): the probe file
  chooses nothing in a draw. A line's length comes from the list, public/audio/manifest.json, which the sparse tree
  holds (blob 48219cb8, the same at d3a519d4 and at the tip 0743e0b4).
  (ii) is shut by text: openPage builds by frozenSite, vite's build alone with public/ beside (frozen.mjs 47 to 50,
  110 to 111), and the tree holds no public/packs. A site built by npm run build on a sparse tree would lack the
  laugh's sound in its pack; no draw of mine is on such a site, by text.
- The level of the sound: the one analyser in src/ outside the test folders is in src/sound/player.ts 366 to 381 and
  is not made in a capture (no audio context). STATED from those lines; the function is not read whole.
- What stays UNKNOWN: by print. No draw of mine printed that no pack was read or that the drawer's answer was taken.
- Forecast: F1 held for one road (iii) and missed road (ii). F2 held. F3 held.

Line 2: does a row another man plays on a drawn page have its file outside voice/?
- MEASURED by count: 658 files in public/faces; 635 of them are in the list; 0 have a first file outside voice/;
  0 voice files lie deeper than voice/<name>. (8 ids of the list hold ".r" and are sfx, such as bed.room_tone; none
  has a file in public/faces, so the store is never asked for them.) F4 held: 0 rows.

Line 3: the other drawer, the draws of b5188 and b5244.
- /tmp/wt231/pipeline/mouth/proofP.mjs (21,888 B, in no branch of mine; two diffs of it are in b4089 and b4432).
  Line 162: "if (!TAKE)" the same answer to every **/audio/*/voice/*.json with the same made sound (line 119); line
  182 loads the page again. vparts.sh and drawRp.sh give no --take, so the answer was laid. F5 held.
- /tmp/wt231 is a whole tree for sound by its listing: public/audio/opus/voice holds 1,254 files, C6.21.json and
  D2.r04.json among them. With --take (b4038's draw of SR1) no answer is laid and the page reads that tree's own file.
- So for sound these draws belong to "asked, answered by the drawer". See miss 2 for their preset.

## (3) The two rough rows, a NOT MET of mine by name

Name: Sal rough, the lower row at the laugh: greatest height share 0.207 (level) and 0.226 (seat) against 0.25 to
0.40. tests/head.sal-b4038-laugh-lower-row.test.ts reads the record pipeline/mouth/built/sal.laughstrip.json
(blob 176a482f, the same at d3a519d4 and at the tip); it measures nothing itself.

What the share is made of (pipeline/mouth/laugh_strip.py lines 27 to 31, columns from lowstrip.py):
- above: the strip's height in a column = min(the lower row's top, the window's lower edge) less the lower lip's
  crest, counted where 0.2 mm or more; the window's lower edge is the upper row's tip (or the crest where higher);
- below: the upper teeth's greatest seen height = the upper lip's rim less max(the upper tip, the crest);
- the share = the greatest of the one over the greatest of the other.

The record, MEASURED (rough b59581fc; film a461f884; pose: jawOpen 0.30, mouthShrugLower 0.60, mouthLowerDown 0.08,
smile 0.78, frown 0.40, sal_laughLowerRow 1.0):

| | width | strip, greatest | upper, greatest | share |
|---|---|---|---|---|
| rough level | 0.575 (73 of 127 columns) | 2.02 mm | 9.75 mm | 0.207 |
| rough seat | 0.569 (74 of 130) | 2.18 mm | 9.64 mm | 0.226 |
| film level | 0.514 (72 of 140) | 2.84 mm | 10.88 mm | 0.261 |
| film seat | 0.543 (76 of 140) | 3.02 mm | 10.58 mm | 0.285 |

What each would have to be for 0.25, the others held:
- the strip: 2.44 mm at level (0.42 mm more) and 2.41 mm at the seat (0.23 mm more). That is the lower row's tops
  higher, or the lower lip's crest lower, by that much: a millimetre of either counts alike.
- the upper teeth's seen height: 8.08 mm at level (1.67 mm less) and 8.72 mm at the seat (0.92 mm less).
- the jaw's weight: the record holds one pose (jawOpen 0.30). How the share moves with the jaw is UNKNOWN by file;
  the row and the lip both ride the jaw. The weights are the faces' and not mine.
- Which of the row's own height and the lip's place sets rough apart from film (2.02 against 2.84 mm) is UNKNOWN by
  file: the record keeps no column lines. My own print of Dec 9 (b4038/SR1.md, roughrows.py, on the rough a25104b6,
  the same four numbers as today's record) says: every seen column, 73 and 74, is stopped by the lower row's own
  tops, none by the upper tips or the rim; the greatest stands at x +17.75 mm; the tops stand under the crest outside
  x -17 to +21. STATED for today's file b59581fc; MEASURED then on a25104b6.

The cheapest mend, already tried once as a scratch trial (SR1, Dec 9, b4038/SR1.md, never placed, no reader):
- ONE number of the recipe: rough.laughLowerRow.axisBehindFrontMm 35.0 to 39.0. The shape sal_laughLowerRow is a
  stiff turn of 9 degrees; 4 mm more of arm lifts every point of the lower row by 0.626 mm and sets it back
  0.049 mm, at the laugh alone. Film not fitted. The reckoning before it: both bars hold for a lift of 0.5 to 0.8 mm
  (0.4 gives level 0.248; 1.0 puts level's width at 0.701).
- MEASURED then (on the rough before the head's upper-lip flap, not on today's file): level 0.266 (2.64 of 9.93 mm),
  width 0.662; seat 0.266 (2.81 of 10.58 mm), width 0.652. Teeth did not bend (0.00000 mm). Least room, lower tops
  to upper tips, 9.08 and 9.02 mm against a bar of 9.0 (before: 9.70, 9.65): a thin margin.
- What it changed from the seat, MEASURED then in parts stills of the take F1.03, frame 124 (not the bar's reading):
  the lower row's px 204 to 344 at 26.3 degrees, the greatest column 5 to 6 px; 921 to 1,461 at 13.3 degrees, 10 to
  13 px; the upper row's px the same; 256 and 907 px differ by more than 8 in a channel, all in the lower row's band.
  SEEN then: four to five lit pieces of lower teeth where the control showed three; none on the lip's skin.
- What it would touch today, forecast and not measured: the two rough rows to about 0.27; the record's rough lines
  and its sha256 row; bytes.json's Sal rough row; nothing at rest; nothing on film. Whether the smile's teeth band
  moves with it is UNKNOWN (that row reads the page).
- Forecasts: G1 FAILED (the share is over the upper teeth's seen height, not the mouth's opening). G2 UNKNOWN by
  file. G3 held at level (0.42 mm), failed at the seat (0.23 mm, under my 0.3). G4 held as to the kind of mend and
  the size from the seat (1 px in the greatest column at 26.3 degrees). G5 FAILED (miss 1).

The other way is the head's: the lower lip's crest 0.5 mm lower at the laugh on the rough file. Not mine.

## (4) The scratch refit, in a few lines

- What: /dev/shm/mi/b6203/built.film.glb, 5,378,748 B, sha256 6890be1a1ab7a009a12c2f06dfb4380b537849c9f290b550a76076806fda5223,
  git blob 1565a8f0. In shared memory alone: on no commit and no branch. Its tool's text and prints are in
  pipeline/mouth/trials/b6203/ (gum_jaw_ease.block.py.txt, chain_*.out, RESULT_b6203.md): the tip's
  fit_mouth_first.py with 20 lines added and one recipe key; against the fit's own file 18 bytes differ, jawOpen's
  step at rows 25694 and 25706 (0.428 and 0.445 mm).
- Rows it moves by my own reading (8 files, sparse clone; one more with the sound laid): scene.sal.lip-rim
  B1705 (3)(a) film from red to green; head.sal-b4038-laugh-lower-row "film: the record speaks of the pair" from
  green to red (red with the control laid as well: it turns on the file's sha256). No other row. 0 px of 921,600
  differ against the control at the laugh and at the widest speech.
- What an offer would still need: (a) it is not a file that could land: it lacks the three changes made in place to
  the film file after that fit (aabb19bd, 3596bfb5, 023fffa2), so the ease would have to be laid on the landed file
  (PAPER_b6225.md, 18 bytes; no lay ordered); (b) the record's film sha256 and bytes.json's row written by their
  tools for the new file; (c) a reading of the joined line's failed rows on a whole tree with it laid; (d) a still
  known to show the ease, and a print that the page drew the file handed to it; (e) two readers and the lead's word;
  (f) the ruling on Sal's head's film file, which both builders would write.

## (5) One pointer, not asked

The numbers 0.000 and 0.000 for the rough rows stand in the test's own header (lines 16 and 17: "rough 0.000 / 0.000",
the fit as it stood at 5ad445c5e, before the shape sal_laughLowerRow) and in b4038/laughstrip.stands_5ad445c5e.json
(MEASURED by read: rough sha256 e0d76e8d836a..., width 0.000 and greatest 0.000 at level and at the seat; that file
carries no sal_laughLowerRow). That is one rough file without that shape; one instance, no rule.
Whether Sal's head's builder read them there, or on such a file, is UNKNOWN.
