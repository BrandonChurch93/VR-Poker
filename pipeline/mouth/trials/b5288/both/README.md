# B5446 (4): what the readers of sheet m466 find in both cells and not in the copy

One read, no build, no draw. `both.py d` (print `both.out`) lays the carried film file (e681627e) drawn by part from the close camera, files alone,
on the close laugh still in hand (sheet 13's row 2 A and row 4), and reads the code for the shadow passes. `pic_both.py` makes the picture.
`../lining/lin2.py` got one line: with a folder as its argument it also saves the rows that stand before the skin at the laugh; its print is the same
byte for byte as `lin2.out` (cmp).

How well the part drawing sits on the still, MEASURED: 0.944 of the px drawn as teeth are tooth-coloured; 0.991 of the tooth-coloured px are drawn as teeth.

| thing | part nearest the eye there, MEASURED | whose |
| --- | --- | --- |
| (a) bright orange-red px (R over 180, R over G over 1.9): 461 in the cell | skin 461 of 461; 362 in the readers' left place (rows' rest place x -45.6..-31.6, z +27.7..+50.3 mm: the skin of the mouth's corner turning in), 5 at the right, 93 in the line of (c), 1 elsewhere | part 0, the head's; base colour picture there R over G 1.86 middle |
| (b) the checker's place, cell x 330..400, y 240..252 | tongue 917 of 923 px, lining 6 | the mouth's (part 3) |
| (c) the line under the middle lower teeth: 93 px, cell x 344..383, y 272..275 | skin 93 of 93, 13 rows 5511..6448 at rest y -109.1..-106.4, z +59.7..+62.1 mm (the lower lip's inner edge); stored colour white; base colour picture there (174, 92, 85), R over G 1.91 | part 0, the head's |

(b) further, MEASURED: the tongue's 122 rows all sit on one place of the head's pictures (one value in each of the three pictures), so the pattern is
not from a picture. The luma is smooth in the place's two top lines (steps of 0 to 1) and from the third line down steps 2 to 5 levels px to px
(85 89 84 88; 87 90 87 90 84). STATED from the code, not proved by a draw: three 0.185's PCF shadow turns its five taps by a noise of the px's own
place (`interleavedGradientNoise( gl_FragCoord.xy )`, shadowmap_pars_fragment.glsl.js), which gives a px-fine grain wherever a shadow's edge falls.
Whether that is the cause here: UNKNOWN.

(d) the shadow passes, STATED from the code: WebGLShadowMap.js draws a one-sided material's BACK side into a shadow picture unless `shadowSide` is
set; src/ sets none; capture/api.ts sets PCFShadowMap; on film the head casts (headcast.ts lifts it on rough alone) and two lights cast on Vince: the
lamp (2048 px, bias -0.0002, normalBias 0.012) and his top light (512 px, bias -0.0008, normalBias 0.024, strength 0.55). MEASURED on the file: of the
lining's 554 triangles, 38 have all rows among the 42 that stand before the skin at the laugh; the lamp at rest (0, 1.61, 0) sees 28 of them from the
back and 10 from the front; his top light at rest (-0.76, 2.51, 0) sees 2 from the back and 36 from the front. So by the rule 28 are drawn into the
lamp's shadow picture and 2 into the top light's. Whether a shadow from them shows on the skin: UNKNOWN (no draw; the receiver is pushed 12 mm and
24 mm along its normal before the look-up, the lining stands out 6.47 mm at most). The lamp's swing at the laugh's tick is not read.

Slips: the first run took the lights' places by guess; it is not kept and nothing was reported from it. Which tool wrote the stored colour on the
skin's 2,401 rows that are not white is not read here.

## Vince's head's builder's second upper-lip form: are his rows on the opening's loop

`looprows.py` (print `looprows.out`), files in hand, no build, no fetch (the placed pair's two blobs ce2108cb and b8de1b3f written out of the repo's
own store to /dev/shm). MEASURED on the placed files: film's loop is 127 skin rows (148 triangles join skin and lining), rough's 32 (64); of his
181 film rows and 42 rough rows 0 are on the loop and 0 stand at a loop row's place; the nearest written row stands 3.05 mm (film) and 3.99 mm (rough)
from the loop. On the carried files (e681627e, ad91a0d7) the rim hangs on doubled points (94 and 33 skin rows at a lining row's place) and the rows'
NUMBERS are not the placed files' (film: 13 of 172 at the same rest place; rough: 22 of 40), so there the read is by place alone: nearest 3.05 mm and
3.99 mm. The first form of the script looked for the loop by the skin's open edges near the teeth's middle and found none; it is not kept.

## B5457 (2): is the head under the carried files an older head than the placed one

`headsame.py` (print `headsame.out`), ONE read, no build. RESULT: the same head in another order, both tiers.
- film: of the placed head's (blob ce2108cb) 16,050 skin rows, 15,975 have a carried (e681627e) skin row within 0.01 mm (15,974 within 0.0001 mm);
  the other 75 all stand at one place (-2.0, -192.6, -107.2 mm), 58.437 mm from the nearest carried row, and are in no triangle. All 15,910 carried
  skin rows have a placed row within 0.01 mm. Hair 6,039 of 6,039 and brow 206 of 206. On the pairs: 68 of 68 shapes held by both; stored colour
  differs on 57 pairs (placed middle (20, 20, 20), carried (13, 4, 4); around the opening, and one row at y -185.7); a shape differs on 1 pair
  (jawOpen 2.5809 mm, the same row at y -185.7); the same row NUMBER in both files on 810 pairs only.
- rough: of the placed head's (blob b8de1b3f) 4,203 skin rows, 4,135 have a carried (ad91a0d7) skin row within 0.01 mm; the other 68 stand at that
  same one place and are in no triangle. All 4,135 carried skin rows pair. Hair 1,496 of 1,496, brow 60 of 60. Colour, normals and shapes differ on 0 pairs.
- the commits, STATED from the fits' own logs and MEASURED by blob id: the carried film file's skin is the refit's (VT90R: inFromCommit 7a0b7d32;
  VT94fR: b79ccfcb; inSha256 e46e8164 both), and the file at b79ccfcb:public/assets/men/vince-head.film.glb is blob ce2108cb, sha256 e46e8164: the
  placed film file itself. The carried rough's fit read the head of 7a0b7d32 (inSha256 cf2fda54), which is blob b8de1b3f: the placed rough file
  itself. Which commit first held the two placed blobs is not read (the scratch clone is shallow; nothing is fetched).
Why the row counts differ, STATED from the fit's log: the fit takes the placed mouth's inside out (film 11,663 triangles) and lays its own, and
writes the rows in its own order.

## B5508 (1): the ONE measure on the SECOND line dark pair (ldmeasure2.py, ldmeasure2.out, ldnew2.py, ldnew2.out, measure2.sh), 5:21 to 5:26 PM MT, Dec 9

Vince's head's builder's second trial film file (blob 8f4a8fd1 at dccf8e67, pipeline/heads/vince/tripo/scratch/line_dark_pair2/), read from a bare
scratch repo in /dev/shm; nothing was fetched into the repo on root. One refit of VT90R's recipe over it (212 s; refit film sha256 35a68518), one
scratch carry of the carried file's piece (made file sha256 a53f935b, 8,458,108 B), one close draw of the laugh's peak (67 s). Nothing named, nothing
placed, no file of his or of the page changed. All MEASURED.

- The files: the made file differs from the carried one e681627e in stored colour alone, on 346 rows, all skin (the first pair: 330): rest places,
  triangles, parts, normals, uv and all 68 shapes' steps the same to 0.000000.
- Bright orange-red px by rq3's rule (R over 180 and R over G over 1.9) in the close cell:

| place | before (the carried file) | the first pair (ldmeasure.out) | the second pair |
| --- | --- | --- | --- |
| all the cell | 461 | 325 | 270 |
| the left corner | 363 | 215 | 160 |
| the right corner | 5 | 74 | 74 |
| the line under the middle lower teeth | 93 | 22 | 22 |
| elsewhere | 0 | 14 | 14 |
| the readers' left place alone | 362 | 192 | 93 |
| the readers' right place alone | 5 | 28 | 28 |

- Of the before's 461 px, 49 are still by the rule and 412 are gone (all by R at 180 or under); 221 px are NEW by the rule (the first pair: 137):
  115 in the left corner, 74 in the right, 18 on the line, 14 elsewhere. By the part mask 216 of the 221 lie on skin and 5 on the lining.
- What the new px were before (ldnew2.out): skin tones that did not meet the rule, the left corner's middle (178, 125, 108) and after (190, 92, 67):
  R rose on 111 of the 115 and G fell on all 115. The right corner's 74: (191, 128, 109) to (203, 96, 70), R rose on 55. So beside the darkened rows
  the skin's px read redder and, in R, brighter than before. Why R rises where stored colours only fall is UNKNOWN to me (it is the skin's material
  or the head's rows; not probed).
- Seen on the picture (stills/mouth1/b5508_linedark2.png; the left corner ENLARGED 4x, nearest): the upper part of the orange band reads dark red
  where it read orange; a bright orange patch stands at the band's lower end by the lower lip, and thin bright lines beside the darkened part.
- The first pair's still is not in hand (the scratch was emptied after it), so the second pair is set beside the first by the printed counts and not
  px by px. No bar was set; the readers decide (B1489).
