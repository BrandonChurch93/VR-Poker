# The player's hands: hand-over notes

Notes a next builder of the hands needs and cannot read off the code. The build itself is in `README.md` beside this
file; the rulings are named by their numbers in the lead's mail.

## The sleeve's folds and their row are not on this line (Dec 7, 2026)

`tests/hands.sleeve-folds.test.ts` left this branch together with the folds it reads, in commit
`5f185465a0c0a5e21e3b5f7f46c349c1e7067777`.

- Why: ruling B2522. Pass 46 laid the sleeve's folds into the mesh as slanting dents across the forearm. At one
  third of the size the folds are not told apart (the lead's words), and a blind reader found patches where the
  weave's ribs step under a fold. The folds pass is not joined. Ruling B2533 (1) put the sleeve's mesh back as it
  stood before pass 46, under the later sheets.
- The row asks for the very dents that commit takes out, so it cannot stand on a mesh without them. No row was
  loosened: the thing it reads is not on this line (ruling B2565, 1).
- Where both stand: branch `agent/blender-hands-folds46`, tip `76ebd4d7bad06cccb5fbcb4b8ef1ee6c80b098c4` (pass 46's
  proofs). The folds' own commit is `44b61844ec8e76576de76c883d5159551a7878f1`; the file is in it and passes there.
- If the folds come back, the file comes back with them unchanged.
- The next folds pass has its own bar (ruling B2522, 3): 6 or more hollows on the cloth in view from the seat (a
  joined patch more than 2.5 lum under its surround), one of them a long crease, 0 patches where the ribs step, and
  the outline no further off a straight line than it stood. First find what makes the ribs step under a fold, and
  hold it with a row at 0.

## Carrying a change into the standing hand files

The files in `public/models/hands` are not fresh builds: the intake's two steps mended them after the build (see the
head of `swap_cloth.py`). A change of the cloth's mesh goes in by `swap_cloth.py --old <build by the script as it
stood> --new <build by the script as it is>`; a change of sheets only by `swap_sheets.py`.
`pipeline/look/bench/hands_tools/glb_diff.py` tells what differs between two hand files before a swap.

## The twill's count across the cuff (pass 51, in work Dec 7, 2026, 8:34 AM MT)

MEASURED on a /tmp copy of H5's right cuff with `pipeline/look/bench/hands_tools/rib_count.py` (box x 2025 to 2100,
y 1290 to 1420): 23.6 ribs from the wrist's edge to the hem's edge (163 px), 23.9 on a line as long laid round the
arm. Ours stood at 24.1 and 18.6 (94 ribs round the sheet, 134 along it; on the cuff the sheet's u is 241.3 mm and
the cuff's 47.7 mm are 0.1977 of it). The mend is 120 ribs round. Two things found on the way, both MEASURED:
with an odd count (121) the normal picture's PNG grows from 1.01 MB to 1.48 MB on film, and on the rough tier's
512 texel tile a rib of about 4 texels read at one place a texel brings bands back (the sheet's mottle 0.024 to
0.042 against the bar 0.027), so the rough tier's weave is read at more than one place in a texel.

### The thread's colour, as measured before its mend (pass 52, begun)

- Tool: `pipeline/look/bench/hands_tools/thread_colour.py` reads the brightest ridge of a stitch row in a box and
  gives its mean colour, its luma over the cloth's beside it, and red over green and green over blue.
- MEASURED on the approved H5 copy: the right twins 134, 97, 94 (1.62 of the cloth's luma, r/g 1.38, g/b 1.03),
  the left twins 133, 95, 94 (1.41, 1.40, 1.01), the right rim row 93, 64, 67 (1.58, 1.45, 0.96).
- MEASURED on ours from the seat at pass 51: rough 166, 83, 50 (1.32, r/g 1.99, g/b 1.66), film 158, 94, 77
  (1.12, 1.68, 1.22). On the colour sheet the thread reads 157, 81, 24 (film) and 156, 81, 29 (rough).
- The sheet's colour is `stitch_col` in `build_hands.py`. The row for it is not committed until the mend is.
