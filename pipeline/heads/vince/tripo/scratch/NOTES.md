# Scratch tools of Vince's head builder (B3599)

These files stood on the builder's machine alone, under `/tmp/vh/`. They are copies, laid here so a lost machine
does not take them. They are scratch: they hold paths of that machine (`/tmp/vh/...`, `/dev/shm/vh/...`), they are
not run by any test and by nothing the page loads, and no record names them as its tool.

- `run_gate.sh`: the gate of B1474 on a pair (tsc; all `tests/faces.*.test.ts`; `tests/talk.mouth-drawn.test.ts`;
  all `tests/scene.*.test.ts` of his man), run in the scratch worktree of the heads' commit. `five.txt` holds the
  five expected failures by name.
- `rr/ph.sh <letter> <phase>...`: the rows of one trial pair by phase (gate, far, laugh, litonly, rest, stills,
  shade, behind). `rr/chain*.sh`: one trial each, made, gated, then its rows. `rr/JU.json`: upper_front's numbers
  of pair u (whole at jawOpen 0.36).
- `cl/bypart.py <pairA> <pairB>`: the list by part of B1848 (3). `cl/band/`: who holds the far frame's band
  (`bandwho.py`), the fold row's pairs (`foldwho.py`), the cuts' rows (`cuts.py`, `darkrun.py`), the toothpick's
  ride (`pick.py`).
- `w.far.json`, `w.laugh.json`: the weights of the far frame (seed 2, tick 3,998) and of the laugh's still.
- The rest (`*.py`, `*.sh` at the top, `b3009/`, `fl/`): earlier passes' probes, kept as they stood.

Not here: the keys of sheets by lot; the records and stills of trial pairs (those that were proofs are in
`pipeline/look/bench/vince_head_tripo/`); Brandon's Tripo file; the scratch worktree.

Trial pairs stand outside git but for base s, which is in `pipeline/look/bench/vince_head_tripo/base_s/` as a proof,
named for no join. s is made from c by `upper_front.py` (share 2.0, laughJawOpen 0.5,
lowestEdgeOfTheLipsSkinAlone true, theLinesEdgesTooBetweenAcrossM [-0.015, -0.0085]).

## Found on Dec 9 and kept here so the next print does not repeat it

- THE READERS' CUT HOLDS ONLY PART OF THE OPENING. `upper_lip_row.py`'s `K["cut"]` is x 400 to 880, y 330 to 690 of
  the 1280 by 720 laugh still. On the placed pair n (5c7a3ad2) the opening reads x 349 to 704 by the parts' still: its
  corner at the picture's left lies outside the cut, so no row of a tool that reads `U.K["cut"]` holds it. The paint
  trial (branch `agent/head-vince-paint-strip-trial`, b548afe7, closed, placed nowhere) changed 335 px there by more
  than 8 on the flat colour still and no bar's row said so until `paint_strip_lit_print.py` was given a cut by word
  (89ae82b8). Lead's B4975 (1): every later print of the opening reads the whole opening; the tool's own cut is set
  right in ONE tool commit, with every row tool's numbers before and after beside it.
- A BAR OF MY OWN GOES INTO A FILE, NOT ONLY INTO A MAIL. The paint trial's bars L1 to L4 and M1 to M6 were mailed;
  the tool's head (`paint_strip.py`) carries L1 to L4 and M1 to M4 alone, and a sent mail cannot be read back on this
  machine. From now a trial's bars are committed as `<trial>.bars.txt` beside its tool before the make, and the mail
  quotes that file.
- A HASH IS NEVER TYPED. Take it from `git rev-parse` into the command and into the mail. (A typed "5c7a3ad2ddb0"
  went into one pin file's making and one mail before it was caught; neither was committed.)
- `corner_print.py`: the opening's corner on one laugh still by triangle and texel (prints at 1eee30c4).

## M6 of the paint trial's bars (9 Dec, lead's B4998 (2))
M6's wording is held by neither the lead nor me: the bars went out in a mail, not in a file, and neither of us can read
that mail back. M6 is UNKNOWN: marked neither MET nor NOT MET. From it the rule above: a trial's bars are a file
committed beside its tool before the make.

## The readers' cut (9 Dec, lead's B4975 (1))
upper_lip_row.py's K["cut"] and outline_px.py's CUT begin at x 300 since ca8d1c7a (x 400 before). Rows read before that
commit read 305 (film) and 301 (rough) columns of an opening that is 356 and 343 columns wide. With the whole opening
the opening's height at the middle over its width reads 0.202 (film) and 0.222 (rough) on pair x's stills against the
bar 0.23 to 0.29: that row stood MET on the old cut and is NOT MET on the new one. scratch/chin_normals_ease.py keeps
its own cut from x 400 (a making, not a reading). In the wider cut stand more px that are not the head's and pass the
lower row's colour test (on rough 1,120 px at x 329 to 408, y 646 to 689, colour about (216, 172, 126); in the old cut
718 px at x 659 to 728 and 122 px at x 400 to 408 stood already): the row tools read the one piece that holds the upper
row and leave them out; outline_px.py does not, and one such px at (398, 664) on film read 147.85 px in one sample.
