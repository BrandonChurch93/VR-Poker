# B5895 (5): the patch over Sal's left eye in the stills of B5872; words before its tools (written 8:21 AM MT, Dec 10). No build.

Why I go on to it: (a) reads weight 0 for the roll shape on all 294 of Sal's rows, so (b) is not drawn; (d) reads no gap at a weight the rows ask
other than the laugh shape's own, which is the build of B5888; (c) reads the same count with both files. No sum of a mend is owed by these reads.

The patch, as read in B5872 (split_sal.out): the tip's rough file (f7e0655d) against my carried rough (523eaa32), the laugh's peak, 1280 x 720:
close (13.3 degrees) 184 px at x 738..784, y 119..134, greatest step 140; seat (70 degrees) 29 px at x 650..666, y 318..324, greatest step 69.

Two reads, the files first.
1. `eye_files.py`, by files alone: the two rough files' meshes (points, indices, the picture each wears) and their pictures (bytes, sha256; where
   a picture differs and can be decoded, the count of texels that differ, their box and greatest step, and the points of the mesh wearing it whose
   place on the picture falls in that box, with where those points stand at rest).
2. Leaving draws out, on the page, with no file changed: my scratch draw tool gets one flag `--skipscan`. A script set before the page loads counts
   the page's WebGL draw calls during one still and can let one numbered call go undrawn. For the close frame of B5872 it draws the still whole,
   then once more with each call left out in turn, then whole again (which must come back to the same bytes, or the read is void and I say so).
   One process a file: the tip's file, then the carried file by --head. `eye_scan.py` then reads, for each call k: its count of indices, how many px
   of the tip's still change when k is left out (whole frame, and in the patch's box), and how many px of the box differ between the two files
   with k left out of both. The box whole must read 184 px again first. A call whose leaving out takes the box's difference to 0 is a call that
   holds the cause; the call is named by its count of indices against the files' meshes from read 1.
   Limits said now: leaving the head's own skin out removes the head from both stills, so a 0 there says "it is in that draw" and no more; whether
   it is the draw's picture or its points is read 1's to say. If the page draws in a worker and the script counts 0 calls, the read cannot be made
   this way and I stop and mail; no second way is tried without a word.
What I expect: read 1 finds one picture of the head that differs in a small box of texels at the left brow (a09de377's subject names "rough browL
dark texels"); read 2 finds the box's difference go to 0 with the draw that wears that picture left out and with no other. Stills are written to
shared memory alone (about 82 a file); root is printed before each; one process at a time; a failed draw stops, no second try.
