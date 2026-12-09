# The ninth card job: its question, and what each outcome would say

Written before the job, Dec 9, 2026 (B4897 (2)). ONE T4, capped at 10 minutes, submitted once. The game's folder built
from cc39f475, no change in src, no file of the game touched. Tools: ninth.page.js (the eighth's reader, unchanged, with
three additions at its end), ninth.mjs, seven.html (job 7's reader, as it was).

## What is known (MEASURED in the jobs before)

- Job 8, the game's page on the card: the eighth's plain set of 24 depth pictures reads 24 of 24 right after ready and
  right before the first film seat still, and 1 of 24 right after it, the same in the game's context and in a fresh one.
  The 23 empty are all of size 512; the one right is of size 2048 (one picture of 2048 a set).
- Job 8, the game's three top maps (512x512) after the first still: Vince's 0 at every px through the texture, Sal's
  and Donnie's no px at 0; a copy of each reads 0 everywhere.
- Job 8, an empty page: 12 of 24 empty at its start with nothing held; the lot changes with filling; the 2048 always right.
- Job 7, a plain page with another reader: 313 of 313 right.
- Under software drawing everything reads right.

## The three parts

**(a) Does it follow size.** The same picture (kind "three": depth 24, a colour beside it, compare on) at 256, 512,
1024, 2048 and 4096. Of each size 4 made alone (made, drawn, read, let go) and 4 alive at once; the sizes upward, then
downward: 16 of each size a set. Read in an empty page (twice, the plain set of 24 before and between) and in the
game's page after the first still, in the game's context and in a second one.

- **a1. Follows size.** Some sizes read empty and others never, the same in the upward and the downward pass and in
  the game's page as in the empty one. Said with the sizes.
- **a2. Does not follow size.** Every size shows empty pictures, or the empty ones move between the two passes or
  between the pages: then in job 8 size stood for something else (the turn a picture is made at), said so.
- **a3. Did not come back.** No picture reads empty in this part: no answer from it.

**(b) Two readers in one page.** seven.html served alone; in it job 7's reader (its own canvas) and the eighth's plain
set (a fresh context), twice each, in the order seven, eight, seven, eight and, in a fresh page, eight, seven, eight,
seven; both with the window and arguments of job 8's empty page. Once more seven first with the window and arguments
of job 7 (2720x1530, the frame limit left on).

- **b1. The reader's way.** In one page job 7's reads all right and the eighth's reads empty pictures, in both orders:
  the difference lies in how the eighth makes or reads its pictures. Then the two ways are listed side by side as the
  next print, and the eighth's empty-page read of job 8 is marked as possibly the reader's own.
- **b2. The window or the arguments.** Job 7's reader too reads empty pictures under job 8's launch and all right
  under its own: the launch is a condition. Said with which.
- **b3. The order.** A reader reads right after the other has run and empty before it (or the other way round): what
  stands on the card first is a condition. Said with which.
- **b4. Both right everywhere.** The empty-page read of job 8 did not come back in this page; UNKNOWN stays for it.

**(c) The three top lights at 2048, in the reader only.** Right before the first still the reader sets the three top
lights' shadow map size to 2048 (the library has not made the maps yet). No file of the game is touched; no size is
changed in src on its strength. Read: the three maps after the first still (their size as made, through the texture,
by copy); the first still's hash beside the usual one of the same job; each still beside the software drawer's still
of the same setting (brought as two files, drawn on the builder's machine from the same folder with the same reader):
the px more than 32 apart in any channel, their count and their box. With it the cost as far as one job shows it: the
card's memory in use after the first still and the still's seconds, usual and 2048.

- **c1. The maps read whole at 2048.** None of the three reads 0 at every px, and the card's still at 2048 stands
  nearer the software's still at 2048 than the card's usual still stands to the software's usual one (counts named).
  Then on this card the size is a condition for the game's own maps as well. It is a reading: no mend, no change in
  src; the cost stands beside it.
- **c2. Still empty at 2048.** One or more of the three reads 0 at every px: size is not the condition for the game's
  maps.
- **c3. The setting did not hold.** The maps read back at 512: no answer from this part.

Whatever it reads: the cause of the empty shadow maps on the card stays UNKNOWN by name unless a part shows it; both
reload rows and the card's two stills stay NOT MET by name; no mend is drawn from a reading.

## Checked before the job, under software drawing on the builder's machine

MEASURED, 3:56 to 4:06 AM MT, software drawer (ANGLE, SwiftShader), the folder of cc39f475:

- (a) empty page: the plain set 24 of 24 right before and between; the sized set 16 of 16 right at each of the five
  sizes, both times (28.38 s). Game's page at 680x382 after the first still, both contexts: 16 of 16 right at each size.
- (b) seven first, the eighth's launch: job 7's reader made 284, 244 read, 244 right, 0 empty, copies 58 of 58 same,
  twice; the eighth's 24 of 24 right, twice (17.45 s). Eight first, job 7's launch: the same counts (18.48 s).
- (c) at 2720x1530, the same reader: usual, the three maps 512, no px at 0, first still f98754ff7a5c (the still's
  seconds 209.99, a type check ran beside its first seconds); with the top lights set to 2048 the setting held (512 ->
  2048 on all three, maps made at 2048, no px at 0, copies the same), first still 746f5e3017ee (220.31 s). The page's
  own count (ESTIMATED from its calls): 820.7 MB of textures usual, 910.7 MB at 2048. These two stills go into the
  job as files, to be read beside the card's.

Written 4:07:02 AM MT.

The software's two stills beside each other (MEASURED): 25,863 px apart at all, 1,765 by more than 8, none by more than
32, the most 31: under software the size alone changes the still little. The job reads the counts over 8 as well as over 32.
