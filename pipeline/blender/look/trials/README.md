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

How the numbers are taken: his left eye; file mm (room mm = file mm x 1.18); the ball's radius 22.0; the pupil's
bottom and top at -3.8 and +3.8 about the ball's middle; the player's eye is the view `0, 0.139, 0.990`.

TRAPS: never use `out/work/h9/trial.sh` (it writes over `sal.json`). A job put in the background dies with its
command unless it is started as `(set -m; cmd > log 2>&1 &)`.
