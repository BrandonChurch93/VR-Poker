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
