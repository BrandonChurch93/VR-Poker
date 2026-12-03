# Trials: the measuring tools and the candidates of head_builder_ten (2 December 2026)

This folder changes no head file, no preset and no test. It holds what a fresh owner on a new machine needs to
build every candidate of sheets F to K again and to measure it the same way. Nothing here says how a face
reads. NONE of the candidates is committed to `pipeline/blender/sal/sal.json`: the lead rules on each.

Run everything from the repo's top. The heads and stills go to `out/work/h10/` (not in the repo). The tools
need Blender at `.tools/blender/blender`, the templates fetched (`pipeline/blender/look/fetch_templates.sh`),
and python3 with numpy, scipy and Pillow.

## The candidates

- `candidates.md`: for each candidate the exact change to `sal.json` (path, was, is), its two sha256 and its
  point counts. Read back from the trees the heads were built in.
- `candidates.sh <tag> ...`: builds them again, each in its own scratch tree (22 to 39 s each).
  Tags: g1, f1 (sheet F); T1, T4 (sheet G; REST MOVES); n1, m2, m3 (sheet I); p1, b3, b2 (sheet J; b2 MOVES
  REST); kc4, kc3, kc1, kc2 (sheet K); t1, t2 (the teeth).
- `sheets/`: the table and the key of each sheet F to K. The pictures are not in the repo (they were sent to
  the lead; on the builder's machine they are in `out/work/h10/`). A key says which letter is which build:
  keep it apart from a sheet that goes to a reviewer.

## The tools

| file | what it does | time |
|---|---|---|
| `tb.sh <tag> [BASE=<sal.json>] 'path/with/slashes=json' ...` | one trial head in its own tree, from HEAD's `sal.json` with the edits; the repo's file is not touched. `/+=` adds an item to a list, `=DEL` takes one away. A path with `.` in place of `/` does nothing | 22 to 39 s |
| `setop.py` | the edits of `tb.sh` | |
| `mixes.sh` | the rows by name: `R` rest, `X` the smile at full, `C` face C, `S` the scowl, `W` cheekSquint 0.9 alone, `MS` mouthSmile alone, the laugh mixes `P1` to `P8`, `Q1` to `Q5`, `G2`, `H2`, `I1` to `I4`, and more | |
| `st.sh <tag> R X C ...` | stills from the player's eye and the front, to `out/work/h10/st/<tag>/<row>_<view>.png` | about 15 s a row |
| `eye_rows.py <tag,..> <row,..>` | THE LIDS' EDGE MEASURE: the lids' gap, the upper and lower edge over the ball's middle, the pupil and its lower half seen, the look's stand-in point, the seen ball's area; from the front and from the player's eye | about 1 s a head and row |
| `bag.py <tag,..> <row,..>` | the skin under the eye from the player's eye: the top in front of the lid's edge, the fall behind it, the form of its own over the lid-to-top line | about 1 s a head and row |
| `undereye.py <head.glb> name:mix ... [--view=x,y,z]` | the lid's line (inner, middle, outer, arch), the roll and the dip under the lid; the other two read the head through it | 1 to 3 s |
| `rd.sh <tag>` | THE FOLDS' COUNT and the stretch of a trial: `undereye.py`, `fold.py` (edges over 40, 60, 90 degrees in the cheek's box, the sharpest, stretch p99) and `stretch_where.py` for cheekSquint | about 15 s |
| `fold.py`, `stretch_where.py`, `opening.py` | the ninth's tools, copied here because `out/work/h9/` is not in the repo. `opening.py <head.glb> name:mix` reads what the open mouth shows from the player's eye (upper teeth, lower teeth, gums, tongue, the inside, the skin's back, mm2) | 38 s a mix |
| `reads.sh <folder>`, `reads_diff.py <a> <b>` | the four cigar reads, the stretch table and the pass-through table of a built head folder, and the rows that moved between two of them | about 2 min |
| `sheet.py`, `eyes_sheet.py`, `laugh_sheet.py` | a sheet by letter from the stills (one JPEG 1568 wide and the full PNG), with copies of F1's panels beside. They read `out/work/look/ref/F1.png`, a COPY of the approved picture: make the copy first, never open the file under `references/approved/` | 2 to 5 s |
| `join_sheet.py` | sheet M: the four faces (rest, the smile at full, face C, the scowl) from the player's eye and the front, each cut to 600 px, beside copies of F1's two panels at the same size. The command is in the file's head; stills first with `st.sh` at `--size=860` |

### Added by head_builder_eleven (2 December 2026, evening)

| file | what it does | time |
|---|---|---|
| `rest_eye.py <tag,..> [row]` | the rest eye as numbers: the lids' gap, the opening's width, width over gap, the iris's middle against the opening's middle, how far the pouch stands out and where, the groove under it, the skin over the upper lid's edge; from the front and from the player's eye. Its "1 to N" is read on the mesh and is NOT a reviewer's pixel ruler | under 5 s |
| `pair_sheet.py <out base> <stills folder> <tag=letter,..> <row=label;..> [<line under the sheet>]` | two heads by letter, row by row, beside copies of F1's two panels at full size (one JPEG 1568 wide and the full PNG), and the eyes alone as a second file. The fifth word is printed under the sheet (the line about the eyes' point of light goes there) | 2 s |
| `rest_letter_sheet.py` | sheet O: the rest face of eight heads by letter, the eyes cut out, beside a copy of F1's rest panel. The command is in the file's head. It does not take the line under the sheet yet | 2 s |
| `lip_back.py -- <head.glb> <tag>:<mix> ... [--push=...]` (run by Blender) | counts the pixels where a line from the player's eye meets a face of the skin from its BACK first (0.23 mm a pixel), and their width and gap; no picture. `--push` tries a blob in memory in the BUILT head's frame: it is a guide only, a whole build gave other numbers | 6 s for 12 mixes |

`sheets/` now also holds the tables and keys of sheet N (m3 beside T1), sheet O (the rest eye, eight letters),
sheet P (a trial blob on `mouthUpperUp*`) and `eye_lamp` (the grey block in the eye and the flag
`--lamp-in-eyes=0` of `pose_stills.py`). Stills for a reviewer or the manager are made with that flag, both
sides of a pair alike.

A TRAP: `tb.sh` makes a link `.tools` in every scratch tree. Remove those links before the whole
`npx vitest run` (`find out/work -maxdepth 4 -name .tools -type l`, then `rm` each).

How the numbers are taken: his left eye; file mm (room mm = file mm x 1.18); the ball's radius 22.0; the pupil's
bottom and top at -3.8 and +3.8 about the ball's middle; the player's eye is the view `0, 0.139, 0.990`.

TRAPS: never use `out/work/h9/trial.sh` (it writes over `sal.json`). A job put in the background dies with its
command unless it is started as `(set -m; cmd > log 2>&1 &)`.

### Added by head_builder_twelve (2 December 2026, 7:53 to 9:38 PM MT)

| file | what it does | time |
|---|---|---|
| `rides.patch` | TRIAL CODE, not applied in the repo: a late push of the sculpt marked `"rides": true` (or a share 0 to 1) is read at a point's REST place when a shape moves the point, so the push goes with the skin. `git apply pipeline/blender/look/trials/rides.patch` before building letters E, H, A or C of sheet Q; with no `rides` word in `sal.json` the head is the same to the byte (MEASURED). `git apply -R` it before a commit | |
| `line.sh <tag> ...` | one line of reads a head: folds at rest, the smile's and face C's stretch p99 and folds, the pouch, the groove, the gap and the pupil by row | about 4 s a head |
| `stills.sh "<rows>" <tag> ...` | stills of trial heads with `--lamp-in-eyes=0`, 860 px, both views, four heads at a time, to `out/work/h12/st/<tag>/<row>_<view>.png` | about 60 s for 4 heads of one row; 100 s for 2 heads of 3 rows |
| `eye_px.py <stills folder> <tag,..> [view] [row]` | the eye of a rest still in pixels: the iris and its share of the opening, the white under and over the iris, the upper lid's edge line (darkest light, px under 90), the inner corner (darkest light, px under 90) | under 1 s |
| `corner.py <tag,..>` | the inner corner of the opening against the eyeball: the skin's standoff, the points within 1 mm, the nose-most point | under 1 s |
| `shape_diff.py <tag> ...` | what a trial changes against the dump `out/work/h10/B.npz`: points moved at rest, every shape that differs and by how much | under 1 s |
| `late_push_cost.py` | a work file as it was used: what a trial's late pushes add to each shape's built move | |
| `lip_counts.sh <tag> ...`, `lip_mixes.txt` | `lip_back.py` on trial heads from both views with the laugh's weights and mouthUpperUp 0.2, 0.3, 0.51, 0.6, alone at 1, and rest | about 12 s a head |
| `lip_back.py ... --cigar=1` | one more line a mix (CIGAR): the pixels where the cigar is met first and those where the skin stands 0.5 mm (1 mm) or less behind it | the same |
| `rest_letter_sheet.py <out base> <stills folder> <A=tag,..> [row] [<line under the sheet>]` | now takes the line under the sheet as its fifth word | 2 s |
| `mixes.sh` | one more row: `LP`, the laugh's biggest pulse (sheets P and R) | |

`sheets/` now also holds the tables and keys of sheet Q (the rest eye, round two, eight letters, with the
four-faces sheet of letter E and B) and sheet R (the lip mended by `sculpt.carryFloor`).

A TRAP: `tb.sh` builds from HEAD's `sal.json`. From the commit that holds `sculpt.carryFloor` on, a trial named
B is no longer the B of sheets O to R (film 489d6fe3...): it has the lip's mend in it. Build the old B with
`STILLS=none bash pipeline/blender/look/trials/tb.sh B 'sculpt/carryFloor/shapes=[]'` (MEASURED: 19 s, film 489d6fe3..., rough
0319deb6..., the same bytes as before the mend).
A TRAP: `tb.sh` writes the points' dump (`out/work/h10/<tag>.npz`) only with `STILLS=none` (or a stills word) set.

`letters/`: each letter of sheet Q as one patch to `sal.json` (`<tag>.sal.patch`: N3, b1, c2, d3, e1, all2, F) and
`letters/build.sh [OLDLIP=1] <tag> ...`, which builds them again in scratch trees without touching the repo's
`sal.json` (it applies `rides.patch` for the length of the build and takes it off again). MEASURED:
`bash pipeline/blender/look/trials/letters/build.sh OLDLIP=1 N3` gives film 0eb040e4cf864592, rough 9b92bfa678617870,
the key's bytes, in 24 s. `sheets/rest_eye_sheet_S.*`: a thin rim along the lower lid (r36's 4) as two trials.
`sheets/rest_eye_sheet_T.*` and `letters/ea.sal.patch`: the pouch of N3 with the crease and hood of c2 together
(the lead's ruling on r36), one trial, beside B, c2 and N3; `letters/build.sh OLDLIP=1 ea` gives the key's bytes.
`squeeze_where.py <shape> <tag,..> [limit]`: where a shape's least squeeze lies (the build's own measure), the
triangles' place against the eyeball's middle and their size; under 1 s. `mixes.sh` has one more row, `LD` (rest with
both eyeLookDown at 1). `sheets/look_down_sheet_U.*`: the pouch head and B with the eyes down at full.

`rides.patch` also carries the word `"ridesFromZ": [zA, zB, share]` on a late push that rides: over the height zA to
zB (the point's rest place, the common frame, metres) the ride goes from the push's own share to `share`.
Without the word the head is the same to the byte (MEASURED: `letters/build.sh OLDLIP=1 N3` still gives
0eb040e4cf864592). `letters/N9.sal.patch` (E of sheet Q with `[-0.005, -0.001, 0.0]`) builds to film
09ffeda486dbd853, rough 364ea9cfdf4b5834 in 20 s. `sheets/look_down_sheet_V.*`: its table, the round's table and the key.
