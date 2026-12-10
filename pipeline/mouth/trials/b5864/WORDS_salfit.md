# WORDS_salfit.md: words before the read of B5864 (4). By files alone; no build, no draw, no fit; nothing of Sal's built, changed, placed or named.

## What "the piece I carry for Sal" is, by my records
Branch agent/mouth-inside-fit-sr1 at ab1fa9cd: public/assets/men/sal-head.film.glb (blob 6fe1e593) and sal-head.rough.glb (blob 523eaa32, trial SR1), with the
records pipeline/mouth/built/sal.{film,rough}.json: fitted to the head pair of commit 7396dda57 (film blob f78a8a06, sha256 d8ca9014...; rough blob 11c9be6f,
sha256 c48cb2a3...). The mouth's box is the record's lipLoop.boxMm (film x -39.6..39.3, y -89.5..-73.1, z 30.2..54.3 mm; rough x -39.0..40.0, y -90.5..-73.9,
z 30.7..54.3 mm).

## What stands on the joined tip, found before these words (git ls-tree and the two records alone)
agent/whole-game-upper at bfa3d3fa: sal-head.film.glb blob b0697561 (5,451,236 B), sal-head.rough.glb blob f7e0655d (3,397,200 B). Its records name the SAME
fitted-to pair (d8ca9014, c48cb2a3 of 7396dda57) and the fit's sizes 5,378,748 and 3,354,136 B, which are not the tip files' sizes: the tip's files were changed
after the fit and the records were not. The tip's files hold a mouth's piece already (film: 2,366 piece points, as the carried). So "the head on the tip" is read
as the tip file's own rows that are not the piece's.

## The read (salfit.py, one run, all scratch in /dev/shm/mi/b5864; blobs asked by name)
Per tier, the carried file against the tip's file, row by row where the counts of points and triangles are the same (said if not; then by nearest rest place):
- the head's rows (not the piece's) whose rest place or any shape's step differs by over 0.001 mm: the count in the whole head, in the mouth's box, and in
  the box widened by 10 mm; the greatest mm at rest and in a shape, and the shape's name;
- the piece's rows that differ, the same way (the tip's piece against mine);
- which of my rows read the differing head rows: the head rows my piece's triangles are sewn to (rows of a triangle that also holds a piece row) that differ,
  the piece rows in those triangles, and for the other differing head rows in the box the nearest piece row and its mm at rest;
- other things that differ: triangles, normals, colours, uv, parts, shape names, the json's extras.
And the head it was fitted to against both (nearest rest place): the head's rows in the box standing over 0.001 mm from every point of the fitted-to head, in
the carried and in the tip's file.
No bar: counts, as asked. "Fits" is not said by this read: it gives what differs and which rows read it; no still is drawn and no row of any test is run.
